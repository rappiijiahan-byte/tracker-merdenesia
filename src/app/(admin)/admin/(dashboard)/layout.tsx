import { AdminSidebar } from "@/components/layout/AdminSidebar";

export default function AdminDashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-muted/20">
            <AdminSidebar />
            <div className="pl-64">
                {/* Mobile Header Placeholder */}
                <header className="md:hidden h-16 bg-white border-b flex items-center px-4">
                    <div className="font-bold">Admin Merden</div>
                </header>

                <main className="min-h-screen">
                    {children}
                </main>
            </div>
        </div>
    );
}
