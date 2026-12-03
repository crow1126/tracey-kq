'use client';

import React, { useState } from 'react';
import {
  X,
  MapPin,
  Navigation,
  ExternalLink,
  Loader2,
  Check,
  AlertCircle,
} from 'lucide-react';

export interface AddressInput {
  label: string;
  address: string;
  city: string;
  digitalAddress?: string;
  latitude?: number;
  longitude?: number;
  googleMapsUrl?: string;
  appleMapsUrl?: string;
  isDefault: boolean;
}

interface AddAddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (address: AddressInput) => void;
}

/**
 * Extracts latitude and longitude from Google Maps URLs, Apple Maps URLs, or raw "lat, lng" text.
 */
function parseCoordinatesFromInput(raw: string): { lat: number; lng: number } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Match @lat,lng (Google Maps path)
  const atMatch = trimmed.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (atMatch) {
    return { lat: parseFloat(atMatch[1]), lng: parseFloat(atMatch[2]) };
  }

  // Match q=lat,lng or ll=lat,lng or center=lat,lng
  const queryMatch = trimmed.match(/(?:q|ll|center)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i);
  if (queryMatch) {
    return { lat: parseFloat(queryMatch[1]), lng: parseFloat(queryMatch[2]) };
  }

  // Match raw "5.6037, -0.1870"
  const rawMatch = trimmed.match(/^(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)$/);
  if (rawMatch) {
    return { lat: parseFloat(rawMatch[1]), lng: parseFloat(rawMatch[2]) };
  }

  return null;
}

