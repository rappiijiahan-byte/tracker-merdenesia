export function terbilang(angka: number): string {
    if (angka < 0) return "";
    const words = ["", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh", "Delapan", "Sembilan", "Sepuluh", "Sebelas"];
    let result = "";

    if (angka < 12) {
        result = words[angka];
    } else if (angka < 20) {
        result = terbilang(angka - 10) + " Belas";
    } else if (angka < 100) {
        result = terbilang(Math.floor(angka / 10)) + " Puluh " + terbilang(angka % 10);
    } else if (angka < 200) {
        result = "Seratus " + terbilang(angka - 100);
    } else if (angka < 1000) {
        result = terbilang(Math.floor(angka / 100)) + " Ratus " + terbilang(angka % 100);
    } else if (angka < 2000) {
        result = "Seribu " + terbilang(angka - 1000);
    } else if (angka < 1000000) {
        result = terbilang(Math.floor(angka / 1000)) + " Ribu " + terbilang(angka % 1000);
    } else if (angka < 1000000000) {
        result = terbilang(Math.floor(angka / 1000000)) + " Juta " + terbilang(angka % 1000000);
    } else if (angka < 1000000000000) {
        result = terbilang(Math.floor(angka / 1000000000)) + " Milyar " + terbilang(angka % 1000000000);
    } else if (angka < 1000000000000000) {
        result = terbilang(Math.floor(angka / 1000000000000)) + " Trilyun " + terbilang(angka % 1000000000000);
    }

    return result.trim();
}

export function formatRupiah(angka: number): string {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(angka);
}
