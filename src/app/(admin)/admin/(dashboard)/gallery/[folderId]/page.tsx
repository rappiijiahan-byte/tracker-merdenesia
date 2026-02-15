"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Image as ImageIcon, Upload, Trash2, X, AlertCircle, Loader2, Plus, CheckCircle2 } from "lucide-react";
import { getPhotosInFolder, uploadGalleryPhoto, deleteGalleryPhoto, GalleryPhoto } from "@/lib/firebase/gallery";
import { toast } from "sonner";

const MAX_PHOTOS = 5;
const MAX_SIZE_KB = 400;

// Helper to compress image before upload
const compressImage = (file: File): Promise<File> => {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (e) => {
            const img = new Image();
            img.src = e.target?.result as string;
            img.onload = () => {
                const canvas = document.createElement("canvas");
                const MAX_WIDTH = 1200;
                const MAX_HEIGHT = 1200;
                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > MAX_WIDTH) {
                        height *= MAX_WIDTH / width;
                        width = MAX_WIDTH;
                    }
                } else {
                    if (height > MAX_HEIGHT) {
                        width *= MAX_HEIGHT / height;
                        height = MAX_HEIGHT;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");
                ctx?.drawImage(img, 0, 0, width, height);
                canvas.toBlob((blob) => {
                    resolve(new File([blob!], file.name, { type: "image/jpeg" }));
                }, "image/jpeg", 0.7); // 70% quality
            };
        };
    });
};

