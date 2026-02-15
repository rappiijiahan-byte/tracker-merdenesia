import Link from "next/link";
import { Badge } from "lucide-react"; // Wait, I need a Badge UI component or just use Tailwind.
import { MapPin, Calendar, Banknote } from "lucide-react";
import { clsx } from "clsx";

interface ProjectCardProps {
    id: string;
    title: string;
    location: string;
    budget: number;
    progress: number;
    source: string;
    startDate: string;
    status: "Planning" | "In Progress" | "Completed";
    thumbnail?: string;
}

export function ProjectCard({ id, title, location, budget, progress, source, startDate, status, thumbnail }: ProjectCardProps) {
    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(val);
    };

    const statusColor = {
        "Planning": "bg-slate-100 text-slate-700",
        "In Progress": "bg-amber-100 text-amber-700",
        "Completed": "bg-emerald-100 text-emerald-700",
    };

    return (
        <Link href={`/projects/${id}`} className="group block rounded-xl border bg-card shadow-sm hover:shadow-md transition-all overflow-hidden">
            <div className="h-48 bg-muted relative">
                {/* Placeholder for Image */}
                <div className="absolute inset-0 flex items-center justify-center text-muted-foreground bg-slate-200">
                    {thumbnail ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={thumbnail} alt={title} className="w-full h-full object-cover" />
                    ) : (
                        <span>No Image</span>
                    )}
                </div>
                <div className={clsx("absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-medium", statusColor[status])}>
                    {status}
                </div>
            </div>

            <div className="p-5 space-y-4">
                <div>
                    <h3 className="text-lg font-bold group-hover:text-primary transition-colors line-clamp-2">{title}</h3>
                    <div className="flex items-center text-sm text-muted-foreground mt-2 space-x-4">
                        <div className="flex items-center">
                            <MapPin className="w-3.5 h-3.5 mr-1" />
                            {location}
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Progres Fisik</span>
                        <span className="font-semibold">{progress}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                            className={clsx("h-full rounded-full transition-all duration-500",
                                progress === 100 ? "bg-emerald-500" : progress < 50 ? "bg-amber-400" : "bg-blue-500"
                            )}
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                <div className="pt-4 border-t flex justify-between items-center text-sm">
                    <div className="flex items-center text-muted-foreground">
                        <Banknote className="w-4 h-4 mr-1.5" />
                        <span>{source}</span>
                    </div>
                    <div className="font-semibold text-slate-900">
                        {formatCurrency(budget)}
                    </div>
                </div>
            </div>
        </Link>
    );
}
