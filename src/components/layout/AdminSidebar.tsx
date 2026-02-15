"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, FilePlus, FolderKanban, LogOut, Settings, Newspaper, Images } from "lucide-react";
import { clsx } from "clsx";

const navItems = [
    { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/projects/new", label: "Tambah Proyek", icon: FilePlus },
    { href: "/admin/projects", label: "Manajemen Proyek", icon: FolderKanban },
    { href: "/admin/gallery", label: "Galery Kerigan", icon: Images },
    { href: "/admin/settings", label: "Pengaturan", icon: Settings },
];

export function AdminSidebar() {
    const pathname = usePathname();
    const router = useRouter();

    const handleLogout = () => {
        // In a real app, clear auth tokens/cookies here
        // e.g., document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        // localStorage.removeItem("user");

        router.push("/");
    };

    return (
        <div className="w-64 h-screen bg-slate-900 text-white flex flex-col fixed left-0 top-0 overflow-y-auto">
            <div className="px-6 py-5 border-b border-slate-800">
                <h1 className="text-lg font-bold tracking-tight">Admin Merden</h1>
                <p className="text-xs text-slate-400 mt-0.5">Pemerintah Desa Merden</p>
            </div>

            <nav className="flex-1 p-3 space-y-1">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    // Strict check for 'new' path to prevent parent 'projects' from claiming active state
                    let isActive = pathname === item.href || (pathname.startsWith(`${item.href}/`) && item.href !== "/admin/dashboard");

                    // Special case: Don't highlight "Manajemen Proyek" if we are on "Tambah Proyek"
                    if (item.href === "/admin/projects" && pathname === "/admin/projects/new") {
                        isActive = false;
                    }

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={clsx(
                                "flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                                isActive
                                    ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/20"
                                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                            )}
                        >
                            <Icon size={18} />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-slate-800">
                <button
                    onClick={handleLogout}
                    className="flex items-center space-x-3 px-3 py-2.5 w-full rounded-lg text-red-400 hover:bg-red-950/30 hover:text-red-300 transition-colors text-sm font-medium"
                >
                    <LogOut size={18} />
                    <span>Keluar</span>
                </button>
            </div>
        </div>
    );
}

