"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { StatCard } from "@/components/ui/StatCard";
import { FolderKanban, FilePlus, Newspaper, Activity, ArrowRight, Loader2 } from "lucide-react";
import { getProjects, Project } from "@/lib/firebase/projects";

export default function AdminDashboard() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchDashboardData() {
            try {
                const data = await getProjects();
                setProjects(data);
            } catch (error) {
                console.error("Error fetching dashboard data:", error);
            } finally {
                setLoading(false);
            }
        }
        fetchDashboardData();
    }, []);

    const activeProjects = projects.filter(p => p.status === "In Progress");
    const totalBudget = projects.reduce((acc, p) => acc + (p.totalBudget || 0), 0);
    const projectsNeedUpdate = projects.filter(p => p.status !== "Completed").slice(0, 4);

    if (loading) {
        return (
            <div className="flex h-[80vh] items-center justify-center">
                <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
            </div>
        );
    }

    return (
        <div className="container mx-auto px-6 py-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Dashboard Admin</h1>
                    <p className="text-muted-foreground mt-1">Selamat datang kembali, Admin.</p>
                </div>
                <div className="flex gap-3">
                    <Link href="/admin/projects/new" className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium shadow-sm">
                        <FilePlus className="w-4 h-4" />
                        <span>Proyek Baru</span>
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <StatCard
                    title="Proyek Aktif"
                    value={activeProjects.length}
                    icon={FolderKanban}
                    color="emerald"
                    description={`${activeProjects.length} Proyek Sedang Berjalan`}
                />
                <StatCard
                    title="Total Anggaran"
                    value={new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumSignificantDigits: 3 }).format(totalBudget)}
                    icon={Activity}
                    color="slate"
                    description="Total Alokasi Direncanakan"
                />
            </div>

            <div className="grid grid-cols-1 gap-8">
                {/* Projects Need Attention */}
                <div className="bg-white rounded-xl border shadow-sm p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-semibold text-lg text-slate-900 border-l-4 border-emerald-500 pl-3">Perlu Update Progres</h3>
                        <Link href="/admin/projects" className="text-sm text-emerald-600 hover:text-emerald-700 font-medium">
                            Semua Proyek <ArrowRight className="w-3.5 h-3.5 inline-block ml-1" />
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {projectsNeedUpdate.length === 0 ? (
                            <div className="col-span-full text-center py-10">
                                <Activity className="w-10 h-10 text-slate-200 mx-auto mb-2" />
                                <p className="text-slate-400 text-sm">Semua proyek telah selesai.</p>
                            </div>
                        ) : projectsNeedUpdate.map((project) => (
                            <div key={project.id} className="p-4 rounded-xl border-2 border-slate-50 bg-white hover:border-emerald-100 transition-all flex justify-between items-center group shadow-sm">
                                <div className="flex-1">
                                    <h4 className="font-bold text-sm text-slate-900 group-hover:text-emerald-700 transition-colors uppercase truncate max-w-[200px]">{project.title}</h4>
                                    <div className="flex items-center mt-2">
                                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden max-w-[120px]">
                                            <div
                                                className="h-full bg-emerald-500"
                                                style={{ width: `${project.progress || 0}%` }}
                                            ></div>
                                        </div>
                                        <span className="text-xs font-bold text-slate-500 ml-3">{project.progress || 0}%</span>
                                    </div>
                                    <p className="text-[10px] text-slate-400 mt-2 font-medium">{project.location}</p>
                                </div>
                                <Link
                                    href={`/admin/projects/${project.id}`}
                                    className="ml-4 px-4 py-2 text-xs font-bold bg-slate-50 text-slate-700 rounded-lg hover:bg-emerald-600 hover:text-white transition-all border border-slate-100"
                                >
                                    UPDATE
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
