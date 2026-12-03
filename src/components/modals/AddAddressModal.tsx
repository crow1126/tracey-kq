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
    house_number?: string;
    road?: string;
    neighbourhood?: string;
    suburb?: string;
    city?: string;
    town?: string;
    state?: string;
    postcode?: string;
    country?: string;
  };
}

function parseMapLinkOrCoords(raw: string): ParsedMapInfo | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let lat: number | undefined;
  let lng: number | undefined;
  let placeName: string | undefined;

  const placeMatch = trimmed.match(/\/place\/([^/@?]+)/i);
  if (placeMatch?.[1]) {
    placeName = decodeURIComponent(placeMatch[1].replace(/\+/g, ' ')).trim();
  }

  const atMatch = trimmed.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (atMatch) {
    lat = parseFloat(atMatch[1]);
    lng = parseFloat(atMatch[2]);
  }

  if (lat === undefined || lng === undefined) {
    const dataMatch = trimmed.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
    if (dataMatch) {
      lat = parseFloat(dataMatch[1]);
      lng = parseFloat(dataMatch[2]);
    }
  }

  if (lat === undefined || lng === undefined) {
    const queryMatch = trimmed.match(/(?:q|ll|center)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i);
    if (queryMatch) {
      lat = parseFloat(queryMatch[1]);
      lng = parseFloat(queryMatch[2]);
    }
  }

  if (lat === undefined || lng === undefined) {
    const rawMatch = trimmed.match(/^(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)$/);
    if (rawMatch) {
      lat = parseFloat(rawMatch[1]);
      lng = parseFloat(rawMatch[2]);
    }
  }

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

  const [browsedMapProvider, setBrowsedMapProvider] = useState<'Google Maps' | 'Apple Maps' | null>(null);
  const [showReturnPrompt, setShowReturnPrompt] = useState(false);
  const [autoParsedBanner, setAutoParsedBanner] = useState<string | null>(null);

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
          setAutoParsedBanner(detectedStreet || `${lat}, ${lng}`);
          return;
        }
      } catch {
        // Fallback below
      } finally {
        setParsingAddress(false);
      }

      if (fallbackPlaceName) {
        setAddress(fallbackPlaceName);
        setAutoParsedBanner(fallbackPlaceName);
      } else {
        setAutoParsedBanner(`${lat}, ${lng}`);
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
        setAutoParsedBanner(parsed.placeName);
        return true;
      }

      return false;
    },
    [reverseGeocodeAndFill]
  );

  useEffect(() => {
    if (!isOpen || !browsedMapProvider) return;
    const handleReturnFocus = () => setShowReturnPrompt(true);
    window.addEventListener('focus', handleReturnFocus);
    return () => window.removeEventListener('focus', handleReturnFocus);
  }, [isOpen, browsedMapProvider]);

  const handlePasteFromClipboard = async () => {
    setGeoError(null);
    try {
      if (!navigator.clipboard?.readText) {
        setGeoError('Paste your link directly in the box below.');
        return;
      }
      const clipText = (await navigator.clipboard.readText()).trim();
      if (!clipText) {
        setGeoError('Clipboard is empty — copy a link or pin from Maps first.');
        return;
      }
      const ok = await applyMapLinkOrCoords(clipText);
      if (!ok) {
        setGeoError('No coordinates found in copied link. Copy the full Maps URL or coordinates.');
      }
    } catch {
      setGeoError('Tap the box below and paste your copied Maps link.');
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
          setGeoError('No match found. Try Google Maps or Apple Maps.');
        }
      }
    } catch {
      setGeoError('Search unavailable. Try GPS or Maps.');
    } finally {
      setSearchingPlaces(false);
    }
  };

  const handleSelectSuggestion = (item: SearchSuggestion) => {
    const lat = Number(parseFloat(item.lat).toFixed(6));
    const lng = Number(parseFloat(item.lon).toFixed(6));
    const addrObj = item.address || {};
    const streetParts = [
      addrObj.house_number && addrObj.road
        ? `${addrObj.house_number} ${addrObj.road}`
        : addrObj.road,
      addrObj.neighbourhood || addrObj.suburb,
      addrObj.state,
    ].filter(Boolean);
    const shortStreet =
      streetParts.length > 0
        ? streetParts.join(', ')
        : item.display_name.split(',').slice(0, 3).join(',').trim();
    const detectedCity =
      addrObj.city || addrObj.town || addrObj.suburb || addrObj.state || 'Accra';

    setCoords({ lat, lng });
    setMapInput(`${lat}, ${lng}`);
    setAddress(shortStreet);
    setCity(detectedCity);
    if (addrObj.postcode && !digitalAddress) {
      setDigitalAddress(addrObj.postcode);
    }
    setPlaceResults([]);
    setAutoParsedBanner(
      `${shortStreet} · ${detectedCity}${addrObj.state ? `, ${addrObj.state}` : ''}`
    );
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
      setGeoError('GPS not supported on this browser.');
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
            ? 'GPS blocked — search your street or browse Maps below.'
            : 'Could not get GPS — search your street or browse Maps below.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!address.trim() || !city.trim()) {
      setGeoError('Please enter your street address and city.');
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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs sm:p-4">
      <div className="bg-white w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] max-h-[92dvh] flex flex-col text-[#111113] shadow-2xl border border-[#E6E6EA] overflow-hidden">
        {/* Mobile Drag Pill */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <div className="w-10 h-1 rounded-full bg-[#D8D8DC]" />
        </div>

        {/* Fixed Header */}
        <div className="px-5 py-3.5 sm:px-6 sm:pt-5 sm:pb-4 border-b border-[#E6E6EA] flex items-center justify-between">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-[#111113]">Add Address</h3>
            <p className="text-[11px] text-[#8A8A8F]">Search, use GPS, or pin from Maps</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-[#F5F5F7] hover:bg-[#EDEDF0] cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4 text-[#111113]" />
          </button>
        </div>

        {/* Scrollable Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6 space-y-4">
            {/* Return-from-Maps Auto-Parse Banner */}
            {showReturnPrompt && (
              <div className="p-3 rounded-2xl bg-[#1E3A2E] text-white flex items-center justify-between gap-2.5 shadow-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="w-4 h-4 text-[#D4AF37] flex-shrink-0" />
                  <p className="text-xs font-medium truncate">
                    Back from {browsedMapProvider}?
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handlePasteFromClipboard}
                  className="h-8 px-3 rounded-full bg-[#D4AF37] text-[#0F1F17] text-[11px] font-bold flex items-center gap-1 hover:bg-[#E5C158] cursor-pointer flex-shrink-0"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  <span>Auto-Fill</span>
                </button>
              </div>
            )}

            {/* Compact Pin & Search Box */}
            <div className="bg-[#F8F7F4] border border-[#E6E6EA] rounded-2xl p-3 space-y-2.5">
              {/* Street Search */}
              <div className="flex gap-1.5">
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
                    placeholder="Search street or area (e.g. East Legon)"
                    className="w-full h-10 pl-8 pr-3 rounded-xl bg-white border border-[#E6E6EA] text-xs outline-none focus:border-[#1E3A2E]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleSearchPlace}
                  disabled={searchingPlaces || !placeQuery.trim()}
                  className="h-10 px-3.5 rounded-xl bg-[#111113] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer flex items-center justify-center"
                >
                  {searchingPlaces ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Find'}
                </button>
              </div>

              {placeResults.length > 0 && (
                <div className="bg-white rounded-xl border border-[#E6E6EA] divide-y divide-[#E6E6EA] overflow-hidden">
                  {placeResults.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectSuggestion(item)}
                      className="w-full text-left px-3 py-2 text-xs hover:bg-[#F4F1EA] flex items-start gap-2 cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#1E3A2E] flex-shrink-0 mt-0.5" />
                      <span className="text-[#111113] line-clamp-1">{item.display_name}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Single-line 3-button row: GPS | Google | Apple */}
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  disabled={locating}
                  className="h-9 px-2 rounded-xl bg-[#1E3A2E] text-white text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  {locating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Navigation className="w-3.5 h-3.5" />
                  )}
                  <span>{locating ? 'GPS...' : 'GPS'}</span>
                </button>

                <a
                  href={buildGoogleMapsUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setBrowsedMapProvider('Google Maps')}
                  className="h-9 px-2 rounded-xl bg-white border border-[#E6E6EA] text-[#111113] text-[11px] font-semibold flex items-center justify-center gap-1 whitespace-nowrap"
                >
                  <ExternalLink className="w-3 h-3 text-[#4285F4]" />
                  <span>Google</span>
                </a>

                <a
                  href={buildAppleMapsUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setBrowsedMapProvider('Apple Maps')}
                  className="h-9 px-2 rounded-xl bg-white border border-[#E6E6EA] text-[#111113] text-[11px] font-semibold flex items-center justify-center gap-1 whitespace-nowrap"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>Apple</span>
                </a>
              </div>

              {/* Paste Link / Coords */}
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={mapInput}
                  onChange={(e) => {
                    void applyMapLinkOrCoords(e.target.value);
                  }}
                  placeholder="Paste Maps link or coordinates..."
                  className="flex-1 h-9 px-3 rounded-xl bg-white border border-[#E6E6EA] text-xs outline-none focus:border-[#1E3A2E]"
                />
                <button
                  type="button"
                  onClick={handlePasteFromClipboard}
                  className="h-9 px-3 rounded-xl bg-white border border-[#E6E6EA] text-[11px] font-semibold text-[#1E3A2E] flex items-center gap-1 cursor-pointer"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  <span>Paste</span>
                </button>
              </div>

              {parsingAddress && (
                <p className="text-[11px] text-[#1E3A2E] flex items-center gap-1.5 px-1">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>Auto-filling address...</span>
                </p>
              )}

              {autoParsedBanner && !parsingAddress && (
                <p className="text-[11px] text-[#1F8A4C] font-medium flex items-center gap-1.5 px-1 truncate">
                  <Check className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">Pinned: {autoParsedBanner}</span>
                </p>
              )}

              {coords && (
                <div className="rounded-xl overflow-hidden border border-[#E6E6EA] bg-white">
                  <iframe
                    title="Map Preview"
                    src={`https://maps.google.com/maps?q=${mapQuery}&z=15&output=embed`}
                    className="w-full h-28 border-0"
                    loading="lazy"
                  />
                </div>
              )}

              {geoError && (
                <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{geoError}</span>
                </div>
              )}
            </div>

            {/* Address Fields */}
            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-[#8A8A8F] block mb-1">
                  Street / Landmark *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. House 14, Senchi St, Airport"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F5F5F7] border border-[#E6E6EA] text-xs font-medium outline-none focus:border-[#1E3A2E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-[#8A8A8F] block mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Accra"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F5F5F7] border border-[#E6E6EA] text-xs font-medium outline-none focus:border-[#1E3A2E]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#8A8A8F] block mb-1">
                    GhanaPost GPS
                  </label>
                  <input
                    type="text"
                    value={digitalAddress}
                    onChange={(e) => setDigitalAddress(e.target.value)}
                    placeholder="GA-183-9402"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F5F5F7] border border-[#E6E6EA] text-xs font-mono outline-none focus:border-[#1E3A2E]"
                  />
                </div>
              </div>

              {/* Label Pills + Default */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5">
                  {['Home', 'Work', 'Other'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setLabel(preset)}
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                        label === preset
                          ? 'bg-[#1E3A2E] text-white border-[#1E3A2E]'
                          : 'bg-[#F5F5F7] text-[#3A3A3F] border-[#E6E6EA]'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                <label className="flex items-center gap-1.5 text-[11px] font-medium cursor-pointer text-[#3A3A3F]">
                  <input
                    type="checkbox"
                    checked={isDefault}
                    onChange={(e) => setIsDefault(e.target.checked)}
                    className="rounded text-[#1E3A2E]"
                  />
                  <span>Default</span>
                </label>
              </div>
            </div>
          </div>

          {/* Sticky Footer */}
          <div className="px-5 py-3.5 sm:px-6 border-t border-[#E6E6EA] bg-white flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="hidden sm:flex flex-1 h-11 rounded-full border border-[#E6E6EA] text-xs font-semibold items-center justify-center hover:bg-[#F5F5F7] cursor-pointer"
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
