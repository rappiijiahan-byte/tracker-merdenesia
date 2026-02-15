"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell, Legend } from "recharts";

const data = [
    { name: "Dana Desa", value: 450000000, color: "#10b981" }, // Emerald-500
    { name: "PADes", value: 120000000, color: "#3b82f6" },      // Blue-500
    { name: "BKK", value: 300000000, color: "#f59e0b" },        // Amber-500
    { name: "ADD", value: 250000000, color: "#6366f1" },        // Indigo-500
    { name: "Swadaya", value: 80000000, color: "#ec4899" },     // Pink-500
];

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(value);
};

export function BudgetChart() {
    return (
        <div className="w-full h-[400px] p-6 rounded-xl border bg-card shadow-sm">
            <div className="mb-6">
                <h3 className="text-lg font-semibold">Alokasi Anggaran 2024</h3>
                <p className="text-sm text-muted-foreground">Distribusi dana pembangunan berdasarkan sumber.</p>
            </div>
            <ResponsiveContainer width="100%" height="80%">
                <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" />
                    <XAxis type="number" hide />
                    <YAxis
                        dataKey="name"
                        type="category"
                        width={100}
                        tick={{ fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                    />
                    <Tooltip
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        formatter={(value: any) => formatCurrency(value)}
                        contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0" }}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={32}>
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
