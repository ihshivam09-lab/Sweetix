let cachedPublicIp = '';

export async function fetchClientPublicIp() {
  if (cachedPublicIp) return cachedPublicIp;
  const endpoints = [
    'https://api.ipify.org?format=json',
    'https://api64.ipify.org?format=json',
  ];
  for (const endpoint of endpoints) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);
      const res = await fetch(endpoint, { signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) continue;
      const data = await res.json().catch(() => ({}));
      const ip = typeof data?.ip === 'string' ? data.ip.trim() : '';
      if (ip) {
        cachedPublicIp = ip;
        return ip;
      }
    } catch {
      // try next IP endpoint
    }
  }
  return '';
}

export function extractGoogleAddressFields(components = [], formattedAddress = '') {
  const byType = {};
  components.forEach((c) => {
    const types = Array.isArray(c.types) ? c.types : [];
    const text = c.long_name ?? c.longText ?? c.short_name ?? c.shortText ?? '';
    types.forEach((t) => {
      if (!byType[t] && text) {
        byType[t] = text;
      }
    });
  });

  const premise = byType.premise || byType.subpremise || '';
  const streetNum = byType.street_number || '';
  const route = byType.route || '';
  const sublocality2 = byType.sublocality_level_2 || byType.neighborhood || '';
  const sublocality1 = byType.sublocality_level_1 || byType.sublocality || '';

  const lineParts = [
    [premise, streetNum, route].filter(Boolean).join(' ').trim(),
    sublocality2,
    sublocality1,
  ].filter(Boolean);

  const uniqueParts = lineParts.filter((part, idx) => lineParts.indexOf(part) === idx);
  const street =
    uniqueParts.join(', ') ||
    formattedAddress.split(',').slice(0, 2).join(',').trim() ||
    '';

  const city =
    byType.locality ||
    byType.postal_town ||
    byType.administrative_area_level_3 ||
    byType.administrative_area_level_2 ||
    '';

  const state = byType.administrative_area_level_1 || '';
  const rawPin = (byType.postal_code || '').replace(/\D/g, '');
  const pincode = /^\d{6}$/.test(rawPin) ? rawPin : '';

  return {
    street,
    city,
    state,
    pincode,
    formattedMapAddress: formattedAddress || '',
  };
}

export async function reverseGeocodeWithGoogleMaps(latitude, longitude) {
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
  if (!apiKey || typeof latitude !== 'number' || typeof longitude !== 'number') {
    return null;
  }
  try {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${encodeURIComponent(
      `${latitude},${longitude}`
    )}&key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json().catch(() => ({}));
    if (data?.status !== 'OK' || !Array.isArray(data?.results) || data.results.length === 0) {
      return null;
    }
    const primary = data.results[0];
    const parsed = extractGoogleAddressFields(
      primary.address_components || [],
      primary.formatted_address || ''
    );
    return {
      ...parsed,
      googlePlaceId: primary.place_id || '',
      latitude,
      longitude,
    };
  } catch {
    return null;
  }
}

