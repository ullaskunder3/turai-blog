import "@uiw/react-md-editor/markdown-editor.css";
import "@uiw/react-markdown-preview/markdown.css";
import MDEditor, { commands, ICommand } from "@uiw/react-md-editor";
import { open } from "@tauri-apps/plugin-dialog";
import { writeFile, readFile, mkdir } from "@tauri-apps/plugin-fs";
import { join, basename } from "@tauri-apps/api/path";
import { convertFileSrc } from "@tauri-apps/api/core";

interface EditorPaneProps {
  content: string;
  onChange: (v: string) => void;
  fileName: string;
  workspacePath?: string; // pass this down from App.tsx ideally
}

export function EditorPane({
  content,
  onChange,
  fileName,
  workspacePath = "",
}: EditorPaneProps) {
  // Custom image upload command

  const imageUploadCommand: ICommand = {
    name: "upload-image",
    keyCommand: "upload-image",
    buttonProps: { "aria-label": "Upload Image" },
    icon: <span>🖼️</span>,
    execute: async (state, api) => {
      try {
        const file = await open({
          multiple: false,
          filters: [
            {
              name: "Images",
              extensions: ["png", "jpg", "jpeg", "gif", "webp"],
            },
          ],
        });
        if (!file || typeof file !== "string") return;

        const fileNameOnly = await basename(file);

        // Ensure images folder exists inside workspace
        const imagesDir = await join(workspacePath, "images");
        await mkdir(imagesDir, { recursive: true }); // ⚡ important!

        const destPath = await join(imagesDir, fileNameOnly);

        // Copy file
        const fileData = await readFile(file);
        await writeFile(destPath, fileData);

        console.log("Source:", file);
        console.log("Destination:", destPath);

        // ✅ convert absolute path to webview URL
        const previewPath = convertFileSrc(destPath, "workspace");
        console.log("previewPath:", previewPath);

        const markdown = `![${fileNameOnly}](${previewPath})\n`;
        api.replaceSelection(markdown);
      } catch (err) {
        console.error("Image upload failed:", err);
      }
    },
  };

  return (
    <div className="flex-1 flex flex-col bg-white h-full">
      <div className="px-6 py-3 border-b bg-gray-50 flex justify-between">
        <h3 className="text-sm font-medium text-gray-700">
          {fileName || "Untitled"}
        </h3>
      </div>

      <div data-color-mode="light" className="flex-1 overflow-auto p-4">
        <MDEditor
          height="100%"
          value={content}
          onChange={(v) => onChange(v || "")}
          commands={[
            ...commands.getCommands(), // ✅ official default command list
            imageUploadCommand, // ✅ custom image button
          ]}
        />
      </div>
    </div>
  );
}
