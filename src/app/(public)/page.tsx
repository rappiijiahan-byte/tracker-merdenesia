"use client";

import { useEffect, useState } from "react";
import { StatCard } from "@/components/ui/StatCard";
import { BudgetChart } from "@/components/charts/BudgetChart";
import { FolderOpen, CheckCircle, Clock, Wallet, MapPin } from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { getProjects } from "@/lib/firebase/projects";

// Dynamically import Map to avoid SSR errors
const ProjectMap = dynamic(() => import("@/components/maps/ProjectMap"), {
    ssr: false,
    loading: () => (
        <div className="w-full h-full bg-slate-50 flex items-center justify-center border-2 border-dashed rounded-lg">
            <div className="flex flex-col items-center gap-2">
                <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-slate-400 text-sm font-medium">Memuat Peta...</span>
            </div>
        </div>
    )
});

export default function PublicDashboard() {
    const [projects, setProjects] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            try {
                const data = await getProjects();

                // Demo fallbacks if DB is empty
                const displayData = data.length > 0 ? data : [
                    { id: "demo1", title: "Pembangunan Talud RW 02", lat: -7.4682, long: 109.5298, status: "In Progress" },
                    { id: "demo2", title: "Rabat Beton Jalan Tani", lat: -7.4720, long: 109.5250, status: "Completed" }
                ];

                setProjects(displayData);
            } catch (error) {
                console.error("Error fetching projects:", error);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);

    const totalProjects = projects.length;
    const completedProjects = projects.filter(p => p.status === "Completed").length;
    const ongoingProjects = projects.filter(p => p.status === "In Progress").length;
    const totalBudget = projects.reduce((acc, p) => acc + (p.budget || 0), 0);

    return (
        <div className="container mx-auto px-4 py-8 space-y-8">
            {/* Setion: Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 leading-tight">Dashboard Transparansi Desa</h1>
                <p className="text-slate-500 mt-2 text-sm max-w-2xl">
                    Pantau realisasi pembangunan dan penggunaan anggaran Desa Merden secara terbuka untuk masyarakat desa yang lebih cerdas.
                </p>
            </div>

            {/* Section: Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    title="Total Proyek"
                    value={totalProjects}
                    icon={FolderOpen}
                    description="Seluruh Proyek Fisik"
                    color="blue"
                />
                <StatCard
                    title="Dalam Pengerjaan"
                    value={ongoingProjects}
                    icon={Clock}
                    description="Progres Lapangan"
                    color="amber"
                />
                <StatCard
                    title="Selesai"
                    value={completedProjects}
                    icon={CheckCircle}
                    description="Telah Serah Terima"
                    color="emerald"
                />
                <StatCard
                    title="Total Anggaran"
                    value={`Rp ${(totalBudget / 1000000).toFixed(1)}M`}
                    icon={Wallet}
                    description="Total Dana Terserap"
                    color="slate"
                />
            </div>

            {/* Section: Charts & Map */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Section: Recent Projects */}
                    <div className="bg-white rounded-xl border shadow-sm p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-slate-900">Proyek Terbaru</h3>
                            <Link href="/projects" className="text-sm font-semibold text-emerald-600 hover:text-emerald-700">Lihat Semua</Link>
                        </div>
                        <div className="space-y-2">
                            {projects.slice(0, 3).map((project) => (
                                <Link
                                    key={project.id}
                                    href={`/projects/${project.id}`}
                                    className="flex justify-between items-center p-3 rounded-xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100 group"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="p-2 bg-slate-100 rounded-lg group-hover:bg-white transition-colors">
                                            <MapPin className="w-4 h-4 text-slate-500" />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-slate-900">{project.title}</h4>
                                            <p className="text-xs text-slate-500">{project.location || 'Lokasi Belum Diset'} &bull; {project.source || 'Sumber Dana'}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className={`text-sm font-bold ${project.status === "Completed" ? "text-emerald-600" : "text-amber-600"
                                            }`}>
                                            {project.progress || (project.status === 'Completed' ? 100 : 0)}%
                                        </div>
                                        <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400">{project.status}</div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border shadow-sm p-2 overflow-hidden">
                        <BudgetChart />
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-white rounded-xl border shadow-sm p-6 h-fit">
                        <div className="mb-4">
                            <h3 className="text-lg font-bold text-slate-900">Peta Sebaran</h3>
                            <p className="text-sm text-slate-500">Visualisasi lokasi pembangunan Desa Merden.</p>
                        </div>
                        <div className="w-full h-[400px] rounded-xl border-2 border-slate-50 overflow-hidden shadow-inner bg-slate-50">
                            <ProjectMap projects={projects} />
                        </div>
                    </div>

                    <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-xl shadow-sm">
                        <h3 className="font-bold text-emerald-900 mb-2">Komitmen Transparansi</h3>
                        <p className="text-sm text-emerald-800 leading-relaxed opacity-80">
                            Pemerintah Desa Merden berkomitmen menyajikan data pembangunan yang akuran dan mudah diakses sebagai bentuk pertanggungjawaban publik.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

