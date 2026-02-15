"use client";

import { useState } from "react";
import { Save, User, Globe, Building2, Bell, Lock, Database } from "lucide-react";

export default function AdminSettingsPage() {
    const [loading, setLoading] = useState(false);

    // Mock settings state
    const [settings, setSettings] = useState({
        siteName: "Tracker Merdenesia",
        description: "Sistem Transparansi & Pantau Proyek Desa Merden",
        desaName: "Desa Merden",
        address: "Jl. Raya Merden No. 1",
        email: "admin@merden.desa.id",
        maintenanceMode: false,
        notifications: true
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;

        setSettings(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            alert("Pengaturan berhasil disimpan (Mock)!");
        }, 1000);
    };

    return (
        <div className="container mx-auto px-6 py-8">
            <div className="mb-8">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">Pengaturan Sistem</h1>
                <p className="text-slate-500 text-sm mt-1">Kelola konfigurasi aplikasi dan preferensi akun.</p>
            </div>

            <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-3 gap-8">

                {/* Section: Website Config */}
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-xl border shadow-sm space-y-4">
                        <div className="flex items-center gap-2 border-b pb-3 mb-4">
                            <Building2 className="w-5 h-5 text-emerald-600" />
                            <h2 className="font-semibold text-slate-800">Informasi Instansi & Website</h2>
                        </div>

                        <div className="grid gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Nama Aplikasi</label>
                                <input
                                    type="text"
                                    name="siteName"
                                    value={settings.siteName}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Deskripsi Singkat</label>
                                <textarea
                                    name="description"
                                    value={settings.description}
                                    onChange={handleInputChange}
                                    rows={2}
                                    className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-sm"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Nama Instansi / Desa</label>
                                    <input
                                        type="text"
                                        name="desaName"
                                        value={settings.desaName}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Email Kontak</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={settings.email}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-sm"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl border shadow-sm space-y-4">
                        <div className="flex items-center gap-2 border-b pb-3 mb-4">
                            <Lock className="w-5 h-5 text-emerald-600" />
                            <h2 className="font-semibold text-slate-800">Keamanan Akun</h2>
                        </div>

                        <div className="grid gap-4 max-w-md">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Password Baru</label>
                                <input
                                    type="password"
                                    className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-sm"
                                    placeholder="Kosongkan jika tidak ingin mengubah"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Konfirmasi Password</label>
                                <input
                                    type="password"
                                    className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-sm"
                                    placeholder="Ulangi password baru"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Config */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-xl border shadow-sm space-y-4">
                        <div className="flex items-center gap-2 border-b pb-3 mb-4">
                            <Bell className="w-5 h-5 text-emerald-600" />
                            <h2 className="font-semibold text-slate-800">Preferensi</h2>
                        </div>

                        <div className="space-y-4">
                            <label className="flex items-center justify-between cursor-pointer group">
                                <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900">Notifikasi Email</span>
                                <input
                                    type="checkbox"
                                    name="notifications"
                                    checked={settings.notifications}
                                    onChange={handleInputChange}
                                    className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 border-gray-300"
                                />
                            </label>

                            <div className="pt-4 border-t border-slate-100">
                                <div className="flex items-center gap-2 mb-2">
                                    <Database className="w-5 h-5 text-emerald-600" />
                                    <h3 className="font-semibold text-slate-800">Koneksi Database</h3>
                                </div>
                                <div className="flex items-center gap-2 mb-3">
                                    <div className={`w-3 h-3 rounded-full ${process.env.NEXT_PUBLIC_FIREBASE_API_KEY ? "bg-emerald-500" : "bg-red-500"}`}></div>
                                    <span className="text-xs text-slate-500">
                                        {process.env.NEXT_PUBLIC_FIREBASE_API_KEY ? "Terhubung ke Firebase" : "API Key Belum Diset"}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={async () => {
                                        if (!confirm("Isi database dengan data dummy awal?")) return;
                                        try {
                                            const { seedProjects } = await import("@/lib/firebase/projects");
                                            // Mock data from projects page (simplified version)
                                            const MOCK_PROJECTS = [
                                                { title: "Pembangunan Talud RW 02", location: "Dus. Merden Tengah", budget: 85000000, progress: 50, status: "In Progress", fiscalYear: "2024", source: "Dana Desa" },
                                                { title: "Rabat Beton Jalan Tani", location: "Dus. Karangmangu", budget: 120000000, progress: 100, status: "Completed", fiscalYear: "2023", source: "BKK" },
                                                { title: "Rehabilitasi Posyandu Melati", location: "Dus. Dawuhan", budget: 45000000, progress: 0, status: "Planning", fiscalYear: "2025", source: "PADes" }
                                            ];
                                            // @ts-expect-error simple mock cast
                                            await seedProjects(MOCK_PROJECTS);
                                            alert("Database berhasil di-seed!");
                                        } catch (e) {
                                            alert("Gagal seeding: " + e);
                                        }
                                    }}
                                    className="w-full py-2 px-3 bg-blue-50 text-blue-700 text-xs font-medium rounded-lg hover:bg-blue-100 transition-colors border border-blue-100"
                                >
                                    Isi Database (Seed Data)
                                </button>
                                <p className="text-[10px] text-slate-400 mt-2">
                                    Gunakan tombol ini hanya untuk inisialisasi awal. Pastikan file .env.local sudah dikonfigurasi.
                                </p>
                            </div>

                            <div className="pt-4 border-t border-slate-100">
                                <label className="flex items-center justify-between cursor-pointer group">
                                    <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900">Maintenance Mode</span>
                                    <div className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            name="maintenanceMode"
                                            checked={settings.maintenanceMode}
                                            onChange={handleInputChange}
                                            className="sr-only peer"
                                        />
                                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                                    </div>
                                </label>
                                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                                    Jika aktif, halaman publik akan menampilkan pesan perawatan sementara.
                                </p>
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 font-semibold shadow-lg shadow-slate-900/20 flex justify-center items-center transition-all"
                    >
                        <Save className="w-4 h-4 mr-2" />
                        {loading ? "Menyimpan..." : "Simpan Perubahan"}
                    </button>
                </div>

            </form>
        </div>
    );
}
