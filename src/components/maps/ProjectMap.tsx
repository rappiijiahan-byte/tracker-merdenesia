"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default marker icons in Leaflet with Next.js
const DefaultIcon = L.icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

// Merden Village Coordinates (approximate center)
const MERDEN_CENTER: [number, number] = [-7.4682, 109.5298];

interface ProjectLocation {
    id: string;
    title: string;
    lat: number;
    long: number;
    status: string;
}

interface ProjectMapProps {
    projects?: ProjectLocation[];
}

// Sub-component to handle map resizing and fit bounds
function MapHelper({ projects }: ProjectMapProps) {
    const map = useMap();

    useEffect(() => {
        // Invalidate size to fix rendering issues in tabs/modals
        map.invalidateSize();

        const validProjects = projects?.filter(p => p.lat && p.long) || [];

        if (validProjects.length > 0) {
            const bounds = L.latLngBounds(validProjects.map(p => [p.lat, p.long]));
            map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
        }
    }, [map, projects]);

    return null;
}

export default function ProjectMap({ projects = [] }: ProjectMapProps) {
    return (
        <div className="w-full h-full rounded-lg overflow-hidden relative z-0">
            <MapContainer
                center={MERDEN_CENTER}
                zoom={14}
                scrollWheelZoom={false}
                className="w-full h-full"
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {projects.filter(p => p.lat && p.long).map((project) => (
                    <Marker
                        key={project.id}
                        position={[project.lat, project.long]}
                    >
                        <Popup>
                            <div className="p-1">
                                <h4 className="font-bold text-slate-900 leading-tight mb-1">{project.title}</h4>
                                <div className="flex items-center gap-2">
                                    <span className={`w-2 h-2 rounded-full ${project.status === 'Completed' ? 'bg-emerald-500' :
                                        project.status === 'In Progress' ? 'bg-amber-500' : 'bg-slate-400'
                                        }`}></span>
                                    <span className="text-xs font-medium text-slate-600">{project.status}</span>
                                </div>
                            </div>
                        </Popup>
                    </Marker>
                ))}

                <MapHelper projects={projects} />
            </MapContainer>
        </div>
    );
}