export default function FolderDetailPage() {
    const params = useParams();
    const folderId = params.folderId as string;
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (folderId) {
            fetchPhotos();
        }
    }, [folderId]);

    const fetchPhotos = async () => {
        setLoading(true);
        try {
            const data = await getPhotosInFolder(folderId);
            setPhotos(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setError(null);

        // Constraint 1: Max Photos
        if (photos.length >= MAX_PHOTOS) {
            setError(`Maksimal ${MAX_PHOTOS} foto per folder.`);
            return;
        }

        setUploading(true);
        let localPreviewUrl: string | null = null;
        let tempPhotoId: string | null = null;

        try {
            // 1. Compress image for real before sending
            const compressedFile = await compressImage(file);
            const fileSizeKB = compressedFile.size / 1024;

            // Constraint 2: Max Size 400 KB (after compression)
            if (fileSizeKB > MAX_SIZE_KB) {
                setError(`Ukuran file terlalu besar. Maksimal ${MAX_SIZE_KB} KB (File Anda: ${Math.round(fileSizeKB)} KB).`);
                setUploading(false);
                return;
            }

            // 2. Create a local preview for Optimistic UI
            localPreviewUrl = URL.createObjectURL(compressedFile);
            tempPhotoId = "temp-" + Date.now();
            const tempPhoto: GalleryPhoto = {
                id: tempPhotoId,
                folderId,
                url: localPreviewUrl,
                size: `${Math.round(fileSizeKB)} KB`,
                createdAt: new Date()
            };

            // 3. Add to UI immediately
            setPhotos(prev => [...prev, tempPhoto]);

            // 4. Actual Firebase Upload
            const permanentUrl = await uploadGalleryPhoto(folderId, compressedFile);

            // 5. Replace temp photo with real data
            setPhotos(prev => prev.map(p =>
                p.id === tempPhotoId ? { ...p, id: "new-" + Date.now(), url: permanentUrl } : p
            ));

            toast.success("Foto berhasil diunggah!");
        } catch (err: any) {
            // 6. Rollback UI on error
            if (tempPhotoId) {
                setPhotos(prev => prev.filter(p => p.id !== tempPhotoId));
            }
            const errMsg = err.message || 'Cek koneksi/izin Firebase';
            setError(`Gagal unggah: ${errMsg}`);
            toast.error(`Gagal unggah: ${errMsg}`);
        } finally {
            // 7. Cleanup
            setUploading(false);
            if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    const handleDeletePhoto = async (photoId: string, photoUrl: string) => {
        if (!confirm("Hapus foto ini secara permanen?")) return;

        try {
            await deleteGalleryPhoto(folderId, photoId, photoUrl);
            setPhotos(prev => prev.filter(p => p.id !== photoId));
            toast.success("Foto berhasil dihapus");
        } catch (err) {
            toast.error("Gagal menghapus foto");
        }
    };

    if (loading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
            </div>
        );
    }

    return (
        <div className="container mx-auto px-6 py-8">
            <div className="flex items-center gap-4 mb-6">
                <Link href="/admin/gallery" className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                    <ArrowLeft className="w-5 h-5 text-slate-600" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Detail Folder</h1>
                    <p className="text-muted-foreground text-sm">Kelola foto dalam album kegiatan Kerigan.</p>
                </div>
            </div>

            {/* Stats & Rules */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div className="bg-white border rounded-xl p-4 flex items-center gap-4 shadow-sm">
                    <div className="p-2 bg-blue-50 rounded-lg">
                        <ImageIcon className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                        <p className="text-xs text-slate-500 font-medium">Jumlah Foto</p>
                        <p className="text-lg font-bold text-slate-900">{photos.length} / {MAX_PHOTOS}</p>
                    </div>
                </div>
                <div className="bg-white border rounded-xl p-4 flex items-center gap-4 shadow-sm">
                    <div className="p-2 bg-amber-50 rounded-lg">
                        <AlertCircle className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                        <p className="text-xs text-slate-500 font-medium">Batas Ukuran</p>
                        <p className="text-lg font-bold text-slate-900">{MAX_SIZE_KB} KB / Foto</p>
                    </div>
                </div>
                <div className="bg-emerald-600 rounded-xl p-4 flex items-center justify-center shadow-md relative overflow-hidden group">
                    <button
                        disabled={photos.length >= MAX_PHOTOS || uploading}
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center gap-2 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed z-10"
                    >
                        {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                        <span>{uploading ? "Mengunggah..." : "Unggah Foto Baru"}</span>
                    </button>
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept="image/*"
                        onChange={handleFileUpload}
                        disabled={uploading}
                    />
                </div>
            </div>

            {error && (
                <div className="mb-8 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-700 text-sm">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <p className="font-medium">{error}</p>
                    <button onClick={() => setError(null)} className="ml-auto">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Photos Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {photos.map((photo) => (
                    <div key={photo.id} className="group relative bg-white border rounded-xl overflow-hidden shadow-sm aspect-[4/3]">
                        <img
                            src={photo.url}
                            alt="Gallery item"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />

                        {/* Uploading Overlay */}
                        {photo.id.toString().startsWith("temp-") && (
                            <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2">
                                <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
                                <span className="text-[10px] font-bold text-emerald-700 animate-pulse">MENGUNGGAH...</span>
                            </div>
                        )}

                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                            <button
                                onClick={() => handleDeletePhoto(photo.id, photo.url)}
                                className="p-3 bg-red-600 text-white rounded-full hover:bg-red-700 transition-transform hover:scale-110 shadow-lg"
                                title="Hapus Foto"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="absolute bottom-3 left-3 px-2 py-1 bg-white/90 backdrop-blur-sm rounded text-[10px] font-bold text-slate-700 shadow-sm border border-slate-200">
                            {photo.size}
                        </div>
                    </div>
                ))}

                {!uploading && photos.length < MAX_PHOTOS && (
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 text-slate-400 hover:border-emerald-400 hover:text-emerald-500 hover:bg-emerald-50 transition-all aspect-[4/3]"
                    >
                        <Plus className="w-8 h-8" />
                        <span className="text-xs font-semibold">Tambah Foto</span>
                    </button>
                )}
            </div>

            {photos.length === 0 && !uploading && (
                <div className="text-center py-20 bg-slate-50 border-2 border-dashed rounded-2xl">
                    <ImageIcon className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                    <p className="text-slate-400 text-sm">Belum ada foto dalam folder ini.</p>
                </div>
            )}
        </div>
    );
}
