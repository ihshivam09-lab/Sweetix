import { Globe, Loader2, MapPin } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchIpLocationFallback } from '../lib/locationTelemetry';

/**
 * 100% IP-Based Auto-Fill Location Picker (Zero Google Maps / Zero GPS Popups).
 * Auto-fills City, State, and valid 6-digit PIN from IP, then requires user
 * to enter their exact House/Flat/Village/Street address.
 */
export default function GoogleMapAddressPicker({
  onLocationChange,
  autoRunOnMount = true,
}) {
  const [detectingIp, setDetectingIp] = useState(false);
  const [detectedInfo, setDetectedInfo] = useState(null);
  const [ipError, setIpError] = useState('');
  const onLocationChangeRef = useRef(onLocationChange);
  const ranInitialRef = useRef(false);

  useEffect(() => {
    onLocationChangeRef.current = onLocationChange;
  });

  const handleDetectViaIp = useCallback(async () => {
    setIpError('');
    setDetectingIp(true);
    const info = await fetchIpLocationFallback();
    setDetectingIp(false);

    if (!info) {
      setIpError(
        'Could not auto-detect city from IP. Please enter your City, State, and 6-digit PIN manually below.'
      );
      return;
    }

    setDetectedInfo(info);
    onLocationChangeRef.current({
      city: info.city || undefined,
      state: info.state || undefined,
      pincode: info.pincode || undefined,
      latitude: typeof info.latitude === 'number' ? info.latitude : undefined,
      longitude: typeof info.longitude === 'number' ? info.longitude : undefined,
      ipAddress: info.ip || undefined,
      locationSource: 'ip_auto_detect',
    });
  }, []);

  useEffect(() => {
    if (!autoRunOnMount || ranInitialRef.current) return;
    ranInitialRef.current = true;
    handleDetectViaIp();
  }, [autoRunOnMount, handleDetectViaIp]);

  return (
    <div className="p-3.5 rounded-2xl bg-white border border-[#C6A16B]/45 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-[#24130F] flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#C6A16B]" />
            <span>Delivery Region Auto-Fill</span>
          </p>
          <p className="text-[11px] text-[#704638]">
            Auto-fills your City &amp; State via IP, then enter your exact address below
          </p>
        </div>

        <button
          type="button"
          disabled={detectingIp}
          onClick={handleDetectViaIp}
          className="w-full sm:w-auto px-3.5 py-2 rounded-full bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
        >
          {detectingIp ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C6A16B]" />
          ) : (
            <Globe className="w-3.5 h-3.5 text-[#C6A16B]" />
          )}
          <span>
            {detectingIp ? 'Detecting via IP...' : 'Auto-Detect Location via IP Address'}
          </span>
        </button>
      </div>

      {ipError && (
        <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-medium text-amber-900">
          {ipError}
        </div>
      )}

      {detectedInfo && !ipError && (
        <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] font-medium text-emerald-900 leading-relaxed">
          Detected via IP ({detectedInfo.ip || 'Active'}):{' '}
          <strong>
            {[detectedInfo.city, detectedInfo.state].filter(Boolean).join(', ') || 'India'}
          </strong>
          . Please fill in your exact House/Village/Street address and verify your 6-digit PIN below.
        </div>
      )}
    </div>
  );
}
