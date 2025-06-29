"use client";

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin } from 'lucide-react';

// Fix for default markers in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapComponentProps {
  coordinates: [number, number]; // [lat, lng]
  address: string;
  title?: string;
}

export function MapComponent({ coordinates, address, title = "موقعیت ما" }: MapComponentProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Create map instance
    const map = L.map(mapRef.current).setView(coordinates, 15);
    mapInstanceRef.current = map;

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    // Add custom marker
    const customIcon = L.divIcon({
      className: 'custom-marker',
      html: `
        <div style="
          background: #D40F0F;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 18px;
        ">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
          </svg>
        </div>
      `,
      iconSize: [40, 40],
      iconAnchor: [20, 40],
      popupAnchor: [0, -40],
    });

    // Add marker to map
    const marker = L.marker(coordinates, { icon: customIcon }).addTo(map);

    // Add popup with address
    marker.bindPopup(`
      <div style="text-align: center; min-width: 200px;">
        <h3 style="margin: 0 0 8px 0; color: #D40F0F; font-weight: bold;">${title}</h3>
        <p style="margin: 0; color: #666; font-size: 14px;">${address}</p>
      </div>
    `);

    // Cleanup function
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [coordinates, address, title]);

  return (
    <div className="relative w-full h-full">
      <div 
        ref={mapRef} 
        className="w-full h-full rounded-lg overflow-hidden"
        style={{ minHeight: '300px' }}
      />
      
      {/* Loading overlay */}
      <div className="absolute inset-0 bg-background/80 flex items-center justify-center rounded-lg">
        <div className="text-center">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-3 mx-auto">
            <MapPin className="w-6 h-6 text-primary animate-pulse" />
          </div>
          <p className="text-sm text-muted-foreground">در حال بارگذاری نقشه...</p>
        </div>
      </div>
    </div>
  );
}

// Static map component for cases where dynamic map doesn't work
export function StaticMapComponent({ coordinates, address, title = "موقعیت ما" }: MapComponentProps) {
  const [lat, lng] = coordinates;
  const mapUrl = `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=15&size=600x400&markers=color:red%7C${lat},${lng}&key=YOUR_API_KEY`;
  
  return (
    <div className="w-full h-full bg-muted rounded-lg overflow-hidden relative">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center p-6">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 mx-auto">
            <MapPin className="w-8 h-8 text-primary" />
          </div>
          <h3 className="font-bold text-foreground mb-2">{title}</h3>
          <p className="text-muted-foreground text-sm mb-4">{address}</p>
          <div className="space-y-2 text-xs text-muted-foreground">
            <p>عرض جغرافیایی: {lat.toFixed(6)}</p>
            <p>طول جغرافیایی: {lng.toFixed(6)}</p>
          </div>
          <a 
            href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}&zoom=15`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm hover:bg-primary/90 transition-colors"
          >
            مشاهده در نقشه
          </a>
        </div>
      </div>
    </div>
  );
} 