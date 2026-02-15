"use client";

import { useState, useEffect } from "react";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { Search, Filter, Loader2 } from "lucide-react";

import { DUSUN_OPTIONS } from "@/lib/constants";
import { getProjects, Project } from "@/lib/firebase/projects";

export default function ProjectsPage() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterStatus, setFilterStatus] = useState("All");
    const [filterLocation, setFilterLocation] = useState("All");

    useEffect(() => {
        async function fetchAllProjects() {
            try {
                const data = await getProjects();
                setProjects(data);
            } catch (error) {
                console.error("Error fetching projects:", error);
            } finally {
                setLoading(false);
            }
        }
        fetchAllProjects();
    }, []);

    const filteredProjects = projects.filter((project) => {
        const matchesSearch = project.title.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = filterStatus === "All" || project.status === filterStatus;
        const matchesLocation = filterLocation === "All" || project.location === filterLocation;

        return matchesSearch && matchesStatus && matchesLocation;
    });

    if (loading) return (
        <div className="flex h-[80vh] items-center justify-center">
            <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
        </div>
    );

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Daftar Proyek</h1>
                    <p className="text-muted-foreground mt-1">
                        Transparansi pembangunan di seluruh wilayah Desa Merden.
                    </p>
                </div>

                <div className="flex gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Cari proyek..."
                            className="pl-9 pr-4 py-2 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm w-full md:w-64"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="relative">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <select
                            className="pl-9 pr-4 py-2 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm appearance-none cursor-pointer"
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                        >
                            <option value="All">Semua Status</option>
                            <option value="Planning">Planning</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>

                    <div className="relative">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <select
                            className="pl-9 pr-4 py-2 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm appearance-none cursor-pointer"
                            value={filterLocation}
                            onChange={(e) => setFilterLocation(e.target.value)}
                        >
                            <option value="All">Semua Dusun</option>
                            {DUSUN_OPTIONS.map(dusun => (
                                <option key={dusun} value={dusun}>{dusun}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.map((project) => (
                    <ProjectCard
                        key={project.id}
                        id={project.id || ""}
                        title={project.title}
                        location={project.location}
                        budget={project.totalBudget || 0}
                        progress={project.progress || 0}
                        status={project.status}
                        source={(project.funding || []).map(f => f.source).join(", ") || (project as any).source || "Dana Desa"}
                        startDate={project.createdAt?.toDate ? project.createdAt.toDate().toLocaleDateString('id-ID') : "Baru"}
                    />
                ))}
            </div>

            {filteredProjects.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-muted-foreground">Tidak ada proyek yang ditemukan.</p>
                </div>
            )}
        </div>
    );
}
