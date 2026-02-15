"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Search, Edit, Trash2, Eye, Filter, FileSpreadsheet, Download } from "lucide-react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { getProjects, deleteProject, Project } from "@/lib/firebase/projects";
import { toast } from "sonner";
import { FUNDING_SOURCES } from "@/lib/constants";
import { exportProjectsToExcel } from "@/lib/excel-export";

export default function AdminProjectsPage() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
    const [searchTerm, setSearchTerm] = useState("");
    const [filterSource, setFilterSource] = useState("All");
    const [exporting, setExporting] = useState(false);

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 10;

    const [years, setYears] = useState(["2023", "2024", "2025", "2026", "2027"]);
    const sources = FUNDING_SOURCES;

    useEffect(() => {
        fetchProjects();
    }, []);

    // Reset pagination when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [selectedYear, searchTerm, filterSource]);

    const fetchProjects = async () => {
        try {
            setLoading(true);
            const data = await getProjects();
            setProjects(data);

            // Collect unique years from data if any exceed our default list
            const dataYears = Array.from(new Set(data.map(p => p.fiscalYear))).filter(Boolean);
            setYears(prev => Array.from(new Set([...prev, ...dataYears])).sort());
        } catch (error) {
            toast.error("Gagal mengambil data proyek");
        } finally {
            setLoading(false);
        }
    };

    const filteredProjects = projects.filter(project => {
        const matchesYear = project.fiscalYear === selectedYear;
        const matchesSearch = project.title.toLowerCase().includes(searchTerm.toLowerCase());

        // Match source if any of the project's funding sources match
        // Fallback for old projects that might have a single 'source' string
        const projectFunding = project.funding || [];
        const matchesSource = filterSource === "All" ||
            projectFunding.some(f => f.source === filterSource) ||
            // @ts-expect-error fallback for old data format
            (project.source === filterSource);

        return matchesYear && matchesSearch && matchesSource;
    });

    // Pagination calculations
    const totalPages = Math.ceil(filteredProjects.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const paginatedProjects = filteredProjects.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    const confirmDelete = async () => {
        if (deleteId) {
            try {
                await deleteProject(deleteId);
                toast.success("Proyek berhasil dihapus");
                setProjects(prev => prev.filter(p => p.id !== deleteId));
            } catch (error) {
                toast.error("Gagal menghapus proyek");
            } finally {
                setDeleteId(null);
            }
        }
    };

    const handleExport = async () => {
        if (filteredProjects.length === 0) {
            toast.error("Tidak ada data untuk diekspor");
            return;
        }
        setExporting(true);
        try {
            await exportProjectsToExcel(filteredProjects, selectedYear);
            toast.success("Excel berhasil diunduh");
        } catch (error) {
            console.error(error);
            toast.error("Gagal mengekspor ke Excel");
        } finally {
            setExporting(false);
        }
    };

    return (
        <div className="container mx-auto px-6 py-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Manajemen Proyek</h1>
                    <p className="text-muted-foreground mt-1">Kelola data proyek, update progres, dan jurnal harian.</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={handleExport}
                        disabled={exporting}
                        className="flex items-center space-x-2 px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
                    >
                        {exporting ? <div className="w-4 h-4 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin"></div> : <FileSpreadsheet className="w-4 h-4 text-emerald-600" />}
                        <span>Export Excel</span>
                    </button>
                    <Link href="/admin/projects/new" className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow-sm">
                        <Plus className="w-4 h-4" />
                        <span>Tambah Proyek</span>
                    </Link>
                </div>
            </div>

            <div className="bg-white rounded-xl border shadow-sm overflow-hidden mb-8">
                <div className="p-4 border-b flex flex-col md:flex-row gap-4 items-center">
                    {/* Search bar */}
                    <div className="relative flex-1 w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Cari proyek berdasarkan nama..."
                            className="w-full pl-9 pr-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    {/* Dropdown Filters */}
                    <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                        {/* Year Filter */}
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tahun:</span>
                            <div className="flex items-center">
                                <select
                                    value={selectedYear}
                                    onChange={(e) => setSelectedYear(e.target.value)}
                                    className="px-3 py-2 rounded-l-lg border border-r-0 text-sm outline-none bg-white focus:ring-2 focus:ring-emerald-500/20 min-w-[100px]"
                                >
                                    {years.map(y => <option key={y} value={y}>{y}</option>)}
                                </select>
                                <button
                                    onClick={() => {
                                        const newYear = prompt("Masukkan Tahun Baru (contoh: 2028):");
                                        if (newYear && /^\d{4}$/.test(newYear)) {
                                            if (!years.includes(newYear)) {
                                                setYears([...years, newYear].sort());
                                                setSelectedYear(newYear);
                                            } else {
                                                alert("Tahun sudah ada!");
                                            }
                                        }
                                    }}
                                    className="p-2 border rounded-r-lg bg-slate-50 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                                    title="Tambah Tahun"
                                >
                                    <Plus className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Source Filter */}
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Sumber:</span>
                            <select
                                value={filterSource}
                                onChange={(e) => setFilterSource(e.target.value)}
                                className="px-3 py-2 rounded-lg border text-sm outline-none bg-white focus:ring-2 focus:ring-blue-500/20 min-w-[180px]"
                            >
                                <option value="All">Semua Sumber Dana</option>
                                {sources.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto min-h-[400px]">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center p-20">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mb-4"></div>
                            <p className="text-slate-500 text-sm">Memuat data proyek...</p>
                        </div>
                    ) : filteredProjects.length === 0 ? (
                        <div className="p-12 text-center">
                            <p className="text-slate-500 mb-2">
                                Tidak ditemukan proyek di Tahun {selectedYear}
                                {filterSource !== "All" && ` dengan sumber dana ${filterSource}`}
                            </p>
                            <Link href="/admin/projects/new" className="text-emerald-600 hover:text-emerald-700 font-medium text-sm">
                                + Tambah Proyek Baru
                            </Link>
                        </div>
                    ) : (
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 text-slate-600 font-medium border-b">
                                <tr>
                                    <th className="px-4 py-3">Nama Proyek</th>
                                    <th className="px-4 py-3">Sumber Dana</th>
                                    <th className="px-4 py-3">Lokasi</th>
                                    <th className="px-4 py-3">Progres</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {paginatedProjects.map((project) => (
                                    <tr key={project.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-4 py-3 font-medium text-slate-900">{project.title}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap gap-1">
                                                {(project.funding || []).map((f, i) => (
                                                    <span key={i} className="inline-flex items-center px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-medium border border-blue-100">
                                                        {f.source}
                                                    </span>
                                                ))}
                                                {(!project.funding || project.funding.length === 0) && (project as any).source && (
                                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-50 text-slate-700 text-[10px] font-medium border border-slate-100">
                                                        {(project as any).source}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-slate-500">{project.location}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                                    <div style={{ width: `${project.progress || 0}%` }} className={`h-full ${(project.progress || 0) === 100 ? "bg-emerald-500" : "bg-blue-500"}`}></div>
                                                </div>
                                                <span className="text-xs text-muted-foreground">{project.progress || 0}%</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-right space-x-2">
                                            <Link href={`/projects/${project.id}`} target="_blank" className="inline-flex p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Lihat Publik">
                                                <Eye className="w-4 h-4" />
                                            </Link>
                                            <Link href={`/admin/projects/${project.id}`} className="inline-flex p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="Edit / Update">
                                                <Edit className="w-4 h-4" />
                                            </Link>
                                            <button onClick={() => project.id && setDeleteId(project.id)} className="inline-flex p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Hapus">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Pagination Controls */}
                {!loading && filteredProjects.length > 0 && (
                    <div className="p-4 border-t bg-slate-50 flex items-center justify-between">
                        <p className="text-xs text-slate-500">
                            Menampilkan <span className="font-semibold">{startIndex + 1}</span> - <span className="font-semibold">{Math.min(startIndex + ITEMS_PER_PAGE, filteredProjects.length)}</span> dari <span className="font-semibold">{filteredProjects.length}</span> proyek
                        </p>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="px-3 py-1.5 rounded border bg-white text-xs font-medium hover:bg-slate-50 disabled:opacity-50 transition-colors"
                            >
                                Sebelumnya
                            </button>

                            <div className="flex items-center gap-1 mx-2">
                                {[...Array(totalPages)].map((_, i) => (
                                    <button
                                        key={i + 1}
                                        onClick={() => setCurrentPage(i + 1)}
                                        className={`w-8 h-8 rounded text-xs font-semibold transition-all ${currentPage === i + 1
                                            ? "bg-emerald-600 text-white shadow-sm"
                                            : "hover:bg-slate-200 text-slate-600"
                                            }`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>

                            <button
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                                className="px-3 py-1.5 rounded border bg-white text-xs font-medium hover:bg-slate-50 disabled:opacity-50 transition-colors"
                            >
                                Selanjutnya
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <ConfirmModal
                isOpen={!!deleteId}
                onClose={() => setDeleteId(null)}
                onConfirm={confirmDelete}
                title="Hapus Proyek?"
                message="Apakah Anda yakin ingin menghapus proyek ini secara permanen? Data yang dihapus tidak dapat dikembalikan."
                isDestructive={true}
                confirmText="Ya, Hapus"
            />
        </div>
    );
}
