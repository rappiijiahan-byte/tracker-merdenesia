"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, MapPin, CheckCircle2, CircleDashed, Banknote, Loader2 } from "lucide-react";
import { clsx } from "clsx";

import { DUSUN_OPTIONS } from "@/lib/constants";
import { terbilang } from "@/lib/terbilang";
import { getProject, Project } from "@/lib/firebase/projects";

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [project, setProject] = useState<Project | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchProject() {
            try {
                const data = await getProject(id);
                setProject(data);
            } catch (error) {
                console.error("Error fetching project:", error);
            } finally {
                setLoading(false);
            }
        }
        fetchProject();
    }, [id]);

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(val);
    };

    if (loading) return (
        <div className="flex h-[80vh] items-center justify-center">
            <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
        </div>
    );

    if (!project) return (
        <div className="container mx-auto px-4 py-20 text-center">
            <p className="text-muted-foreground mb-4">Proyek tidak ditemukan.</p>
            <Link href="/projects" className="text-emerald-600 font-medium">Kembali ke Daftar Proyek</Link>
        </div>
    );

    return (
        <div className="container mx-auto px-4 py-8 max-w-5xl">
            <Link href="/projects" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6 transition-colors">
                <ArrowLeft className="w-4 h-4 mr-1" />
                Kembali ke Daftar Proyek
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-8">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className={clsx(
                                "px-3 py-1 rounded-full text-xs font-medium border",
                                project.status === "Completed" ? "bg-emerald-100 text-emerald-700 border-emerald-200" :
                                    project.status === "In Progress" ? "bg-amber-100 text-amber-700 border-amber-200" :
                                        "bg-slate-100 text-slate-700 border-slate-200"
                            )}>
                                {project.status}
                            </span>
                            <span className="text-sm text-muted-foreground flex items-center">
                                <Calendar className="w-3.5 h-3.5 mr-1" /> {project.createdAt?.toDate ? project.createdAt.toDate().toLocaleDateString('id-ID') : "Baru"}
                            </span>
                        </div>
                        <h1 className="text-3xl font-bold tracking-tight mb-2 text-slate-900">{project.title}</h1>
                        <div className="flex items-center text-slate-600">
                            <MapPin className="w-4 h-4 mr-1.5" />
                            {project.location}
                        </div>
                    </div>

                    <div className="bg-card rounded-xl border p-6 shadow-sm">
                        <h3 className="font-semibold text-lg mb-4">Progres Fisik</h3>
                        <div className="relative pt-1">
                            <div className="flex mb-2 items-center justify-between">
                                <div>
                                    <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-emerald-600 bg-emerald-200">
                                        Realisasi
                                    </span>
                                </div>
                                <div className="text-right">
                                    <span className="text-xs font-semibold inline-block text-emerald-600">
                                        {project.progress}%
                                    </span>
                                </div>
                            </div>
                            <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-emerald-100">
                                <div style={{ width: `${project.progress}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-emerald-500 transition-all duration-700"></div>
                            </div>
                            <p className="text-sm text-muted-foreground">{project.description}</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h3 className="font-semibold text-xl">Log Aktivitas Harian</h3>
                        <div className="p-12 text-center bg-slate-50 border border-dashed rounded-xl">
                            <p className="text-slate-400 text-sm italic">Belum ada aktivitas harian yang dicatat untuk proyek ini.</p>
                        </div>
                    </div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    {/* Map Placeholder */}
                    <div className="rounded-xl border bg-card p-1 shadow-sm overflow-hidden">
                        <div className="bg-muted h-48 w-full flex items-center justify-center flex-col text-muted-foreground">
                            <MapPin className="w-8 h-8 mb-2 opacity-50" />
                            <span className="text-xs">Peta Lokasi Proyek</span>
                        </div>
                        <div className="p-3 bg-white text-xs text-center border-t">
                            Koordinat: {project.lat || "-"}, {project.long || "-"}
                        </div>
                    </div>

                    {/* Funding Details */}
                    <div className="rounded-xl border bg-card shadow-sm p-6">
                        <h3 className="font-semibold mb-4 flex items-center">
                            <Banknote className="w-5 h-5 mr-2 text-slate-500" />
                            Sumber Dana
                        </h3>

                        <div className="mb-6">
                            <p className="text-sm text-muted-foreground mb-1">Total Pagu Anggaran</p>
                            <p className="text-2xl font-bold text-slate-900">{formatCurrency(project.totalBudget || 0)}</p>

                            <p className="text-xs italic text-slate-500 mt-1 pb-3 border-b">
                                {terbilang(project.totalBudget || 0)} Rupiah
                            </p>

                            <div className="mt-3 space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Volume</span>
                                    <span className="font-medium text-right">{project.volume}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Pelaksana</span>
                                    <span className="font-medium text-right">{project.executor}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Tahun Anggaran</span>
                                    <span className="font-medium text-right">{project.fiscalYear}</span>
                                </div>
                            </div>

                            <div className="mt-4 pt-4 border-t">
                                <span className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">Sumber Dana Utama</span>
                                <div className="inline-block px-2 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded border border-blue-100">
                                    {project.funding?.[0]?.source || (project as any).source || "Dana Desa"}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3 pt-4 border-t">
                            <span className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">Rincian Penggunaan</span>
                            {project.funding?.map((fund, idx) => (
                                <div key={idx} className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">{fund.source}</span>
                                    <span className="font-medium">{formatCurrency(fund.amount)}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-xl border bg-card shadow-sm p-6">
                        <h3 className="font-semibold mb-4">Galeri Dokumentasi</h3>
                        <div className="grid grid-cols-3 gap-2">
                            {[0, 50, 100].map((p, i) => (
                                <div key={i} className="aspect-square bg-slate-100 rounded-lg flex items-center justify-center text-xs text-muted-foreground border">
                                    {p}%
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
