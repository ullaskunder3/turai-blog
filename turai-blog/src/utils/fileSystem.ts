import { open, readDir, readTextFile, writeTextFile } from '@tauri-apps/plugin-fs';
import { MDXFile } from '../types';

export async function listMDXFiles(dirPath: string): Promise<MDXFile[]> {
  try {
    const entries = await readDir(dirPath);
    const mdxFiles: MDXFile[] = [];

    for (const entry of entries) {
      if (entry.isFile && (entry.name.endsWith('.mdx') || entry.name.endsWith('.md'))) {
        mdxFiles.push({
          path: `${dirPath}/${entry.name}`,
          name: entry.name,
        });
      }
    }

    return mdxFiles.sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    console.error('Error reading directory:', error);
    return [];
  }
}

export async function readMDXFile(filePath: string): Promise<string> {
  try {
    return await readTextFile(filePath);
  } catch (error) {
    console.error('Error reading file:', error);
    throw error;
  }
}

export async function saveMDXFile(filePath: string, content: string): Promise<void> {
  try {
    await writeTextFile(filePath, content);
  } catch (error) {
    console.error('Error saving file:', error);
    throw error;
  }
}
