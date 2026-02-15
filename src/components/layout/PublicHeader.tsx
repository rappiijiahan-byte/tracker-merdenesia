import Link from "next/link";
import { Menu } from "lucide-react";

export function PublicHeader() {
    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <Link href="/" className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center">
                        <span className="text-white font-bold text-lg">M</span>
                    </div>
                    <div className="flex flex-col">
                        <span className="font-bold text-lg leading-tight">Tracker Merdenesia</span>
                        <span className="text-xs text-muted-foreground">Desa Merden</span>
                    </div>
                </Link>

                <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
                    <Link href="/" className="hover:text-primary transition-colors">Dashboard</Link>
                    <Link href="/projects" className="hover:text-primary transition-colors">Daftar Proyek</Link>
                    <Link href="/transparency" className="hover:text-primary transition-colors">Transparansi</Link>
                    <Link href="/admin/login" className="px-4 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
                        Login Admin
                    </Link>
                </nav>

                <button className="md:hidden p-2 hover:bg-muted rounded-md">
                    <Menu className="w-6 h-6" />
                </button>
            </div>
        </header>
    );
}
