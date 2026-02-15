"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default marker icons - will be called once on client
const fixLeafletIcon = () => {
    const DefaultIcon = L.icon({
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
        iconSize: [25, 41],
        iconAnchor: [12, 41],
    });
    L.Marker.prototype.options.icon = DefaultIcon;
};

const MERDEN_CENTER: [number, number] = [-7.4682, 109.5298];

interface MapPickerProps {
    lat?: string;
    lng?: string;
    onChange: (lat: string, lng: string) => void;
}

function LocationMarker({ lat, lng, onChange }: MapPickerProps) {
    const map = useMap();
    const hasValidLocal = lat && lng && !isNaN(parseFloat(lat)) && !isNaN(parseFloat(lng));

    // Use local state for the marker during dragging/clicking to be responsive
    const [position, setPosition] = useState<[number, number] | null>(
        hasValidLocal ? [parseFloat(lat!), parseFloat(lng!)] : null
    );

    useEffect(() => {
        const hasValid = lat && lng && !isNaN(parseFloat(lat)) && !isNaN(parseFloat(lng));
        if (hasValid) {
            const newPos: [number, number] = [parseFloat(lat!), parseFloat(lng!)];
            setPosition(newPos);
            map.setView(newPos, map.getZoom());
        }
    }, [lat, lng, map]);

    useMapEvents({
        click(e) {
            const newLat = e.latlng.lat.toString();
            const newLng = e.latlng.lng.toString();
            onChange(newLat, newLng);
            setPosition([e.latlng.lat, e.latlng.lng]);
        },
    });

    return position === null ? null : (
        <Marker position={position} />
    );
}

export default function MapPicker({ lat, lng, onChange }: MapPickerProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        fixLeafletIcon();
        setMounted(true);
    }, []);

    const hasValidCoords = lat && lng && !isNaN(parseFloat(lat)) && !isNaN(parseFloat(lng));
    const center: [number, number] = hasValidCoords
        ? [parseFloat(lat!), parseFloat(lng!)]
        : MERDEN_CENTER;

    if (!mounted) return <div className="w-full h-[250px] bg-slate-50 animate-pulse rounded-xl border-2 border-dashed flex items-center justify-center text-slate-400 text-sm">Memuat Peta...</div>;

    return (
        <div className="w-full h-[250px] rounded-xl overflow-hidden border-2 border-slate-100 shadow-inner relative z-0">
            <MapContainer
                key="map-picker-container"
                center={center}
                zoom={15}
                className="w-full h-full"
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationMarker lat={lat} lng={lng} onChange={onChange} />
            </MapContainer>
            <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded text-[10px] font-bold text-slate-600 z-[1000] border border-slate-200">
                Klik pada peta untuk set lokasi
            </div>
        </div>
    );
}
