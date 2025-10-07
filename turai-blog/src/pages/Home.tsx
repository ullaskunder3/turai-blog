import { open } from "@tauri-apps/plugin-dialog";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

export default function Home() {
  const navigate = useNavigate();
  const [folder, setFolder] = useState<string | null>(null);

  async function selectFolder() {
    const selected = await open({
      multiple: false,
      directory: true, // ✅ works on desktop only
    });

    if (selected) {
      setFolder(selected as string);
      localStorage.setItem("blogFolder", selected as string);
      navigate("/editor");
    }
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white">
      <h1 className="text-2xl mb-6">Select a Blog Folder 📁</h1>
      <button
        onClick={selectFolder}
        className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-700 transition"
      >
        Choose Folder
      </button>
      {folder && <p className="mt-4 text-gray-400">{folder}</p>}
    </div>
  );
}
