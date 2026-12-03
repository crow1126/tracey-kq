'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  MapPin,
  Navigation,
  ExternalLink,
  Loader2,
  Check,
  AlertCircle,
  ClipboardPaste,
  Sparkles,
  Search,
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

interface ParsedMapInfo {
  lat?: number;
  lng?: number;
  placeName?: string;
}

interface SearchSuggestion {
  display_name: string;
  lat: string;
  lon: string;
  address?: {
    city?: string;
    town?: string;
    suburb?: string;
    state?: string;
    road?: string;
  };
}

/**
 * Extracts coordinates and optional place name from Google Maps URLs, Apple Maps URLs, or raw "lat, lng" text.
 */
function parseMapLinkOrCoords(raw: string): ParsedMapInfo | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let lat: number | undefined;
  let lng: number | undefined;
  let placeName: string | undefined;

  // Extract place name from Google Maps /place/Name+Here/@...
  const placeMatch = trimmed.match(/\/place\/([^/@?]+)/i);
  if (placeMatch?.[1]) {
    placeName = decodeURIComponent(placeMatch[1].replace(/\+/g, ' ')).trim();
  }

  // Match @lat,lng (Google Maps path)
  const atMatch = trimmed.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (atMatch) {
    lat = parseFloat(atMatch[1]);
    lng = parseFloat(atMatch[2]);
  }

  // Match !3dLAT!4dLNG (Google Maps embed/data param)
  if (lat === undefined || lng === undefined) {
    const dataMatch = trimmed.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
    if (dataMatch) {
      lat = parseFloat(dataMatch[1]);
      lng = parseFloat(dataMatch[2]);
    }
  }

  // Match q=lat,lng or ll=lat,lng or center=lat,lng
  if (lat === undefined || lng === undefined) {
    const queryMatch = trimmed.match(/(?:q|ll|center)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i);
    if (queryMatch) {
      lat = parseFloat(queryMatch[1]);
      lng = parseFloat(queryMatch[2]);
    }
  }

  // Match raw "5.6037, -0.1870"
  if (lat === undefined || lng === undefined) {
    const rawMatch = trimmed.match(/^(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)$/);
    if (rawMatch) {
      lat = parseFloat(rawMatch[1]);
      lng = parseFloat(rawMatch[2]);
    }
  }

  // Extract ?q=Text+Address if not coordinates
  if (!placeName && (lat === undefined || lng === undefined)) {
    const qTextMatch = trimmed.match(/[?&]q=([^&]+)/i);
    if (qTextMatch?.[1]) {
      const decoded = decodeURIComponent(qTextMatch[1].replace(/\+/g, ' ')).trim();
      if (decoded && !/^-?\d+\.\d+\s*,\s*-?\d+\.\d+$/.test(decoded)) {
        placeName = decoded;
      }
    }
  }

  if (lat === undefined && !placeName) return null;
  return { lat, lng, placeName };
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
  const [parsingAddress, setParsingAddress] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  // Cool return-from-Maps prompt state
  const [browsedMapProvider, setBrowsedMapProvider] = useState<'Google Maps' | 'Apple Maps' | null>(null);
  const [showReturnPrompt, setShowReturnPrompt] = useState(false);
  const [autoParsedBanner, setAutoParsedBanner] = useState<string | null>(null);

  // Quick in-modal location search
  const [placeQuery, setPlaceQuery] = useState('');
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const [placeResults, setPlaceResults] = useState<SearchSuggestion[]>([]);

  const reverseGeocodeAndFill = useCallback(
    async (lat: number, lng: number, fallbackPlaceName?: string) => {
      setParsingAddress(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
        );
        if (res.ok) {
          const data = await res.json();
          const detectedStreet = data?.display_name
            ? String(data.display_name).split(',').slice(0, 3).join(',').trim()
            : fallbackPlaceName || '';
          const detectedCity =
            data?.address?.city ||
            data?.address?.town ||
            data?.address?.suburb ||
            data?.address?.state ||
            'Accra';

          if (detectedStreet) setAddress(detectedStreet);
          if (detectedCity) setCity(String(detectedCity));
          setAutoParsedBanner(
            `Location parsed: ${detectedStreet || `${lat}, ${lng}`} (${detectedCity})`
          );
          return;
        }
      } catch {
        // Fallback to placeName if offline
      } finally {
        setParsingAddress(false);
      }

      if (fallbackPlaceName) {
        setAddress(fallbackPlaceName);
        setAutoParsedBanner(`Location parsed: ${fallbackPlaceName}`);
      } else {
        setAutoParsedBanner(`Coordinates locked: ${lat}, ${lng}`);
      }
    },
    []
  );

  const applyMapLinkOrCoords = useCallback(
    async (raw: string) => {
      setMapInput(raw);
      setGeoError(null);
      setAutoParsedBanner(null);

      const parsed = parseMapLinkOrCoords(raw);
      if (!parsed) {
        if (!raw.trim()) setCoords(null);
        return false;
      }

      if (parsed.lat !== undefined && parsed.lng !== undefined) {
        const nextCoords = {
          lat: Number(parsed.lat.toFixed(6)),
          lng: Number(parsed.lng.toFixed(6)),
        };
        setCoords(nextCoords);
        setShowReturnPrompt(false);
        await reverseGeocodeAndFill(nextCoords.lat, nextCoords.lng, parsed.placeName);
        return true;
      }

      if (parsed.placeName) {
        setAddress(parsed.placeName);
        setShowReturnPrompt(false);
        setAutoParsedBanner(`Place name extracted: ${parsed.placeName}`);
        return true;
      }

      return false;
    },
    [reverseGeocodeAndFill]
  );

  // Detect when user returns to our tab after browsing Google Maps or Apple Maps
  useEffect(() => {
    if (!isOpen || !browsedMapProvider) return;

    const handleReturnFocus = () => {
      setShowReturnPrompt(true);
    };

    window.addEventListener('focus', handleReturnFocus);
    return () => window.removeEventListener('focus', handleReturnFocus);
  }, [isOpen, browsedMapProvider]);

  const handlePasteFromClipboard = async () => {
    setGeoError(null);
    try {
      if (!navigator.clipboard?.readText) {
        setGeoError('Clipboard access not supported — please paste your link in the box below.');
        return;
      }
      const clipText = (await navigator.clipboard.readText()).trim();
      if (!clipText) {
        setGeoError('Your clipboard is empty. Copy the Share link or coordinates from Maps first.');
        return;
      }
      const ok = await applyMapLinkOrCoords(clipText);
      if (!ok) {
        setGeoError(
          'Copied text did not contain coordinates. In Google/Apple Maps, drop a pin or copy the full URL from the address bar.'
        );
      }
    } catch {
      setGeoError('Browser blocked clipboard read — paste your copied link directly into the box below.');
    }
  };

  const handleSearchPlace = async () => {
    const q = placeQuery.trim();
    if (!q) return;
    setSearchingPlaces(true);
    setGeoError(null);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=4&q=${encodeURIComponent(
          `${q}, Ghana`
        )}`
      );
      if (res.ok) {
        const results: SearchSuggestion[] = await res.json();
        setPlaceResults(results);
        if (results.length === 0) {
          setGeoError('No matching Ghana locations found. Try browsing Google Maps or Apple Maps.');
        }
      }
    } catch {
      setGeoError('Could not search places right now. Try GPS or Maps links.');
    } finally {
      setSearchingPlaces(false);
    }
  };

  const handleSelectSuggestion = (item: SearchSuggestion) => {
    const lat = Number(parseFloat(item.lat).toFixed(6));
    const lng = Number(parseFloat(item.lon).toFixed(6));
    const shortStreet = item.display_name.split(',').slice(0, 3).join(',').trim();
    const detectedCity =
      item.address?.city ||
      item.address?.town ||
      item.address?.suburb ||
      item.address?.state ||
      'Accra';

    setCoords({ lat, lng });
    setMapInput(`${lat}, ${lng}`);
    setAddress(shortStreet);
    setCity(detectedCity);
    setPlaceResults([]);
    setAutoParsedBanner(`Location selected & parsed: ${shortStreet}`);
  };

  if (!isOpen) return null;

  const buildGoogleMapsUrl = () => {
    if (coords) {
      return `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;
    }
    const q = encodeURIComponent([placeQuery || address, city, 'Ghana'].filter(Boolean).join(', '));
    return `https://www.google.com/maps/search/?api=1&query=${q}`;
  };

  const buildAppleMapsUrl = () => {
    if (coords) {
      return `https://maps.apple.com/?ll=${coords.lat},${coords.lng}&q=${encodeURIComponent(address || label)}`;
    }
    const q = encodeURIComponent([placeQuery || address, city, 'Ghana'].filter(Boolean).join(', '));
    return `https://maps.apple.com/?q=${q}`;
  };

  const handleUseCurrentLocation = () => {
    setGeoError(null);
    setAutoParsedBanner(null);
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
        setLocating(false);
        await reverseGeocodeAndFill(lat, lng);
      },
      (err) => {
        setLocating(false);
        setGeoError(
          err.code === 1
            ? 'Location permission denied. You can search below or browse Google/Apple Maps.'
            : 'Unable to detect GPS right now. Try searching below or browsing Google/Apple Maps.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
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
    setPlaceQuery('');
    setPlaceResults([]);
    setCoords(null);
    setGeoError(null);
    setBrowsedMapProvider(null);
    setShowReturnPrompt(false);
    setAutoParsedBanner(null);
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
            Search your street, use GPS, or browse Google / Apple Maps to auto-fill your exact delivery pin.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 max-h-[72vh] overflow-y-auto pr-1">
          {/* Cool Return-From-Maps Auto-Parse Prompt */}
          {showReturnPrompt && (
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#1E3A2E] to-[#12261D] text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-200">
              <div className="flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-[#D4AF37] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold">
                    Back from {browsedMapProvider}?
                  </p>
                  <p className="text-[11px] text-[#C7CBB8]">
                    Tap to auto-parse your copied map link or coordinates straight into your address.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handlePasteFromClipboard}
                className="h-9 px-3.5 rounded-full bg-[#D4AF37] text-[#0F1F17] text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#E5C158] cursor-pointer whitespace-nowrap shadow-xs"
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                <span>Auto-Fill Pin</span>
              </button>
            </div>
          )}

          {/* Auto-Parsed Confirmation Banner */}
          {autoParsedBanner && (
            <div className="p-3 rounded-2xl bg-[#E8F5EE] border border-[#1F8A4C]/30 text-[#1E3A2E] text-xs font-semibold flex items-center gap-2">
              <Check className="w-4 h-4 text-[#1F8A4C] flex-shrink-0" />
              <span>{autoParsedBanner}</span>
            </div>
          )}

          {/* Quick In-Modal Place Search + Maps Browser */}
          <div className="bg-[#FAF8F5] border border-[#C7CBB8]/60 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#1E3A2E] flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                <span>Find &amp; Pin Location</span>
              </span>
              {(coords || parsingAddress) && (
                <span className="text-[10px] font-bold bg-[#E8F5EE] text-[#1F8A4C] px-2 py-0.5 rounded-full flex items-center gap-1">
                  {parsingAddress ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>Parsing Address...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3 h-3" />
                      <span>GPS Locked</span>
                    </>
                  )}
                </span>
              )}
            </div>

            {/* In-App Street / Neighborhood Search */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-[#8A8A8F] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={placeQuery}
                  onChange={(e) => setPlaceQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSearchPlace();
                    }
                  }}
                  placeholder="Search street or area (e.g. East Legon, Osu, Cantonments)..."
                  className="w-full h-10 pl-8 pr-3 rounded-xl bg-white border border-[#E6E6EA] text-xs outline-none focus:border-[#1E3A2E]"
                />
              </div>
              <button
                type="button"
                onClick={handleSearchPlace}
                disabled={searchingPlaces || !placeQuery.trim()}
                className="h-10 px-3.5 rounded-xl bg-[#111113] text-white text-xs font-semibold hover:bg-[#3A3A3F] disabled:opacity-40 cursor-pointer flex items-center gap-1.5"
              >
                {searchingPlaces ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Search'}
              </button>
            </div>

            {placeResults.length > 0 && (
              <div className="bg-white rounded-xl border border-[#E6E6EA] divide-y divide-[#E6E6EA] overflow-hidden">
                {placeResults.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectSuggestion(item)}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-[#F4F1EA] flex items-start gap-2 cursor-pointer transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#1E3A2E] flex-shrink-0 mt-0.5" />
                    <span className="text-[#111113] line-clamp-2">{item.display_name}</span>
                  </button>
                ))}
              </div>
            )}

            {/* GPS + Browse Google / Apple Maps */}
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
                onClick={() => setBrowsedMapProvider('Google Maps')}
                className="h-10 px-3 rounded-xl bg-white border border-[#E6E6EA] hover:bg-[#F5F5F7] text-[#111113] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#4285F4]" />
                <span>Browse Google Maps</span>
              </a>

              <a
                href={buildAppleMapsUrl()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setBrowsedMapProvider('Apple Maps')}
                className="h-10 px-3 rounded-xl bg-white border border-[#E6E6EA] hover:bg-[#F5F5F7] text-[#111113] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#111113]" />
                <span>Browse Apple Maps</span>
              </a>
            </div>

            {/* Paste Map Link or Coordinates */}
            <div>
              <label className="text-[11px] font-medium text-[#6B7F67] block mb-1">
                Paste Google / Apple Maps link or coordinates — auto-fills street &amp; city
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={mapInput}
                  onChange={(e) => {
                    void applyMapLinkOrCoords(e.target.value);
                  }}
                  placeholder="Paste link or 5.6037, -0.1870..."
                  className="flex-1 h-10 px-3 rounded-xl bg-white border border-[#E6E6EA] text-xs outline-none focus:border-[#1E3A2E]"
                />
                <button
                  type="button"
                  onClick={handlePasteFromClipboard}
                  title="Paste from Clipboard & Auto-Fill"
                  className="h-10 px-3 rounded-xl bg-white border border-[#E6E6EA] hover:bg-[#F5F5F7] text-xs font-semibold text-[#1E3A2E] flex items-center gap-1 cursor-pointer"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Paste</span>
                </button>
              </div>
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
