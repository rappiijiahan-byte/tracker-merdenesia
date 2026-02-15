"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Folder, Plus, Pencil, Trash2, FolderOpen, Loader2 } from "lucide-react";
import { getGalleryFolders, createGalleryFolder, renameGalleryFolder, deleteGalleryFolder, GalleryFolder } from "@/lib/firebase/gallery";

export default function GalleryPage() {
    const [folders, setFolders] = useState<GalleryFolder[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [newFolderName, setNewFolderName] = useState("");
    const [editingId, setEditingId] = useState<string | null>(null);

    useEffect(() => {
        fetchFolders();
    }, []);

    const fetchFolders = async () => {
        setLoading(true);
        try {
            const data = await getGalleryFolders();
            setFolders(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddFolder = async () => {
        if (!newFolderName.trim()) return;
        try {
            await createGalleryFolder(newFolderName);
            setNewFolderName("");
            setIsAdding(false);
            fetchFolders();
        } catch (error) {
            alert("Gagal membuat folder: " + error);
        }
    };

    const handleRenameFolder = async (id: string, newName: string) => {
        if (!newName.trim()) {
            setEditingId(null);
            return;
        }
        try {
            await renameGalleryFolder(id, newName);
            setEditingId(null);
            fetchFolders();
        } catch (error) {
            alert("Gagal mengubah nama: " + error);
        }
    };

    const handleDeleteFolder = async (id: string) => {
        if (confirm("Hapus folder ini dan semua foto di dalamnya secara permanen?")) {
            try {
                await deleteGalleryFolder(id);
                fetchFolders();
            } catch (error) {
                alert("Gagal menghapus folder: " + error);
            }
        }
    };

    if (loading && folders.length === 0) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
            </div>
        );
    }

    return (
        <div className="container mx-auto px-6 py-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">Galery Kerigan</h1>
                    <p className="text-slate-500 text-sm mt-1">Kelola album foto kegiatan gotong royong warga.</p>
                </div>
                <button
                    onClick={() => setIsAdding(true)}
                    className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow-sm text-sm font-medium"
                >
                    <Plus className="w-4 h-4" />
                    <span>Buat Folder</span>
                </button>
            </div>

            {isAdding && (
                <div className="mb-8 p-4 bg-white border rounded-xl shadow-sm flex items-center gap-3">
                    <Folder className="w-5 h-5 text-emerald-600" />
                    <input
                        autoFocus
                        type="text"
                        placeholder="Nama folder baru..."
                        className="flex-1 bg-transparent border-none outline-none text-sm font-medium text-slate-700"
                        value={newFolderName}
                        onChange={(e) => setNewFolderName(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleAddFolder()}
                    />
                    <div className="flex gap-2">
                        <button
                            onClick={() => setIsAdding(false)}
                            className="px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700"
                        >
                            Batal
                        </button>
                        <button
                            onClick={handleAddFolder}
                            className="px-3 py-1.5 text-xs font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                        >
                            Simpan
                        </button>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {folders.map((folder) => (
                    <div
                        key={folder.id}
                        className="group relative bg-white border rounded-xl p-4 shadow-sm hover:shadow-md transition-all hover:border-emerald-200"
                    >
                        <Link href={`/admin/gallery/${folder.id}`} className="block">
                            <div className="flex items-start justify-between mb-4">
                                <div className="p-3 bg-emerald-50 rounded-xl group-hover:bg-emerald-100 transition-colors">
                                    <FolderOpen className="w-6 h-6 text-emerald-600" />
                                </div>
                            </div>

                            {editingId === folder.id ? (
                                <input
                                    autoFocus
                                    className="w-full text-sm font-semibold text-slate-900 border-b border-emerald-500 focus:outline-none bg-transparent mb-1"
                                    defaultValue={folder.name}
                                    onBlur={(e) => handleRenameFolder(folder.id, e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && handleRenameFolder(folder.id, e.currentTarget.value)}
                                />
                            ) : (
                                <h3 className="text-sm font-semibold text-slate-900 group-hover:text-emerald-700 truncate mb-1">
                                    {folder.name}
                                </h3>
                            )}

                            <p className="text-xs text-slate-400">
                                {folder.photoCount || 0} Foto • Update {folder.updatedAt?.toDate ? folder.updatedAt.toDate().toLocaleDateString('id-ID') : 'Baru'}
                            </p>
                        </Link>

                        <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    setEditingId(folder.id);
                                }}
                                className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                title="Rename"
                            >
                                <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleDeleteFolder(folder.id);
                                }}
                                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                title="Hapus"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {!loading && folders.length === 0 && (
                <div className="text-center py-20 bg-white border border-dashed rounded-2xl">
                    <Folder className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                    <p className="text-slate-400 text-sm">Belum ada folder gallery. Buat folder pertama Anda.</p>
                </div>
            )}
        </div>
    );
}
