import { Save, FileText, FolderOpen, Download } from 'lucide-react';

interface ToolbarProps {
  onNewFile: () => void;
  onSave: () => void;
  onOpenFolder: () => void;
  onExport: () => void;
  hasUnsavedChanges: boolean;
  workspacePath: string;
}

export function Toolbar({
  onNewFile,
  onSave,
  onOpenFolder,
  onExport,
  hasUnsavedChanges,
  workspacePath,
}: ToolbarProps) {
  return (
    <div className="h-12 bg-gray-800 text-white flex items-center px-4 gap-2 border-b border-gray-700">
      <button
        onClick={onOpenFolder}
        className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 rounded text-sm font-medium transition-colors"
        title="Open Folder"
      >
        <FolderOpen size={16} />
        <span>Open Folder</span>
      </button>

      <div className="w-px h-6 bg-gray-700" />

      <button
        onClick={onNewFile}
        disabled={!workspacePath}
        className="flex items-center gap-2 px-3 py-1.5 hover:bg-gray-700 rounded text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        title="New File"
      >
        <FileText size={16} />
        <span>New</span>
      </button>

      <button
        onClick={onSave}
        disabled={!hasUnsavedChanges || !workspacePath}
        className="flex items-center gap-2 px-3 py-1.5 hover:bg-gray-700 rounded text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        title="Save File"
      >
        <Save size={16} />
        <span>Save</span>
      </button>

      <button
        onClick={onExport}
        disabled={!workspacePath}
        className="flex items-center gap-2 px-3 py-1.5 hover:bg-gray-700 rounded text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        title="Export posts.json"
      >
        <Download size={16} />
        <span>Export</span>
      </button>

      {hasUnsavedChanges && (
        <span className="ml-4 text-xs text-yellow-400">● Unsaved changes</span>
      )}
    </div>
  );
}
