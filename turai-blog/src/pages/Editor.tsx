import { useState, useEffect, useCallback } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import { save } from "@tauri-apps/plugin-dialog";
import { Sidebar } from "../components/Sidebar";
import { EditorPane } from "../components/EditorPane";
import { Toolbar } from "../components/Toolbar";
import { MDXFile, PostExport } from "../types";
import { listMDXFiles, readMDXFile, saveMDXFile } from "../utils/fileSystem";
import {
  parseFrontmatter,
  convertToPostExport,
  createFrontmatter,
} from "../utils/frontmatter";
import { join } from "@tauri-apps/api/path";
import TurndownService from "turndown";
import { invoke } from "@tauri-apps/api/core";

function App() {
  const [workspacePath, setWorkspacePath] = useState<string>("");
  const [files, setFiles] = useState<MDXFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<MDXFile | null>(null);
  const [content, setContent] = useState<string>("");
  const [originalContent, setOriginalContent] = useState<string>("");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const loadFiles = useCallback(async (dirPath: string) => {
    const mdxFiles = await listMDXFiles(dirPath);
    setFiles(mdxFiles);
  }, []);

  const handleOpenFolder = async () => {
    const selected = await open({
      directory: true,
      multiple: false,
      title: "Select MDX Workspace",
    });

    if (selected && typeof selected === "string") {
      await invoke("set_workspace_path", { path: selected });
      setWorkspacePath(selected);
      await loadFiles(selected);
      setSelectedFile(null);
      setContent("");
      setOriginalContent("");
      setHasUnsavedChanges(false);
    }
  };

  const handleFileSelect = async (file: MDXFile) => {
    if (hasUnsavedChanges) {
      const confirmLeave = confirm(
        "You have unsaved changes. Do you want to discard them?"
      );
      if (!confirmLeave) return;
    }

    try {
      const fileContent = await readMDXFile(file.path);
      setSelectedFile(file);
      setContent(fileContent);
      setOriginalContent(fileContent);
      setHasUnsavedChanges(false);
    } catch (error) {
      alert("Failed to read file");
      console.error(error);
    }
  };

  const handleContentChange = (newContent: string) => {
    setContent(newContent);
    setHasUnsavedChanges(newContent !== originalContent);
  };

  const handleNewFile = async () => {
    if (!workspacePath) return;

    const fileName = prompt("Enter file name (without extension):");
    if (!fileName) return;

    const fullFileName = fileName.endsWith(".mdx")
      ? fileName
      : `${fileName}.mdx`;
    const filePath = await join(workspacePath, fullFileName);

    const defaultMetadata = {
      title: fileName,
      subtitle: "",
      id: files.length + 1,
      date: new Date().toISOString().split("T")[0],
      tag: [],
    };

    const frontmatter = createFrontmatter(defaultMetadata);
    const defaultContent = `${frontmatter}## ${fileName}\n\nStart writing your content here...`;

    try {
      console.log("Saving file at path:", filePath);
      await saveMDXFile(filePath, defaultContent);
      await loadFiles(workspacePath);

      const newFile: MDXFile = {
        path: filePath,
        name: fullFileName,
      };

      setSelectedFile(newFile);
      setContent(defaultContent);
      setOriginalContent(defaultContent);
      setHasUnsavedChanges(false);
    } catch (error) {
      alert("Failed to create new file");
      console.error(error);
    }
  };

  // const turndownService = new TurndownService();

  const handleSave = async () => {
    if (!selectedFile || !hasUnsavedChanges) return;

    try {
      // const markdownContent = turndownService.turndown(content);
      await saveMDXFile(selectedFile.path, content);
      setOriginalContent(content);
      setHasUnsavedChanges(false);
    } catch (error) {
      alert("Failed to save file");
      console.error(error);
    }
  };

  const handleExport = async () => {
    if (!workspacePath || files.length === 0) return;

    try {
      const posts: PostExport[] = [];

      for (const file of files) {
        const fileContent = await readMDXFile(file.path);
        const { metadata } = parseFrontmatter(fileContent);
        const post = convertToPostExport(metadata, file.name);

        if (post) {
          posts.push(post);
        }
      }

      posts.sort((a, b) => a.id - b.id);

      const savePath = await save({
        defaultPath: `${workspacePath}/posts.json`,
        filters: [{ name: "JSON", extensions: ["json"] }],
      });

      if (savePath) {
        const jsonContent = JSON.stringify(posts, null, 2);
        await saveMDXFile(savePath, jsonContent);
        alert(`Exported ${posts.length} posts to posts.json`);
      }
    } catch (error) {
      alert("Failed to export posts.json");
      console.error(error);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        if (hasUnsavedChanges) {
          handleSave();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hasUnsavedChanges, handleSave]);

  return (
    <div className="h-screen flex flex-col bg-gray-900">
      <Toolbar
        onNewFile={handleNewFile}
        onSave={handleSave}
        onOpenFolder={handleOpenFolder}
        onExport={handleExport}
        hasUnsavedChanges={hasUnsavedChanges}
        workspacePath={workspacePath}
      />

      <div className="flex-1 flex overflow-hidden bg-white">
        <Sidebar
          files={files}
          selectedFile={selectedFile}
          onFileSelect={handleFileSelect}
          workspacePath={workspacePath}
        />

        <div className="flex-1 flex items-center justify-center bg-gray-100">
          {selectedFile ? (
            <EditorPane
              content={content}
              onChange={handleContentChange}
              fileName={selectedFile.name}
              workspacePath={workspacePath}
            />
          ) : (
            <div className="text-center text-gray-500">
              <p className="text-lg font-medium mb-2">No file selected</p>
              <p className="text-sm">
                {workspacePath
                  ? "Select a file from the sidebar or create a new one"
                  : "Open a folder to get started"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
