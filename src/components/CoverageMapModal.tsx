import {
  AdvancedMarker,
  Map,
  MapMouseEvent,
  Pin,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useCoveragePlacesSearch } from '../hooks/useCoveragePlacesSearch';
import {
  LatLngPoint,
  YOGYA_CENTER,
  isPointInCoveragePolygon,
  parseLocationInput,
} from '../utils/coverageBoundary';

export interface CheckedMapLocation {
  label: string;
  address?: string;
  point: LatLngPoint;
  covered: boolean;
}

interface CoverageMapModalProps {
  open: boolean;
  onClose: () => void;
  polygonPoints: LatLngPoint[];
  syncedLive: boolean;
  hasMapsApiKey: boolean;
  initialLocation: CheckedMapLocation | null;
  onConfirmLocation: (location: CheckedMapLocation, proceedToOrder: boolean) => void;
}

interface BoundaryPolygonOverlayProps {
  polygonPoints: LatLngPoint[];
}

function BoundaryPolygonOverlay({ polygonPoints }: BoundaryPolygonOverlayProps) {
  const map = useMap();
  const polygonRef = useRef<google.maps.Polygon | null>(null);

  useEffect(() => {
    if (!map) return;

    if (!polygonRef.current) {
      polygonRef.current = new google.maps.Polygon({
        paths: polygonPoints,
        strokeColor: '#DC2626',
        strokeOpacity: 0.9,
        strokeWeight: 2.5,
        fillColor: '#EF4444',
        fillOpacity: 0.14,
        clickable: false,
      });
      polygonRef.current.setMap(map);
    } else {
      polygonRef.current.setPaths(polygonPoints);
    }

    return () => {
      if (polygonRef.current) {
        polygonRef.current.setMap(null);
        polygonRef.current = null;
      }
    };
  }, [map, polygonPoints]);

  return null;
}

function MapCameraSync({
  targetPoint,
}: {
  targetPoint: LatLngPoint | null;
}) {
  const map = useMap();
  const lastPannedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!map || !targetPoint) return;
    const key = `${targetPoint.lat.toFixed(6)},${targetPoint.lng.toFixed(6)}`;
    if (lastPannedRef.current === key) return;
    lastPannedRef.current = key;
    map.panTo(targetPoint);
    const currentZoom = map.getZoom();
    if (typeof currentZoom === 'number' && currentZoom < 13) {
      map.setZoom(14);
    }
  }, [map, targetPoint]);

  return null;
}

