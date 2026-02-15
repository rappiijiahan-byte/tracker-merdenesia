export function PublicFooter() {
    return (
        <footer className="border-t bg-muted/40">
            <div className="container mx-auto px-4 py-8">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="text-center md:text-left">
                        <p className="font-semibold">Pemerintah Desa Merden</p>
                        <p className="text-sm text-muted-foreground">Kecamatan Purwanegara, Kabupaten Banjarnegara</p>
                    </div>
                    <div className="text-sm text-muted-foreground text-center md:text-right">
                        <p>&copy; {new Date().getFullYear()} Merdenesia. All rights reserved.</p>
                        <p>Develop by Wahyu Hidayatulloh</p>
                    </div>
                </div>
            </div>
        </footer>
    );
}
