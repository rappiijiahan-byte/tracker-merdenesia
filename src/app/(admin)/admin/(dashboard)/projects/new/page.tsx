"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowLeft, Save, MapPin, Banknote, Plus, Trash2, MousePointer2 } from "lucide-react";
import { DUSUN_OPTIONS, FUNDING_SOURCES } from "@/lib/constants";
import { terbilang } from "@/lib/terbilang";
import { addProject } from "@/lib/firebase/projects";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

// Dynamically import map components to avoid SSR issues
const MapPicker = dynamic(() => import("@/components/maps/MapPicker"), {
    ssr: false,
    loading: () => <div className="w-full h-[250px] bg-slate-50 animate-pulse rounded-xl border-2 border-dashed flex items-center justify-center text-slate-400 text-sm">Memuat Peta...</div>
});

export default function AddProjectPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        title: "",
        location: "",
        description: "",
        latitude: "",
        longitude: "",
        status: "Planning",
        volume: "",
        duration: "",
        executor: "TPK Desa Merden",
        fiscalYear: new Date().getFullYear().toString(),
    });

    // Funding Sources State
    const [fundingSources, setFundingSources] = useState([
        { source: FUNDING_SOURCES[0], amount: 0 }
    ]);

    const sourceOptions = FUNDING_SOURCES;

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFundingChange = (index: number, field: "source" | "amount", value: string | number) => {
        const newSources = [...fundingSources];
        // @ts-expect-error simple loose typing for this mock
        newSources[index][field] = value;
        setFundingSources(newSources);
    };

    const addFundingSource = () => {
        setFundingSources([...fundingSources, { source: FUNDING_SOURCES[0], amount: 0 }]);
    };

    const removeFundingSource = (index: number) => {
        if (fundingSources.length > 1) {
            setFundingSources(fundingSources.filter((_, i) => i !== index));
        }
    };

    const getGeolocation = () => {
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition((position) => {
                setFormData(prev => ({
                    ...prev,
                    latitude: position.coords.latitude.toString(),
                    longitude: position.coords.longitude.toString()
                }));
            }, (error) => {
                alert("Gagal mengambil lokasi: " + error.message);
            });
        } else {
            alert("Geolocation tidak didukung browser ini.");
        }
    };

    const calculateTotalBudget = () => {
        return fundingSources.reduce((acc, curr) => acc + Number(curr.amount), 0);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const totalBudget = calculateTotalBudget();

            // Format data for Firebase
            const projectData = {
                title: formData.title,
                location: formData.location,
                volume: formData.volume,
                duration: formData.duration,
                status: formData.status as "Planning" | "In Progress" | "Completed",
                fiscalYear: formData.fiscalYear,
                executor: formData.executor,
                description: formData.description,
                funding: fundingSources.map(s => ({
                    source: s.source,
                    amount: Number(s.amount)
                })),
                totalBudget,
                progress: 0, // Initial progress is 0%
                lat: formData.latitude ? parseFloat(formData.latitude) : null,
                long: formData.longitude ? parseFloat(formData.longitude) : null,
            };

            await addProject(projectData);

            toast.success("Proyek berhasil disimpan!");
            router.push("/admin/dashboard");
        } catch (error: any) {
            console.error(error);
            toast.error("Gagal menyimpan proyek: " + (error.message || "Terjadi kesalahan"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto px-6 py-8">
            <div className="flex items-center gap-4 mb-6">
                <Link href="/admin/dashboard" className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                    <ArrowLeft className="w-5 h-5 text-slate-600" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Tambah Proyek Baru</h1>
                    <p className="text-muted-foreground text-sm">Input data awal perencanaan proyek fisik.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: General Info */}
                <div className="lg:col-span-2 space-y-6">

                    <div className="bg-white p-6 rounded-xl border shadow-sm space-y-4">
                        <h2 className="font-semibold text-lg border-b pb-2 mb-4">Informasi Umum</h2>

                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Nama Proyek</label>
                                <input
                                    type="text"
                                    name="title"
                                    className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                                    placeholder="Contoh: Pembangunan Talud RT 01"
                                    required
                                    value={formData.title}
                                    onChange={handleInputChange}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Lokasi (Dusun/RW)</label>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <select
                                        name="location"
                                        className="w-full pl-9 pr-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none appearance-none bg-white"
                                        required
                                        value={formData.location}
                                        onChange={handleInputChange}
                                    >
                                        <option value="">Pilih Dusun</option>
                                        {DUSUN_OPTIONS.map((dusun) => (
                                            <option key={dusun} value={dusun}>{dusun}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Deskripsi Singkat</label>
                                <textarea
                                    name="description"
                                    rows={3}
                                    className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                                    placeholder="Jelaskan spesifikasi teknis singkat..."
                                    value={formData.description}
                                    onChange={handleInputChange}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Volume Pekerjaan</label>
                                <input
                                    type="text"
                                    name="volume"
                                    className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                                    placeholder="Contoh: 150m x 3m x 0.15m"
                                    required
                                    value={formData.volume}
                                    onChange={handleInputChange}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Waktu Pelaksanaan</label>
                                <input
                                    type="text"
                                    name="duration"
                                    className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                                    placeholder="Contoh: 90 Hari Kalender"
                                    value={formData.duration}
                                    onChange={handleInputChange}
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Pelaksana Kegiatan</label>
                                    <input
                                        type="text"
                                        name="executor"
                                        className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                                        placeholder="Contoh: TPK Desa Merden"
                                        required
                                        value={formData.executor}
                                        onChange={handleInputChange}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Tahun Anggaran</label>
                                    <input
                                        type="number"
                                        name="fiscalYear"
                                        className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                                        placeholder="2024"
                                        required
                                        value={formData.fiscalYear}
                                        onChange={handleInputChange}
                                        min={2020}
                                        max={2030}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl border shadow-sm space-y-4">
                        <div className="flex justify-between items-center border-b pb-2 mb-4">
                            <h2 className="font-semibold text-lg">Anggaran & Pendanaan</h2>
                            <div className="text-right">
                                <span className="block text-sm font-bold text-slate-900">
                                    Total: {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(calculateTotalBudget())}
                                </span>
                                <span className="block text-xs text-slate-500 italic mt-0.5 max-w-[200px] leading-tight">
                                    {terbilang(calculateTotalBudget())} Rupiah
                                </span>
                            </div>
                        </div>

                        <div className="space-y-3">
                            {fundingSources.map((item, index) => (
                                <div key={index} className="flex gap-3 items-end">
                                    <div className="flex-1">
                                        <label className="block text-xs font-medium text-slate-500 mb-1">Sumber Dana</label>
                                        <select
                                            className="w-full px-3 py-2 rounded-lg border focus:border-emerald-500 outline-none text-sm bg-white"
                                            value={item.source}
                                            onChange={(e) => handleFundingChange(index, "source", e.target.value)}
                                        >
                                            {sourceOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                        </select>
                                    </div>
                                    <div className="flex-1">
                                        <label className="block text-xs font-medium text-slate-500 mb-1">Jumlah (Rp)</label>
                                        <input
                                            type="number"
                                            className="w-full px-3 py-2 rounded-lg border focus:border-emerald-500 outline-none text-sm"
                                            value={item.amount}
                                            onChange={(e) => handleFundingChange(index, "amount", e.target.value)}
                                            min={0}
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => removeFundingSource(index)}
                                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg mb-[1px]"
                                        title="Hapus"
                                        disabled={fundingSources.length === 1}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}

                            <button
                                type="button"
                                onClick={addFundingSource}
                                className="flex items-center text-sm font-medium text-emerald-600 hover:text-emerald-700 mt-2"
                            >
                                <Plus className="w-4 h-4 mr-1" /> Tambah Sumber Dana
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Column: Geotagging & Actions */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-xl border shadow-sm space-y-4">
                        <h2 className="font-semibold text-lg border-b pb-2 mb-4 flex items-center">
                            <MapPin className="w-5 h-5 mr-2 text-emerald-600" /> Geotagging
                        </h2>

                        <div className="space-y-4">
                            <MapPicker
                                lat={formData.latitude}
                                lng={formData.longitude}
                                onChange={(lat, lng) => setFormData(prev => ({ ...prev, latitude: lat, longitude: lng }))}
                            />

                            <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg text-blue-700 text-[11px] leading-relaxed">
                                <MousePointer2 className="w-3 h-3 mt-0.5 shrink-0" />
                                <p>Klik pada peta di atas untuk menentukan lokasi proyek secara manual, atau gunakan tombol GPS di bawah.</p>
                            </div>

                            <button
                                type="button"
                                onClick={getGeolocation}
                                className="w-full py-2 px-4 bg-emerald-50 text-emerald-700 font-medium rounded-lg hover:bg-emerald-100 transition-colors flex items-center justify-center border border-emerald-200"
                            >
                                <MapPin className="w-4 h-4 mr-2" /> Ambil Lokasi Saat Ini (GPS)
                            </button>

                            <div className="grid grid-cols-2 gap-3 pt-2">
                                <div>
                                    <label className="block text-xs font-medium text-slate-500 mb-1">Latitude</label>
                                    <input
                                        type="text"
                                        name="latitude"
                                        className="w-full px-3 py-2 bg-white rounded-lg border text-sm text-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                                        value={formData.latitude}
                                        onChange={handleInputChange}
                                        placeholder="-7.xxxxx"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-500 mb-1">Longitude</label>
                                    <input
                                        type="text"
                                        name="longitude"
                                        className="w-full px-3 py-2 bg-white rounded-lg border text-sm text-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                                        value={formData.longitude}
                                        onChange={handleInputChange}
                                        placeholder="109.xxxxx"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                        <Link href="/admin/dashboard" className="flex-1 py-3 text-center border rounded-xl hover:bg-slate-50 font-medium text-slate-700">
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-[2] py-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 font-semibold shadow-lg shadow-slate-900/20 flex justify-center items-center"
                        >
                            <Save className="w-4 h-4 mr-2" />
                            {loading ? "Menyimpan..." : "Simpan Proyek"}
                        </button>
                    </div>
                </div>
            </form >
        </div >
    );
}
