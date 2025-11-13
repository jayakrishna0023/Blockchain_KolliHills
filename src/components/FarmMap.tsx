import { useEffect } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default marker icon issue with webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface FarmMapProps {
  latitude: number;
  longitude: number;
  farmName?: string;
  elevation?: number;
  zoom?: number;
}

export default function FarmMap({ latitude, longitude, farmName, elevation, zoom = 13 }: FarmMapProps) {
  useEffect(() => {
    // Create map
    const map = L.map('farm-map').setView([latitude, longitude], zoom);

    // Add OpenStreetMap tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    // Add satellite imagery layer (optional toggle)
    const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri',
      maxZoom: 19,
    });

    // Add marker for farm location
    const marker = L.marker([latitude, longitude]).addTo(map);
    
    // Popup content
    const popupContent = `
      <div class="font-semibold text-emerald-900">
        <div class="text-base mb-1">${farmName || 'Farm Location'}</div>
        <div class="text-xs text-emerald-900/70">
          <div>📍 ${latitude.toFixed(6)}, ${longitude.toFixed(6)}</div>
          ${elevation ? `<div>⛰️ Elevation: ${elevation}m</div>` : ''}
        </div>
      </div>
    `;
    marker.bindPopup(popupContent).openPopup();

    // Add circle to show approximate farm area
    L.circle([latitude, longitude], {
      color: '#10b981',
      fillColor: '#10b981',
      fillOpacity: 0.15,
      radius: 500 // 500 meter radius
    }).addTo(map);

    // Add layer control
    const baseMaps = {
      'Street Map': L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }),
      'Satellite': satellite
    };
    L.control.layers(baseMaps).addTo(map);

    // Cleanup on unmount
    return () => {
      map.remove();
    };
  }, [latitude, longitude, farmName, elevation, zoom]);

  return (
    <div className="relative w-full h-full isolate">
      <div id="farm-map" className="w-full h-full rounded-xl border-2 border-emerald-200 relative z-0"></div>
      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg text-xs font-semibold text-emerald-900 border border-emerald-200 shadow-sm z-10 pointer-events-none">
        🌍 Live Map View
      </div>
    </div>
  );
}
