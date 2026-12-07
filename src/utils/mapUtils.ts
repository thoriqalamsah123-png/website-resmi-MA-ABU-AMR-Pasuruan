/**
 * Utilities for parsing Google Maps URLs, extracting coordinates, and generating embed / direct links.
 */

export interface ParsedMapLocation {
  latitude?: number;
  longitude?: number;
  hasCoordinates: boolean;
  embedUrl: string;
  directUrl: string;
  query: string;
  isCustomEmbed: boolean;
  displayCoordinates: string;
}

/**
 * Extracts latitude and longitude from various Google Maps URL formats.
 */
export function extractCoordinatesFromInput(input?: string): { lat: number; lng: number } | null {
  if (!input || typeof input !== 'string') return null;

  const trimmed = input.trim();

  // 1. Direct coordinate format: "-7.653600, 112.898800" or "-7.653600 112.898800"
  const directMatch = trimmed.match(/^(-?\d{1,3}\.\d+)[,\s]+(-?\d{1,3}\.\d+)$/);
  if (directMatch) {
    const lat = parseFloat(directMatch[1]);
    const lng = parseFloat(directMatch[2]);
    if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return { lat, lng };
    }
  }

  // 2. URL with @lat,lng e.g. https://www.google.com/maps/place/.../@-7.653600,112.898800,17z
  const atMatch = trimmed.match(/@(-?\d{1,3}\.\d+),(-?\d{1,3}\.\d+)/);
  if (atMatch) {
    const lat = parseFloat(atMatch[1]);
    const lng = parseFloat(atMatch[2]);
    if (!isNaN(lat) && !isNaN(lng)) {
      return { lat, lng };
    }
  }

  // 3. URL with !3d... !4d... (Google Maps embed / place internal coordinate markers)
  const bangMatch = trimmed.match(/!3d(-?\d{1,3}\.\d+)!4d(-?\d{1,3}\.\d+)/);
  if (bangMatch) {
    const lat = parseFloat(bangMatch[1]);
    const lng = parseFloat(bangMatch[2]);
    if (!isNaN(lat) && !isNaN(lng)) {
      return { lat, lng };
    }
  }

  // 4. URL with q=lat,lng or query=lat,lng or ll=lat,lng
  const queryCoordMatch = trimmed.match(/[?&](?:q|query|ll)=(-?\d{1,3}\.\d+)[,\s]+(-?\d{1,3}\.\d+)/);
  if (queryCoordMatch) {
    const lat = parseFloat(queryCoordMatch[1]);
    const lng = parseFloat(queryCoordMatch[2]);
    if (!isNaN(lat) && !isNaN(lng)) {
      return { lat, lng };
    }
  }

  // 5. Look for any pair of coordinates in URL path or parameters
  const generalPairMatch = trimmed.match(/(-?\d{1,2}\.\d{4,})[,\s/]+(\d{2,3}\.\d{4,})/);
  if (generalPairMatch) {
    const lat = parseFloat(generalPairMatch[1]);
    const lng = parseFloat(generalPairMatch[2]);
    if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return { lat, lng };
    }
  }

  return null;
}

/**
 * Checks if input is an HTML iframe snippet and extracts the src attribute.
 */
export function extractIframeSrc(input?: string): string | null {
  if (!input) return null;
  const match = input.match(/<iframe[^>]*src=["']([^"']+)["']/i);
  return match ? match[1] : null;
}

/**
 * Parses all map parameters and creates reliable embed and direct URLs.
 */
export function parseMapLocation({
  mapsUrl,
  latitude,
  longitude,
  address,
  zoom = 16
}: {
  mapsUrl?: string;
  latitude?: number | string;
  longitude?: number | string;
  address?: string;
  zoom?: number;
}): ParsedMapLocation {
  // Check if mapsUrl contains an iframe code
  const iframeSrc = extractIframeSrc(mapsUrl);
  const effectiveUrl = (iframeSrc || mapsUrl || '').trim();

  // Try direct coordinates from props first
  let latNum: number | undefined;
  let lngNum: number | undefined;

  if (latitude !== undefined && latitude !== '' && longitude !== undefined && longitude !== '') {
    const parsedLat = typeof latitude === 'number' ? latitude : parseFloat(String(latitude));
    const parsedLng = typeof longitude === 'number' ? longitude : parseFloat(String(longitude));
    if (!isNaN(parsedLat) && !isNaN(parsedLng)) {
      latNum = parsedLat;
      lngNum = parsedLng;
    }
  }

  // If not found in props, try parsing from effectiveUrl
  if (latNum === undefined || lngNum === undefined) {
    const extracted = extractCoordinatesFromInput(effectiveUrl);
    if (extracted) {
      latNum = extracted.lat;
      lngNum = extracted.lng;
    }
  }

  const hasCoordinates = latNum !== undefined && lngNum !== undefined;
  const displayCoordinates = hasCoordinates ? `${latNum?.toFixed(6)}, ${lngNum?.toFixed(6)}` : '';

  // Determine query string fallback
  const defaultAddress = address || 'Jl. Gatot Subroto Petahunan Gadingrejo Kota Pasuruan';
  const query = hasCoordinates ? `${latNum},${lngNum}` : defaultAddress;

  // Build embed URL
  let embedUrl = '';
  let isCustomEmbed = false;

  if (effectiveUrl.includes('google.com/maps/embed') || effectiveUrl.includes('maps.google.com/maps/embed')) {
    embedUrl = effectiveUrl;
    isCustomEmbed = true;
  } else if (hasCoordinates) {
    // Generate clean Google Maps iframe embed with exact coordinates
    embedUrl = `https://maps.google.com/maps?q=${latNum},${lngNum}&t=&z=${zoom}&ie=UTF8&iwloc=&output=embed`;
  } else if (effectiveUrl && effectiveUrl.startsWith('http') && !effectiveUrl.includes('maps.app.goo.gl')) {
    // Extract query if available
    const qMatch = effectiveUrl.match(/[?&]q=([^&]+)/);
    if (qMatch) {
      embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(decodeURIComponent(qMatch[1]))}&t=&z=${zoom}&ie=UTF8&iwloc=&output=embed`;
    } else {
      embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(defaultAddress)}&t=&z=${zoom}&ie=UTF8&iwloc=&output=embed`;
    }
  } else {
    embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(defaultAddress)}&t=&z=${zoom}&ie=UTF8&iwloc=&output=embed`;
  }

  // Build direct external link for user
  let directUrl = '';
  if (effectiveUrl && effectiveUrl.startsWith('http') && !iframeSrc) {
    directUrl = effectiveUrl;
  } else if (hasCoordinates) {
    directUrl = `https://www.google.com/maps/search/?api=1&query=${latNum},${lngNum}`;
  } else {
    directUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(defaultAddress)}`;
  }

  return {
    latitude: latNum,
    longitude: lngNum,
    hasCoordinates,
    embedUrl,
    directUrl,
    query,
    isCustomEmbed,
    displayCoordinates
  };
}
