import { LucideIcon } from "lucide-react";
import { clsx } from "clsx";

interface StatCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    description?: string;
    trend?: "up" | "down" | "neutral";
    color?: "emerald" | "blue" | "amber" | "slate";
}

export function StatCard({ title, value, icon: Icon, description, color = "slate" }: StatCardProps) {
    const colorStyles = {
        emerald: "bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900",
        blue: "bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900",
        amber: "bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900",
        slate: "bg-slate-50 text-slate-600 border-slate-100 dark:bg-slate-900/30 dark:text-slate-400 dark:border-slate-800",
    };

    return (
        <div className="p-5 rounded-xl border bg-card text-card-foreground shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
                <div className={clsx("p-2 rounded-lg", colorStyles[color])}>
                    <Icon className="w-5 h-5" />
                </div>
            </div>
            <div className="flex flex-col">
                <span className="text-2xl font-bold tracking-tight">{value}</span>
                {description && (
                    <span className="text-xs text-muted-foreground mt-1">{description}</span>
                )}
            </div>
        </div>
    );
}
