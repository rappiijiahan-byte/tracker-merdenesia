"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Circle, Save, Plus, FileText, Settings, Trash2, Loader2, Activity } from "lucide-react";
import { clsx } from "clsx";
import { DUSUN_OPTIONS } from "@/lib/constants";
import { terbilang } from "@/lib/terbilang";
import { getProject, deleteProject, updateProject, Project } from "@/lib/firebase/projects";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function ProjectEditPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("progress");
    const [project, setProject] = useState<Project | null>(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [newLog, setNewLog] = useState({ date: "", activity: "" });

    useEffect(() => {
        async function loadProject() {
            try {
                const data = await getProject(id);
                if (data) {
                    setProject(data);
                } else {
                    toast.error("Proyek tidak ditemukan");
                    router.push("/admin/projects");
                }
            } catch (error) {
                toast.error("Gagal memuat data");
            } finally {
                setLoading(false);
            }
        }
        loadProject();
    }, [id, router]);

    const calculateProgress = () => {
        if (!project) return 0;
        return project.progress || 0;
    };

    const handleUpdateProject = async () => {
        if (!project || !project.id) return;
        setUpdating(true);
        try {
            await updateProject(project.id, project);
            toast.success("Perubahan berhasil disimpan");
        } catch (error) {
            toast.error("Gagal menyimpan perubahan");
        } finally {
            setUpdating(false);
        }
    };

    const handleDelete = async () => {
        if (!project || !project.id) return;
        if (confirm("Hapus proyek ini secara permanen?")) {
            try {
                await deleteProject(project.id);
                toast.success("Proyek berhasil dihapus");
                router.push("/admin/projects");
            } catch (error) {
                toast.error("Gagal menghapus proyek");
            }
        }
    };

    const handleAddLog = (e: React.FormEvent) => {
        e.preventDefault();
        // Since logs are not yet fully implemented in the schema as a separate collection,
        // we'll keep them as local state for now or until schema is updated.
        alert("Fitur Jurnal akan segera hadir!");
    };

    if (loading) return (
        <div className="flex h-[80vh] items-center justify-center">
            <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
        </div>
    );

    if (!project) return null;

    return (
        <div className="container mx-auto px-6 py-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-4">
                    <Link href="/admin/projects" className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                        <ArrowLeft className="w-5 h-5 text-slate-600" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">{project.title}</h1>
                        <p className="text-muted-foreground text-sm flex items-center gap-2">
                            {project.location} &bull;
                            <span className={clsx(
                                "font-medium",
                                calculateProgress() === 100 ? "text-emerald-600" : "text-amber-600"
                            )}>
                                {calculateProgress()}% Completed
                            </span>
                        </p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={handleDelete}
                        className="flex items-center px-4 py-2 border rounded-lg bg-white hover:bg-slate-50 text-sm font-medium text-red-600 border-red-200"
                    >
                        <Trash2 className="w-4 h-4 mr-2" /> Hapus
                    </button>
                    <button
                        disabled={updating}
                        onClick={handleUpdateProject}
                        className="flex items-center px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 text-sm font-medium shadow-sm disabled:opacity-50"
                    >
                        {updating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                        Simpan Perubahan
                    </button>
                </div>
            </div>
            {/* Tabs */}
            <div className="flex border-b mb-6 overflow-x-auto">
                <button
                    onClick={() => setActiveTab("progress")}
                    className={clsx(
                        "px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                        activeTab === "progress" ? "border-emerald-500 text-emerald-600" : "border-transparent text-slate-500 hover:text-slate-700"
                    )}
                >
                    checklist Pekerjaan
                </button>
                <button
                    onClick={() => setActiveTab("logs")}
                    className={clsx(
                        "px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                        activeTab === "logs" ? "border-emerald-500 text-emerald-600" : "border-transparent text-slate-500 hover:text-slate-700"
                    )}
                >
                    Jurnal Harian
                </button>
                <button
                    onClick={() => setActiveTab("settings")}
                    className={clsx(
                        "px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                        activeTab === "settings" ? "border-emerald-500 text-emerald-600" : "border-transparent text-slate-500 hover:text-slate-700"
                    )}
                >
                    Edit Data & Lokasi
                </button>
            </div>

            {/* Content */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2">
                    {activeTab === "progress" && (
                        <div className="space-y-6">
                            <div className="bg-white rounded-xl border shadow-sm p-6">
                                <h3 className="font-semibold text-slate-800 mb-6 flex items-center gap-2">
                                    <Activity className="w-5 h-5 text-emerald-600" />
                                    Update Progres Fisik
                                </h3>

                                <div className="space-y-8 py-4">
                                    <div className="relative">
                                        <input
                                            type="range"
                                            min="0"
                                            max="100"
                                            step="5"
                                            value={project.progress || 0}
                                            onChange={(e) => setProject({ ...project, progress: parseInt(e.target.value) })}
                                            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                                        />
                                        <div className="flex justify-between mt-2 text-[10px] text-slate-400 font-medium">
                                            <span>0%</span>
                                            <span>25%</span>
                                            <span>50%</span>
                                            <span>75%</span>
                                            <span>100%</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                                        <div>
                                            <p className="text-sm font-bold text-slate-900">Status Progres Saat Ini</p>
                                            <p className="text-xs text-slate-500 mt-1">Geser slider di atas untuk memperbarui progres proyek.</p>
                                        </div>
                                        <div className="text-3xl font-black text-emerald-600">
                                            {project.progress || 0}%
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === "logs" && (
                        <div className="space-y-6">
                            <div className="bg-white p-6 rounded-xl border shadow-sm">
                                <h3 className="font-semibold mb-4">Tambah Catatan Baru</h3>
                                <form onSubmit={handleAddLog} className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-medium text-slate-500 mb-1">Tanggal</label>
                                            <input
                                                type="date"
                                                required
                                                className="w-full px-3 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                                                value={newLog.date}
                                                onChange={(e) => setNewLog({ ...newLog, date: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-slate-500 mb-1">Upload Foto (Opsional)</label>
                                            <input
                                                type="file"
                                                className="w-full px-3 py-2 rounded-lg border bg-slate-50 text-sm"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-500 mb-1">Aktivitas / Kendala</label>
                                        <textarea
                                            rows={3}
                                            required
                                            className="w-full px-3 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                                            placeholder="Catat progres fisik, material masuk, atau kendala di lapangan..."
                                            value={newLog.activity}
                                            onChange={(e) => setNewLog({ ...newLog, activity: e.target.value })}
                                        />
                                    </div>
                                    <button type="submit" className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700">
                                        Tambah Jurnal
                                    </button>
                                </form>
                            </div>

                            <div className="space-y-4">
                                <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed text-slate-400 text-sm">
                                    Belum ada jurnal untuk proyek ini.
                                </div>
                            </div>
                        </div>
                    )}
                    {/* Settings / Edit Data Tab */}
                    {activeTab === "settings" && (
                        <div className="bg-white p-6 rounded-xl border shadow-sm space-y-4">
                            <h3 className="font-semibold mb-4">Edit Data Proyek</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Nama Proyek</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                                        value={project.title}
                                        onChange={(e) => setProject({ ...project, title: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Lokasi (Dusun)</label>
                                    <select
                                        className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none bg-white"
                                        value={project.location}
                                        onChange={(e) => setProject({ ...project, location: e.target.value })}
                                    >
                                        <option value="">Pilih Lokasi</option>
                                        {DUSUN_OPTIONS.map(dusun => (
                                            <option key={dusun} value={dusun}>{dusun}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Status Proyek</label>
                                    <select
                                        className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none bg-white"
                                        value={project.status}
                                        onChange={(e) => setProject({ ...project, status: e.target.value as any })}
                                    >
                                        <option value="Planning">Planning</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                </div>
                                <div className="pt-4">
                                    <button
                                        disabled={updating}
                                        onClick={handleUpdateProject}
                                        className="px-4 py-2 bg-slate-900 text-white font-medium rounded-lg hover:bg-slate-800 transition-colors flex items-center disabled:opacity-50"
                                    >
                                        {updating && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                        Simpan Perubahan Data
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    <div className="bg-emerald-50 rounded-xl p-6 border border-emerald-100">
                        <h3 className="font-semibold text-emerald-900 mb-2">Ringkasan Progres</h3>
                        <div className="text-4xl font-bold text-emerald-600 mb-1">
                            {calculateProgress()}%
                        </div>
                        <p className="text-xs text-emerald-700">
                            Status progres real-time untuk laporan warga.
                        </p>
                    </div>

                    <div className="p-4 bg-white border rounded-xl shadow-sm text-sm">
                        <h4 className="font-semibold mb-2 flex items-center">
                            <Settings className="w-4 h-4 mr-2" /> Informasi
                        </h4>
                        <div className="space-y-2 text-slate-600">
                            <p><span className="text-slate-400">ID:</span> {project.id}</p>
                            <p><span className="text-slate-400">Dibuat:</span> 20 Mar 2024</p>
                            <p><span className="text-slate-400">Update Terakhir:</span> 2 hari lalu</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
