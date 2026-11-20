import { useEffect, useState } from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  Clock,
  Crosshair,
  ExternalLink,
  Layers,
  MapPin,
} from 'lucide-react';
import { OrbitLoader } from './BrandMark';
import { parseJsonResponse } from '../utils/api';
import parisOfficeStudioImg from '../assets/images/paris_office_studio_1795166447507.jpg';
import officeClientSessionImg from '../assets/images/office_client_session_1795166446718.jpg';

interface OfficeMapSectionProps {
  onOpenExpertModal: () => void;
  hasMapsApiKey: boolean;
}

interface LatLngPoint {
  lat: number;
  lng: number;
}

interface ResolvedOfficePlace {
  location: LatLngPoint;
  formattedAddress: string;
  googleMapsUri: string;
}

const OFFICE_ADDRESS_DISPLAY = '210 Avenue de Versailles, 75016 Paris';
const OFFICE_ADDRESS_QUERY = '210 Avenue de Versailles, 75016 Paris, France';
const FALLBACK_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  OFFICE_ADDRESS_QUERY,
)}`;

function isQuotaError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err ?? '');
  return (
    message.includes('RESOURCE_EXHAUSTED') ||
    message.includes('OVER_QUERY_LIMIT') ||
    message.includes('QuotaExceededError') ||
    message.includes('429')
  );
}

function InteractiveMapViewport({
  officePlace,
  mapTypeId,
}: {
  officePlace: ResolvedOfficePlace;
  mapTypeId: 'roadmap' | 'hybrid';
}) {
  const map = useMap();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoWindowOpen, setInfoWindowOpen] = useState(true);

  const handleRecenter = () => {
    if (!map) return;
    map.panTo(officePlace.location);
    map.setZoom(16);
    setInfoWindowOpen(true);
  };

  return (
    <div className="relative h-full w-full">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        defaultCenter={officePlace.location}
        defaultZoom={16}
        mapTypeId={mapTypeId}
        gestureHandling="cooperative"
        mapTypeControl={false}
        streetViewControl={true}
        fullscreenControl={true}
        zoomControl={true}
        style={{ width: '100%', height: '100%' }}
      >
        <AdvancedMarker
          ref={markerRef}
          position={officePlace.location}
          title={`GrowthPilot AI — ${OFFICE_ADDRESS_DISPLAY}`}
          onClick={() => setInfoWindowOpen((prev) => !prev)}
        >
          <Pin
            background="#8270D8"
            borderColor="#30283E"
            glyphColor="#FFFFFF"
            scale={1.15}
          />
        </AdvancedMarker>

        {infoWindowOpen && marker && (
          <InfoWindow
            anchor={marker}
            maxWidth={270}
            onCloseClick={() => setInfoWindowOpen(false)}
          >
            <div className="p-1 font-sans text-[#30283E]">
              <p className="text-xs font-semibold text-[#5B48B6]">GrowthPilot AI · Paris 16e</p>
              <p className="mt-0.5 text-sm font-bold text-[#30283E]">
                {officePlace.formattedAddress}
              </p>
              <p className="mt-1 text-xs text-[#5E5570]">
                Accueil des dirigeantes et équipes B2B sur rendez-vous.
              </p>
              <p className="mt-1 text-xs font-medium text-[#30283E] tabular-nums">
                Lun – Ven : 9h00 – 18h30
              </p>
              <a
                href={officePlace.googleMapsUri}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#5B48B6] hover:underline"
              >
                <span>Ouvrir l’itinéraire</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>

      <button
        type="button"
        onClick={handleRecenter}
        title="Recentrer la carte sur le 210 Avenue de Versailles"
        className="absolute bottom-4 left-4 z-10 inline-flex items-center gap-1.5 rounded-[12px] border border-[#D9DCEB] bg-white/95 px-3 py-2 text-xs font-semibold text-[#30283E] shadow-sm backdrop-blur-xs hover:bg-[#E8E2F5] transition-colors"
      >
        <Crosshair className="h-3.5 w-3.5 text-[#5B48B6]" />
        <span>Recentrer</span>
      </button>
    </div>
  );
}

function OfficeMapCanvas({ mapTypeId }: { mapTypeId: 'roadmap' | 'hybrid' }) {
  const apiStatus = useApiLoadingStatus();
  const placesLib = useMapsLibrary('places');

  const [officePlace, setOfficePlace] = useState<ResolvedOfficePlace | null>(null);
  const [resolving, setResolving] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    if (
      apiStatus === APILoadingStatus.FAILED ||
      apiStatus === APILoadingStatus.AUTH_FAILURE
    ) {
      setResolving(false);
      setLoadFailed(true);
      return;
    }

    if (!placesLib) return;

    async function resolveOfficeLocation() {
      setResolving(true);
      setLoadFailed(false);

      try {
        const { places } = await placesLib!.Place.searchByText({
          textQuery: OFFICE_ADDRESS_QUERY,
          fields: ['id', 'displayName', 'formattedAddress', 'location', 'googleMapsURI'],
          language: 'fr',
          region: 'fr',
          maxResultCount: 1,
        });

        const firstPlace = places?.[0];
        const rawLoc = firstPlace?.location;
        if (firstPlace && rawLoc) {
          const lat = typeof rawLoc.lat === 'function' ? rawLoc.lat() : Number(rawLoc.lat);
          const lng = typeof rawLoc.lng === 'function' ? rawLoc.lng() : Number(rawLoc.lng);

          if (!cancelled && Number.isFinite(lat) && Number.isFinite(lng)) {
            setOfficePlace({
              location: { lat, lng },
              formattedAddress: firstPlace.formattedAddress || OFFICE_ADDRESS_DISPLAY,
              googleMapsUri: firstPlace.googleMapsURI || FALLBACK_MAPS_URL,
            });
            setResolving(false);
            return;
          }
        }
      } catch (err) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
      }

      // Server-side Geocoding REST API fallback (avoids CORS preflight)
      try {
        const res = await fetch('/api/office-location');
        const payload = (await parseJsonResponse<{
          location?: { lat?: number; lng?: number };
          formattedAddress?: string;
          errorStatus?: string;
        }>(res).catch(() => ({}))) as {
          location?: { lat?: number; lng?: number };
          formattedAddress?: string;
          errorStatus?: string;
        };

        if (res.status === 429 || payload?.errorStatus === 'RESOURCE_EXHAUSTED') {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }

        if (
          !cancelled &&
          res.ok &&
          typeof payload.location?.lat === 'number' &&
          typeof payload.location?.lng === 'number'
        ) {
          setOfficePlace({
            location: {
              lat: payload.location.lat,
              lng: payload.location.lng,
            },
            formattedAddress: payload.formattedAddress || OFFICE_ADDRESS_DISPLAY,
            googleMapsUri: FALLBACK_MAPS_URL,
          });
          setResolving(false);
          return;
        }
      } catch {
        // Handled by fallback card below
      }

      if (!cancelled) {
        setResolving(false);
        setLoadFailed(true);
      }
    }

    void resolveOfficeLocation();

    return () => {
      cancelled = true;
    };
  }, [placesLib, apiStatus]);

  if (loadFailed || apiStatus === APILoadingStatus.FAILED || apiStatus === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#F7F5FA] p-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#E8E2F5] text-[#5B48B6]">
          <MapPin className="h-6 w-6" />
        </div>
        <p className="mt-4 text-base font-bold text-[#30283E]">{OFFICE_ADDRESS_DISPLAY}</p>
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#5E5570]">
          La carte interactive n’a pas pu s’afficher pour le moment. Vous pouvez consulter
          l’itinéraire directement sur Google Maps.
        </p>
        <a
          href={FALLBACK_MAPS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 rounded-[12px] bg-[#8270D8] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#6E5BC7] transition-colors"
        >
          <span>Ouvrir dans Google Maps</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    );
  }

  if (resolving || !officePlace) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#F7F5FA] p-6 text-center">
        <OrbitLoader size="md" />
        <p className="text-sm font-semibold text-[#30283E]">
          Chargement de la carte interactive…
        </p>
        <p className="text-xs text-[#5E5570]">{OFFICE_ADDRESS_DISPLAY}</p>
      </div>
    );
  }

  return <InteractiveMapViewport officePlace={officePlace} mapTypeId={mapTypeId} />;
}

export function OfficeMapSection({
  onOpenExpertModal,
  hasMapsApiKey,
}: OfficeMapSectionProps) {
  const [mapTypeId, setMapTypeId] = useState<'roadmap' | 'hybrid'>('roadmap');

  return (
    <section
      id="rencontre"
      className="bg-[#E8E2F5]/30 py-14 lg:py-16 border-b border-[#D9DCEB]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          {/* Colonne gauche : Adresse & invitation rencontre physique */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-semibold text-[#5B48B6]">
                Rencontre physique · Paris 16e
              </p>
              <h2 className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#30283E] text-balance">
                Nous rencontrer en physique à Paris
              </h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#5E5570]">
                Au-delà du diagnostic IA, notre équipe vous accueille dans nos bureaux parisiens
                pour échanger de vive voix sur votre stratégie d’acquisition B2B et votre plan
                d’action sur 30 jours.
              </p>
            </div>

            {/* Aperçu photo réel des bureaux Paris 16e */}
            <div className="grid grid-cols-2 gap-3">
              <figure className="overflow-hidden rounded-[16px] border border-[#D9DCEB] bg-white p-1.5 shadow-xs">
                <img
                  src={parisOfficeStudioImg}
                  alt="Espace de réunion et bureaux GrowthPilot AI au 210 Avenue de Versailles à Paris 16e"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="aspect-[16/10] w-full rounded-[11px] object-cover"
                />
                <figcaption className="px-1.5 pt-1.5 pb-0.5 text-[11px] font-medium text-[#5E5570]">
                  Nos bureaux · Paris 16e
                </figcaption>
              </figure>
              <figure className="overflow-hidden rounded-[16px] border border-[#D9DCEB] bg-white p-1.5 shadow-xs">
                <img
                  src={officeClientSessionImg}
                  alt="Session de travail entre une consultante GrowthPilot AI et des dirigeants PME à Paris"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="aspect-[16/10] w-full rounded-[11px] object-cover"
                />
                <figcaption className="px-1.5 pt-1.5 pb-0.5 text-[11px] font-medium text-[#5E5570]">
                  Ateliers &amp; rendez-vous
                </figcaption>
              </figure>
            </div>

            <div className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 space-y-4 shadow-xs">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#E8E2F5] text-[#5B48B6]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#5B48B6]">Adresse des bureaux</p>
                  <p className="mt-0.5 text-base font-bold text-[#30283E]">
                    210 Avenue de Versailles
                  </p>
                  <p className="text-sm text-[#5E5570]">75016 Paris · France</p>
                </div>
              </div>

              <div className="border-t border-[#D9DCEB] pt-4 grid grid-cols-1 gap-3 text-xs text-[#5E5570]">
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#8270D8]" />
                  <div>
                    <p className="font-semibold text-[#30283E]">Horaires des bureaux</p>
                    <p className="mt-0.5 tabular-nums">
                      Lundi – Vendredi : 9h00 – 18h30 · Samedi – Dimanche : Fermé
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <CalendarCheck className="h-4 w-4 shrink-0 text-[#8270D8]" />
                  <span>Accueil en présentiel sur rendez-vous préalable</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Building2 className="h-4 w-4 shrink-0 text-[#8270D8]" />
                  <span>Sessions dirigeantes, équipes marketing &amp; ateliers PME B2B</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenExpertModal}
                className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#8270D8] px-5 py-3 text-sm font-semibold text-white shadow-xs hover:bg-[#6E5BC7] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Prendre rendez-vous</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <a
                href={FALLBACK_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-[12px] border border-[#D9DCEB] bg-white px-4 py-3 text-sm font-semibold text-[#30283E] hover:bg-[#E8E2F5]/60 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Itinéraire Google Maps</span>
                <ExternalLink className="h-4 w-4 text-[#5B48B6]" />
              </a>
            </div>
          </div>

          {/* Colonne droite : Carte interactive Google Maps */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-[20px] border border-[#D9DCEB] bg-white p-2.5 shadow-(--shadow-soft)">
              <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2.5">
                <div className="flex items-center gap-2 text-xs font-medium text-[#5E5570]">
                  <span className="inline-block h-2 w-2 rounded-full bg-[#8270D8]" />
                  <span>Carte interactive · {OFFICE_ADDRESS_DISPLAY}</span>
                </div>

                <div className="inline-flex items-center rounded-[10px] border border-[#D9DCEB] bg-[#F7F5FA] p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setMapTypeId('roadmap')}
                    className={`inline-flex items-center gap-1 rounded-[8px] px-2.5 py-1 font-medium transition-colors ${
                      mapTypeId === 'roadmap'
                        ? 'bg-white text-[#30283E] shadow-xs'
                        : 'text-[#5E5570] hover:text-[#30283E]'
                    }`}
                  >
                    <Layers className="h-3 w-3" />
                    <span>Plan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapTypeId('hybrid')}
                    className={`rounded-[8px] px-2.5 py-1 font-medium transition-colors ${
                      mapTypeId === 'hybrid'
                        ? 'bg-white text-[#30283E] shadow-xs'
                        : 'text-[#5E5570] hover:text-[#30283E]'
                    }`}
                  >
                    Satellite
                  </button>
                </div>
              </div>

              <div className="h-[360px] sm:h-[420px] w-full overflow-hidden rounded-[14px] border border-[#D9DCEB]">
                {hasMapsApiKey ? (
                  <OfficeMapCanvas mapTypeId={mapTypeId} />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[#F7F5FA] p-6 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#E8E2F5] text-[#5B48B6]">
                      <MapPin className="h-6 w-6" />
                    </div>
                    <p className="mt-4 text-base font-bold text-[#30283E]">
                      {OFFICE_ADDRESS_DISPLAY}
                    </p>
                    <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#5E5570]">
                      La clé Google Maps Platform n’est pas encore détectée dans l’environnement.
                    </p>
                    <a
                      href={FALLBACK_MAPS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 rounded-[12px] bg-[#8270D8] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#6E5BC7] transition-colors"
                    >
                      <span>Ouvrir dans Google Maps</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