export default function CoverageMapModal({
  open,
  onClose,
  polygonPoints,
  syncedLive,
  hasMapsApiKey,
  initialLocation,
  onConfirmLocation,
}: CoverageMapModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [checkedLocation, setCheckedLocation] =
    useState<CheckedMapLocation | null>(initialLocation);
  const [modalQuery, setModalQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [hintMsg, setHintMsg] = useState<string | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const {
    suggestions,
    isLoadingSuggestions,
    isResolvingPlace,
    resolveSuggestion,
    searchPlaceByText,
    resetSession,
  } = useCoveragePlacesSearch(modalQuery, open && hasMapsApiKey);

  useEffect(() => {
    if (open) {
      setCheckedLocation(initialLocation);
      setHintMsg(null);
      setModalQuery('');
      setDropdownOpen(false);
    }
  }, [open, initialLocation]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleMapClick = useCallback(
    (ev: MapMouseEvent) => {
      const latLng = ev.detail.latLng;
      if (!latLng) return;

      const point = { lat: latLng.lat, lng: latLng.lng };
      const covered = isPointInCoveragePolygon(point, polygonPoints);
      setHintMsg(null);
      setDropdownOpen(false);
      setCheckedLocation({
        label: `Titik Peta (${point.lat.toFixed(5)}, ${point.lng.toFixed(5)})`,
        address: 'Dipilih langsung pada Google Maps',
        point,
        covered,
      });
    },
    [polygonPoints]
  );

  const handlePickSuggestion = async (
    suggestion: google.maps.places.AutocompleteSuggestion
  ) => {
    setDropdownOpen(false);
    setHintMsg(null);
    const resolved = await resolveSuggestion(suggestion);
    if (!resolved) {
      setHintMsg('Lokasi tidak dapat dimuat dari Google Maps saat ini.');
      return;
    }
    const covered = isPointInCoveragePolygon(resolved.point, polygonPoints);
    setModalQuery(resolved.label);
    setCheckedLocation({
      label: resolved.label,
      address: resolved.address,
      point: resolved.point,
      covered,
    });
  };

  const handleModalSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = modalQuery.trim();
    if (!cleaned) return;
    setDropdownOpen(false);
    setHintMsg(null);

    const parsed = parseLocationInput(cleaned);
    if (parsed.kind === 'coords') {
      const covered = isPointInCoveragePolygon(parsed.point, polygonPoints);
      setCheckedLocation({
        label: parsed.label,
        point: parsed.point,
        covered,
      });
      return;
    }

    if (parsed.kind === 'short_link') {
      setHintMsg(
        'Tautan pendek maps.app.goo.gl tidak memuat koordinat langsung. Klik titik lokasi Anda langsung di peta di bawah ini.'
      );
      return;
    }

    const searchText = parsed.kind === 'place_query' ? parsed.query : parsed.query;
    if (!hasMapsApiKey) {
      setHintMsg('Klik titik lokasi Anda langsung pada peta.');
      return;
    }

    const resolved = await searchPlaceByText(searchText);
    if (!resolved) {
      setHintMsg(
        `Lokasi "${searchText}" tidak ditemukan. Coba ketik alamat lebih spesifik atau klik titik langsung di peta.`
      );
      return;
    }

    const covered = isPointInCoveragePolygon(resolved.point, polygonPoints);
    setCheckedLocation({
      label: resolved.label,
      address: resolved.address,
      point: resolved.point,
      covered,
    });
    resetSession();
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#06140A]/55 backdrop-blur-sm"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="coverage-map-modal-title"
      >
        <motion.div
          initial={
            prefersReducedMotion ? false : { opacity: 0, scale: 0.97, y: 12 }
          }
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 8 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-3xl rounded-3xl bg-white border border-[#0A2210]/12 shadow-[0_28px_70px_rgba(6,20,10,0.28)] overflow-hidden flex flex-col max-h-[92vh]"
        >
          {/* Modal Header */}
          <div className="flex items-start justify-between gap-4 px-5 sm:px-6 pt-5 pb-3 border-b border-[#0A2210]/10">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h3
                  id="coverage-map-modal-title"
                  className="text-base sm:text-lg font-bold text-[#06140A] tracking-tight"
                >
                  Peta Batas Area Pengantaran Jogja
                </h3>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FEF2F2] border border-[#DC2626]/25 text-[11px] font-medium text-[#B91C1C]">
                  <span className="w-2 h-2 rounded-full bg-[#DC2626]" />
                  <span>
                    {polygonPoints.length} Titik Batas
                    {syncedLive ? ' · Live DB' : ''}
                  </span>
                </span>
              </div>
              <p className="text-xs text-[#0A200F]/65">
                Cari lokasi atau klik titik mana saja di peta untuk cek masuk
                area garis merah gratis ongkir.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup peta batas area"
              className="w-9 h-9 rounded-full bg-[#F4F8F5] hover:bg-[#E7F0EA] text-[#06140A] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Search inside map modal */}
          <div
            ref={searchRef}
            className="relative px-5 sm:px-6 py-3 bg-[#F8FBF9] border-b border-[#0A2210]/8 z-20"
          >
            <form onSubmit={handleModalSearch} className="flex gap-2">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-[#1B6E3A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={modalQuery}
                  onFocus={() => setDropdownOpen(true)}
                  onChange={(e) => {
                    setModalQuery(e.target.value);
                    setDropdownOpen(true);
                  }}
                  placeholder="Cari kos, jalan, kampus, atau tempel koordinat / link Maps..."
                  className="w-full rounded-xl bg-white border border-[#0A2210]/14 pl-9 pr-3 py-2 text-xs sm:text-sm text-[#06140A] placeholder:text-[#0A200F]/45 focus:outline-none focus:border-[#1B6E3A]"
                />
              </div>
              <button
                type="submit"
                disabled={!modalQuery.trim() || isResolvingPlace}
                className="px-4 py-2 rounded-xl bg-[#06140A] hover:bg-[#1B6E3A] disabled:opacity-45 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0 inline-flex items-center gap-1.5"
              >
                {isResolvingPlace ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : null}
                <span>Cek Titik</span>
              </button>
            </form>

            {hintMsg && (
              <p className="mt-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                {hintMsg}
              </p>
            )}

            {dropdownOpen &&
              (isLoadingSuggestions || suggestions.length > 0) && (
                <div className="absolute left-5 right-5 sm:left-6 sm:right-6 top-full mt-1 rounded-2xl bg-white border border-[#0A2210]/12 shadow-[0_18px_40px_rgba(6,20,10,0.14)] p-1.5 max-h-52 overflow-y-auto z-30">
                  {isLoadingSuggestions && suggestions.length === 0 ? (
                    <div className="px-3 py-2.5 text-xs text-[#0A200F]/60 flex items-center gap-2">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1B6E3A]" />
                      <span>Mencari lokasi di Yogyakarta...</span>
                    </div>
                  ) : (
                    suggestions.map((suggestion) => {
                      const pred = suggestion.placePrediction;
                      if (!pred) return null;
                      return (
                        <button
                          key={pred.placeId || pred.text.text}
                          type="button"
                          onClick={() => void handlePickSuggestion(suggestion)}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#F3FAF4] text-left cursor-pointer transition-colors"
                        >
                          <MapPin className="w-4 h-4 text-[#1B6E3A] shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-medium text-[#06140A] truncate">
                              {pred.mainText?.text || pred.text.text}
                            </p>
                            {pred.secondaryText?.text && (
                              <p className="text-[11px] text-[#0A200F]/55 truncate">
                                {pred.secondaryText.text}
                              </p>
                            )}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
          </div>

          {/* Interactive Google Map Container with Explicit Height (CF2) */}
          <div className="relative w-full h-[340px] sm:h-[430px] bg-[#EEF4F0]">
            {hasMapsApiKey ? (
              <Map
                mapId="DEMO_MAP_ID"
                defaultCenter={checkedLocation?.point ?? YOGYA_CENTER}
                defaultZoom={checkedLocation ? 14 : 12}
                gestureHandling="greedy"
                disableDefaultUI={false}
                streetViewControl={false}
                mapTypeControl={false}
                onClick={handleMapClick}
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                style={{ width: '100%', height: '100%' }}
              >
                <BoundaryPolygonOverlay polygonPoints={polygonPoints} />
                <MapCameraSync targetPoint={checkedLocation?.point ?? null} />

                {checkedLocation && (
                  <AdvancedMarker
                    position={checkedLocation.point}
                    title={checkedLocation.label}
                  >
                    <Pin
                      background={checkedLocation.covered ? '#1B6E3A' : '#DC2626'}
                      borderColor={
                        checkedLocation.covered ? '#06140A' : '#991B1B'
                      }
                      glyphColor="#FFFFFF"
                    />
                  </AdvancedMarker>
                )}
              </Map>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-sm text-[#0A200F]/70">
                <MapPin className="w-7 h-7 text-[#1B6E3A] mb-2" />
                <p>Peta interaktif memerlukan kunci Google Maps API aktif.</p>
              </div>
            )}
          </div>

          {/* Selected Point Verification Footer */}
          <div className="px-5 sm:px-6 py-4 bg-white border-t border-[#0A2210]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {checkedLocation ? (
              <>
                <div className="flex items-start gap-2.5 min-w-0">
                  {checkedLocation.covered ? (
                    <CheckCircle2 className="w-5 h-5 text-[#1B6E3A] shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-[#06140A] truncate">
                      {checkedLocation.label}
                    </p>
                    <p
                      className={`text-xs font-medium ${
                        checkedLocation.covered
                          ? 'text-[#1B6E3A]'
                          : 'text-[#B91C1C]'
                      }`}
                    >
                      {checkedLocation.covered
                        ? 'Masuk dalam batas area utama (Gratis Ongkir)'
                        : 'Di luar garis batas merah (Konfirmasi admin untuk ongkir khusus)'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onConfirmLocation(checkedLocation, false)}
                    className="px-4 py-2 rounded-xl border border-[#0A2210]/15 bg-white hover:bg-[#F4F8F5] text-xs font-semibold text-[#06140A] transition-colors cursor-pointer"
                  >
                    Simpan Titik
                  </button>
                  <button
                    type="button"
                    onClick={() => onConfirmLocation(checkedLocation, true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D8FF9E] hover:bg-[#CBFC85] border border-[#1B6E3A]/30 text-xs font-bold text-[#06140A] transition-colors cursor-pointer"
                  >
                    <span>
                      {checkedLocation.covered
                        ? 'Lanjut Pesan'
                        : 'Tanya Admin'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 w-full text-xs text-[#0A200F]/65">
                <div className="flex items-center gap-2">
                  <span className="inline-block w-3.5 h-2 rounded-xs bg-[#EF4444]/30 border border-[#DC2626]" />
                  <span>
                    Garis merah = Batas pengantaran utama Daily Catering Jogja
                  </span>
                </div>
                <span className="font-medium text-[#1B6E3A]">
                  Klik peta untuk mengecek titik lokasi
                </span>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