export default function AddAddressModal({ isOpen, onClose, onSave }: AddAddressModalProps) {
  const [label, setLabel] = useState('Home');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Accra');
  const [digitalAddress, setDigitalAddress] = useState('');
  const [mapInput, setMapInput] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isDefault, setIsDefault] = useState(true);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  if (!isOpen) return null;

  const buildGoogleMapsUrl = () => {
    if (coords) {
      return `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;
    }
    const q = encodeURIComponent([address, city, 'Ghana'].filter(Boolean).join(', '));
    return `https://www.google.com/maps/search/?api=1&query=${q}`;
  };

  const buildAppleMapsUrl = () => {
    if (coords) {
      return `https://maps.apple.com/?ll=${coords.lat},${coords.lng}&q=${encodeURIComponent(address || label)}`;
    }
    const q = encodeURIComponent([address, city, 'Ghana'].filter(Boolean).join(', '));
    return `https://maps.apple.com/?q=${q}`;
  };

  const handleUseCurrentLocation = () => {
    setGeoError(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoError('GPS location is not supported by your browser.');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setCoords({ lat, lng });
        setMapInput(`${lat}, ${lng}`);

        // Best-effort reverse geocode via OpenStreetMap Nominatim
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
          );
          if (res.ok) {
            const data = await res.json();
            if (data?.display_name && !address.trim()) {
              const parts = String(data.display_name).split(',').slice(0, 3).join(',').trim();
              setAddress(parts);
            }
            const detectedCity =
              data?.address?.city ||
              data?.address?.town ||
              data?.address?.suburb ||
              data?.address?.state;
            if (detectedCity) {
              setCity(String(detectedCity));
            }
          }
        } catch {
          // Reverse geocode optional — coordinates are still captured accurately
        } finally {
          setLocating(false);
        }
      },
      (err) => {
        setLocating(false);
        setGeoError(
          err.code === 1
            ? 'Location permission denied. You can still browse Google Maps or Apple Maps below and paste your link or coordinates.'
            : 'Unable to detect GPS right now. Try browsing Google Maps or Apple Maps below.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleMapInputChange = (val: string) => {
    setMapInput(val);
    setGeoError(null);
    const parsed = parseCoordinatesFromInput(val);
    if (parsed) {
      setCoords(parsed);
    } else if (!val.trim()) {
      setCoords(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!address.trim() || !city.trim()) {
      setGeoError('Please enter your street address / landmark and city.');
      return;
    }

    onSave({
      label: label.trim() || 'Home',
      address: address.trim(),
      city: city.trim(),
      digitalAddress: digitalAddress.trim() || undefined,
      latitude: coords?.lat,
      longitude: coords?.lng,
      googleMapsUrl: buildGoogleMapsUrl(),
      appleMapsUrl: buildAppleMapsUrl(),
      isDefault,
    });

    // Reset form
    setAddress('');
    setDigitalAddress('');
    setMapInput('');
    setCoords(null);
    setGeoError(null);
    onClose();
  };

  const mapQuery = coords
    ? `${coords.lat},${coords.lng}`
    : encodeURIComponent([address, city, 'Ghana'].filter(Boolean).join(', '));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-[28px] max-w-xl w-full p-6 sm:p-8 text-[#111113] relative border border-[#E6E6EA] shadow-2xl my-8 space-y-5">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-[#EDEDF0] hover:bg-[#E6E6EA] cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4 text-[#111113]" />
        </button>

        <div className="border-b border-[#E6E6EA] pb-3">
          <span className="text-[10px] font-bold tracking-widest uppercase text-[#1E3A2E]">
            PRECISION DELIVERY LOCATION
          </span>
          <h3 className="text-xl font-bold text-[#111113]">Add New Delivery Address</h3>
          <p className="text-xs text-[#8A8A8F] mt-0.5">
            Pin your exact location via GPS, Google Maps, or Apple Maps so our courier finds you effortlessly.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 max-h-[72vh] overflow-y-auto pr-1">
          {/* Quick Label Pills */}
          <div>
            <label className="text-xs font-semibold text-[#8A8A8F] block mb-1.5">
              Address Label
            </label>
            <div className="flex flex-wrap gap-2">
              {['Home', 'Office', 'Studio / Event', 'Family'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setLabel(preset)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                    label === preset
                      ? 'bg-[#1E3A2E] text-white border-[#1E3A2E]'
                      : 'bg-[#F5F5F7] text-[#3A3A3F] border-[#E6E6EA] hover:bg-[#EDEDF0]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Street & City */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-[#8A8A8F] block mb-1">
                Street Address &amp; Landmark *
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. House 14, Senchi St, Airport Residential"
                className="w-full h-11 px-3.5 rounded-xl bg-[#F5F5F7] border border-[#E6E6EA] text-xs font-medium outline-none focus:border-[#1E3A2E]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#8A8A8F] block mb-1">
                City *
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Accra"
                className="w-full h-11 px-3.5 rounded-xl bg-[#F5F5F7] border border-[#E6E6EA] text-xs font-medium outline-none focus:border-[#1E3A2E]"
              />
            </div>
          </div>

          {/* Digital Address (GhanaPost GPS) */}
          <div>
            <label className="text-xs font-semibold text-[#8A8A8F] block mb-1">
              GhanaPost GPS / Digital Address (Optional)
            </label>
            <input
              type="text"
              value={digitalAddress}
              onChange={(e) => setDigitalAddress(e.target.value)}
              placeholder="e.g. GA-183-9402"
              className="w-full h-11 px-3.5 rounded-xl bg-[#F5F5F7] border border-[#E6E6EA] text-xs font-mono outline-none focus:border-[#1E3A2E]"
            />
          </div>

          {/* Map Pinpointing Section */}
          <div className="bg-[#FAF8F5] border border-[#C7CBB8]/60 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#1E3A2E] flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                <span>Pinpoint with Google Maps or Apple Maps</span>
              </span>
              {coords && (
                <span className="text-[10px] font-bold bg-[#E8F5EE] text-[#1F8A4C] px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  GPS Locked
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={locating}
                className="h-10 px-3 rounded-xl bg-[#1E3A2E] text-[#C7CBB8] hover:bg-[#0F1F17] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-60"
              >
                {locating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Navigation className="w-3.5 h-3.5" />
                )}
                <span>{locating ? 'Locating...' : 'Use Current GPS'}</span>
              </button>

              <a
                href={buildGoogleMapsUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-3 rounded-xl bg-white border border-[#E6E6EA] hover:bg-[#F5F5F7] text-[#111113] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#4285F4]" />
                <span>Browse Google Maps</span>
              </a>

              <a
                href={buildAppleMapsUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-3 rounded-xl bg-white border border-[#E6E6EA] hover:bg-[#F5F5F7] text-[#111113] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#111113]" />
                <span>Browse Apple Maps</span>
              </a>
            </div>

            <div>
              <label className="text-[11px] font-medium text-[#6B7F67] block mb-1">
                Paste Google Maps / Apple Maps link or coordinates (e.g. 5.6037, -0.1870)
              </label>
              <input
                type="text"
                value={mapInput}
                onChange={(e) => handleMapInputChange(e.target.value)}
                placeholder="Paste map link or lat, lng coordinates..."
                className="w-full h-10 px-3 rounded-xl bg-white border border-[#E6E6EA] text-xs outline-none focus:border-[#1E3A2E]"
              />
            </div>

            {coords && (
              <div className="rounded-xl overflow-hidden border border-[#E6E6EA] bg-white">
                <iframe
                  title="Delivery Location Preview"
                  src={`https://maps.google.com/maps?q=${mapQuery}&z=15&output=embed`}
                  className="w-full h-36 border-0"
                  loading="lazy"
                />
                <div className="px-3 py-1.5 bg-[#F5F5F7] text-[10px] font-mono text-[#3A3A3F] flex items-center justify-between">
                  <span>Coordinates: {coords.lat}, {coords.lng}</span>
                  <span>Ready for courier</span>
                </div>
              </div>
            )}

            {geoError && (
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{geoError}</span>
              </div>
            )}
          </div>

          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="rounded text-[#1E3A2E]"
            />
            <span>Set as my default delivery address</span>
          </label>

          <div className="flex gap-3 pt-3 border-t border-[#E6E6EA]">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-11 rounded-full border border-[#E6E6EA] text-xs font-semibold hover:bg-[#F5F5F7] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 h-11 rounded-full bg-[#1E3A2E] text-white text-xs font-semibold hover:bg-[#0F1F17] cursor-pointer shadow-md"
            >
              Save Address
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
