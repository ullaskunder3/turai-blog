import { FileText, Folder } from 'lucide-react';
import { MDXFile } from '../types';

interface SidebarProps {
  files: MDXFile[];
  selectedFile: MDXFile | null;
  onFileSelect: (file: MDXFile) => void;
  workspacePath: string;
}

export function Sidebar({ files, selectedFile, onFileSelect, workspacePath }: SidebarProps) {
  return (
    <div className="w-64 bg-gray-900 text-gray-100 flex flex-col h-full border-r border-gray-800">
      <div className="p-4 border-b border-gray-800 flex items-center gap-2">
        <Folder size={20} className="text-blue-400" />
        <div className="flex-1 min-w-0">
          <h2 className="text-sm font-semibold truncate">MDX EDITOR</h2>
          <p className="text-xs text-gray-500 truncate">{workspacePath || 'No workspace'}</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {files.length === 0 ? (
          <div className="p-4 text-sm text-gray-500 text-center">
            No MDX files found
          </div>
        ) : (
          <div className="py-2">
            {files.map((file) => (
              <button
                key={file.path}
                onClick={() => onFileSelect(file)}
                className={`w-full px-4 py-2 text-left text-sm flex items-center gap-2 hover:bg-gray-800 transition-colors ${
                  selectedFile?.path === file.path ? 'bg-gray-800 text-white' : 'text-gray-300'
                }`}
              >
                <FileText size={16} className="text-blue-400 flex-shrink-0" />
                <span className="truncate">{file.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-gray-800 text-xs text-gray-500">
        {files.length} file{files.length !== 1 ? 's' : ''}
      </div>
    </div>
  );
}