export async function verifyPincodeWithIndiaPost(pincode) {
  const cleanPin = String(pincode || '').replace(/\D/g, '');
  if (!/^\d{6}$/.test(cleanPin)) return null;
  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${cleanPin}`);
    if (!res.ok) return null;
    const data = await res.json().catch(() => []);
    const first = Array.isArray(data) ? data[0] : null;
    const po =
      first?.Status === 'Success' && Array.isArray(first?.PostOffice)
        ? first.PostOffice[0]
        : null;
    if (!po) return null;
    return {
      pincode: cleanPin,
      city: po.District || po.Block || po.Region || '',
      state: po.State || '',
      area: po.Name || '',
    };
  } catch {
    return null;
  }
}

export async function searchIndiaPlacesNominatim(query) {
  const q = String(query || '').trim();
  if (q.length < 3) return [];
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=in&addressdetails=1&limit=6&q=${encodeURIComponent(
      q
    )}`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json().catch(() => []);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function reverseGeocodeWithNominatim(latitude, longitude) {
  if (typeof latitude !== 'number' || typeof longitude !== 'number') return null;
  try {
    // Use zoom=16 so Nominatim returns clean street/village/locality rather than unrelated nearby shop/building POIs
    const [nomRes, bdcRes] = await Promise.allSettled([
      fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
          latitude
        )}&lon=${encodeURIComponent(longitude)}&zoom=16&addressdetails=1`
      ),
      fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
          latitude
        )}&longitude=${encodeURIComponent(longitude)}&localityLanguage=en`
      ),
    ]);

    const nomData =
      nomRes.status === 'fulfilled' && nomRes.value.ok
        ? await nomRes.value.json().catch(() => ({}))
        : {};
    const bdcData =
      bdcRes.status === 'fulfilled' && bdcRes.value.ok
        ? await bdcRes.value.json().catch(() => ({}))
        : {};

    const addr = nomData?.address || {};
    const streetParts = [
      addr.road || addr.pedestrian || addr.residential,
      addr.neighbourhood || addr.suburb || addr.quarter || addr.village || addr.hamlet || bdcData?.locality,
    ].filter(Boolean);
    const street = streetParts.filter((p, i) => streetParts.indexOf(p) === i).join(', ');

    const rawPin = String(addr.postcode || bdcData?.postcode || '').replace(/\D/g, '');
    const pincode = /^\d{6}$/.test(rawPin) ? rawPin : '';
    const postInfo = pincode ? await verifyPincodeWithIndiaPost(pincode) : null;

    const city =
      postInfo?.city ||
      addr.city ||
      addr.town ||
      addr.village ||
      addr.state_district ||
      bdcData?.city ||
      bdcData?.locality ||
      '';
    const state = postInfo?.state || addr.state || bdcData?.principalSubdivision || '';
    const formattedMapAddress = [street || postInfo?.area, city, state, pincode]
      .filter(Boolean)
      .join(', ');

    return {
      street: street || postInfo?.area || '',
      city,
      state,
      pincode,
      formattedMapAddress,
      googlePlaceId: '',
      latitude,
      longitude,
      locationSource: 'osm_gps',
    };
  } catch {
    return null;
  }
}

export async function fetchIpLocationFallback() {
  let ip = cachedPublicIp || '';
  let city = '';
  let state = '';
  let pincode = '';
  let latitude = null;
  let longitude = null;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch('https://ipapi.co/json/', { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      if (typeof data?.ip === 'string' && data.ip.trim()) ip = data.ip.trim();
      city = data?.city || '';
      state = data?.region || '';
      const rawPin = String(data?.postal || '').replace(/\D/g, '');
      if (/^\d{6}$/.test(rawPin)) pincode = rawPin;
      if (typeof data?.latitude === 'number') latitude = data.latitude;
      if (typeof data?.longitude === 'number') longitude = data.longitude;
    }
  } catch {
    // try ipwho.is fallback
  }

  if (!city || !state || !ip) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const res = await fetch('https://ipwho.is/', { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data?.success !== false) {
          if (!ip && typeof data?.ip === 'string' && data.ip.trim()) ip = data.ip.trim();
          if (!city) city = data?.city || '';
          if (!state) state = data?.region || '';
          const rawPin = String(data?.postal || '').replace(/\D/g, '');
          if (!pincode && /^\d{6}$/.test(rawPin)) pincode = rawPin;
          if (latitude === null && typeof data?.latitude === 'number') latitude = data.latitude;
          if (longitude === null && typeof data?.longitude === 'number') longitude = data.longitude;
        }
      }
    } catch {
      // try ipify fallback
    }
  }

  if (!ip) {
    ip = await fetchClientPublicIp();
  }
  if (ip && !cachedPublicIp) cachedPublicIp = ip;

  if (!ip && !city && !state) return null;
  return {
    ip,
    city,
    state,
    pincode,
    latitude,
    longitude,
    formattedMapAddress: [city, state, pincode].filter(Boolean).join(', '),
  };
}
