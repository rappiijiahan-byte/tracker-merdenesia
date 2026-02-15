import { FileText, Shield, Info } from "lucide-react";

export default function TransparencyPage() {
    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <div className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight mb-2">Transparansi & Dasar Hukum</h1>
                <p className="text-muted-foreground">
                    Landasan hukum dan komitmen Pemerintah Desa Merden dalam mewujudkan pembangunan yang akuntabel.
                </p>
            </div>

            <div className="grid gap-8">
                <section className="bg-card rounded-xl border p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                            <Shield className="w-6 h-6" />
                        </div>
                        <h2 className="text-xl font-semibold">Komitmen Pelayanan</h2>
                    </div>
                    <div className="prose prose-slate max-w-none text-muted-foreground">
                        <p>
                            Pemerintah Desa Merden berkomitmen penuh untuk menjalankan roda pemerintahan yang bersih, transparan, dan berorientasi pada pelayanan masyarakat.
                            Melalui aplikasi Tracker Merdenesia ini, kami membuka akses seluas-luasnya bagi masyarakat untuk memantau setiap rupiah anggaran desa yang digunakan untuk pembangunan.
                        </p>
                        <p className="mt-4">
                            Kami percaya bahwa partisipasi aktif masyarakat dalam pengawasan adalah kunci suksesnya pembangunan desa yang berkelanjutan dan tepat sasaran.
                        </p>
                    </div>
                </section>

                <section className="bg-card rounded-xl border p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                            <FileText className="w-6 h-6" />
                        </div>
                        <h2 className="text-xl font-semibold">Dasar Hukum</h2>
                    </div>
                    <ul className="space-y-4">
                        <li className="flex gap-3">
                            <span className="font-bold text-slate-900 min-w-[120px]">UU No. 6 Tahun 2014</span>
                            <span className="text-muted-foreground">Tentang Desa, yang mengamanatkan penyelenggaraan pemerintahan desa yang terbuka dan bertanggung jawab.</span>
                        </li>
                        <li className="flex gap-3">
                            <span className="font-bold text-slate-900 min-w-[120px]">UU No. 14 Tahun 2008</span>
                            <span className="text-muted-foreground">Tentang Keterbukaan Informasi Publik (KIP), menjamin hak warga negara untuk mengetahui rencana pembuatan kebijakan publik, program kebijakan publik, dan proses pengambilan keputusan publik.</span>
                        </li>
                        <li className="flex gap-3">
                            <span className="font-bold text-slate-900 min-w-[120px]">Permendagri No. 20 Tahun 2018</span>
                            <span className="text-muted-foreground">Tentang Pengelolaan Keuangan Desa, yang menjadi pedoman teknis pengelolaan keuangan yang transparan, akuntabel, partisipatif serta dilakukan dengan tertib dan disiplin anggaran.</span>
                        </li>
                    </ul>
                </section>

                <section className="bg-card rounded-xl border p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-amber-100 text-amber-600 rounded-lg">
                            <Info className="w-6 h-6" />
                        </div>
                        <h2 className="text-xl font-semibold">Mekanisme Pengaduan</h2>
                    </div>
                    <p className="text-muted-foreground mb-4">
                        Jika Anda menemukan ketidaksesuaian data atau indikasi penyimpangan dalam pelaksanaan proyek di lapangan, silakan laporkan melalui kanal resmi berikut:
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 border rounded-lg bg-muted/30">
                            <h4 className="font-semibold text-sm mb-1">Kantor Kepala Desa Merden</h4>
                            <p className="text-sm text-muted-foreground">Jl. Raya Merden No. 01, Banjarnegara</p>
                        </div>
                        <div className="p-4 border rounded-lg bg-muted/30">
                            <h4 className="font-semibold text-sm mb-1">Email Resmi</h4>
                            <p className="text-sm text-muted-foreground">lapor@merden.desa.id</p>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
