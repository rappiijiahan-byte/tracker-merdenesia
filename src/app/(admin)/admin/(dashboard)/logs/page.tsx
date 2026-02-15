"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Filter, Plus, Calendar, FileText, ArrowRight, Trash2, Edit, Loader2, X } from "lucide-react";
import { getLogs, addLog, updateLog, deleteLog, ProjectLog } from "@/lib/firebase/logs";
import { getProjects, Project } from "@/lib/firebase/projects";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

export default function AdminLogsPage() {
    const [logs, setLogs] = useState<ProjectLog[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterDate, setFilterDate] = useState("");

    // Form and Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingLog, setEditingLog] = useState<ProjectLog | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [formLoading, setFormLoading] = useState(false);

    const [formData, setFormData] = useState({
        projectTitle: "",
        date: new Date().toISOString().split('T')[0],
        activity: ""
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [logsData, projectsData] = await Promise.all([
                getLogs(),
                getProjects()
            ]);
            setLogs(logsData);
            setProjects(projectsData);
        } catch (error) {
            toast.error("Gagal memuat data");
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (log: ProjectLog | null = null) => {
        if (log) {
            setEditingLog(log);
            setFormData({
                projectTitle: log.projectTitle,
                date: log.date,
                activity: log.activity
            });
        } else {
            setEditingLog(null);
            setFormData({
                projectTitle: "",
                date: new Date().toISOString().split('T')[0],
                activity: ""
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.projectTitle || !formData.activity) {
            toast.error("Mohon lengkapi data");
            return;
        }

        setFormLoading(true);
        try {
            const logData: any = {
                ...formData,
                projectId: "manual_entry",
                author: "Admin", // Default internal value
                status: "Verified" // Default internal value
            };

            if (editingLog?.id) {
                await updateLog(editingLog.id, logData);
                toast.success("Jurnal diperbarui");
            } else {
                await addLog(logData);
                toast.success("Jurnal ditambahkan");
            }
            setIsModalOpen(false);
            fetchData();
        } catch (error) {
            toast.error("Gagal menyimpan data");
        } finally {
            setFormLoading(false);
        }
    };

    const confirmDelete = async () => {
        if (!deleteId) return;
        try {
            await deleteLog(deleteId);
            toast.success("Jurnal dihapus");
            setLogs(prev => prev.filter(l => l.id !== deleteId));
        } catch (error) {
            toast.error("Gagal menghapus jurnal");
        } finally {
            setDeleteId(null);
        }
    };

    const filteredLogs = logs.filter(log => {
        const matchesSearch = log.projectTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
            log.activity.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesDate = filterDate ? log.date === filterDate : true;
        return matchesSearch && matchesDate;
    });

    return (
        <div className="container mx-auto px-6 py-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Jurnal Harian</h1>
                    <p className="text-muted-foreground mt-1">Rekap aktivitas dan laporan lapangan dari seluruh proyek.</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow-sm"
                >
                    <Plus className="w-4 h-4" />
                    <span>Tulis Jurnal Baru</span>
                </button>
            </div>

            <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
                <div className="p-4 border-b flex flex-col md:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Cari aktivitas atau nama proyek..."
                            className="w-full pl-9 pr-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="relative w-full md:w-48">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="date"
                            className="w-full pl-9 pr-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-sm text-slate-600"
                            value={filterDate}
                            onChange={(e) => setFilterDate(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto min-h-[400px]">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center p-20">
                            <Loader2 className="w-8 h-8 text-emerald-600 animate-spin mb-4" />
                            <p className="text-slate-500 text-sm italic">Memuat data jurnal...</p>
                        </div>
                    ) : filteredLogs.length === 0 ? (
                        <div className="p-12 text-center">
                            <p className="text-slate-500 mb-2">Tidak ditemukan catatan jurnal.</p>
                            <button onClick={() => handleOpenModal()} className="text-emerald-600 hover:text-emerald-700 font-medium text-sm">+ Tambah Jurnal Baru</button>
                        </div>
                    ) : (
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 text-slate-600 font-medium border-b">
                                <tr>
                                    <th className="px-6 py-3">Tanggal</th>
                                    <th className="px-6 py-3">Proyek</th>
                                    <th className="px-6 py-3">Aktivitas</th>
                                    <th className="px-6 py-3">Pelapor</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {filteredLogs.map((log) => (
                                    <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-slate-500">
                                            {new Date(log.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                        </td>
                                        <td className="px-6 py-4 font-medium text-slate-900">{log.projectTitle}</td>
                                        <td className="px-6 py-4 text-slate-600 max-w-xs truncate">{log.activity}</td>
                                        <td className="px-6 py-4 text-slate-500">{log.author}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold 
                                                ${log.status === "Verified" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}
                                            `}>
                                                {log.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-1">
                                            <button
                                                onClick={() => handleOpenModal(log)}
                                                className="inline-flex p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                                title="Edit"
                                            >
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => setDeleteId(log.id || null)}
                                                className="inline-flex p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Hapus"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Form Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="flex items-center justify-between p-6 border-b">
                            <h3 className="text-xl font-bold text-slate-900">
                                {editingLog ? "Edit Jurnal" : "Tulis Jurnal Baru"}
                            </h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Judul / Nama Proyek</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-2 rounded-xl border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-sm"
                                    placeholder="Masukkan nama proyek..."
                                    required
                                    value={formData.projectTitle}
                                    onChange={(e) => setFormData({ ...formData, projectTitle: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Tanggal</label>
                                <input
                                    type="date"
                                    className="w-full px-4 py-2 rounded-xl border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-sm"
                                    required
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Aktivitas / Kegiatan</label>
                                <textarea
                                    rows={3}
                                    className="w-full px-4 py-2 rounded-xl border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-sm"
                                    placeholder="Apa yang dikerjakan hari ini?"
                                    required
                                    value={formData.activity}
                                    onChange={(e) => setFormData({ ...formData, activity: e.target.value })}
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 py-2.5 border rounded-xl hover:bg-slate-50 font-medium text-slate-700 text-sm"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={formLoading}
                                    className="flex-[2] py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 font-semibold shadow-lg shadow-emerald-600/20 flex justify-center items-center text-sm"
                                >
                                    {formLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : editingLog ? "Simpan Perubahan" : "Simpan Jurnal"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                isOpen={!!deleteId}
                onClose={() => setDeleteId(null)}
                onConfirm={confirmDelete}
                title="Hapus Jurnal?"
                message="Catatan jurnal ini akan dihapus secara permanen."
                isDestructive={true}
                confirmText="Ya, Hapus"
            />
        </div>
    );
}
