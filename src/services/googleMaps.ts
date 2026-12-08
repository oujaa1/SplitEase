import { PlaceInfo } from '../types';

// The key is read from the .env file (never written in the code).
const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';
const BASE_URL = 'https://maps.googleapis.com/maps/api';

export function hasGoogleKey(): boolean {
  return API_KEY.length > 0;
}

// Calls the Google Geocoding API and returns the first place it finds.
async function callGeocodingApi(query: string): Promise<PlaceInfo> {
  if (!hasGoogleKey()) {
    throw new Error('Google Maps is not set up. Add EXPO_PUBLIC_GOOGLE_MAPS_API_KEY to the .env file.');
  }

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}/geocode/json?${query}&key=${API_KEY}`);
  } catch (error) {
    throw new Error('No internet connection. Check your network and try again.');
  }

  const data = await response.json();
  if (data.status === 'ZERO_RESULTS') {
    throw new Error('Google could not find that place. Try a more specific name.');
  }
  if (data.status !== 'OK') {
    throw new Error(`Google Maps error: ${data.error_message ?? data.status}`);
  }

  const first = data.results[0];
  return {
    address: first.formatted_address,
    latitude: first.geometry.location.lat,
    longitude: first.geometry.location.lng,
  };
}

// "Cairo Festival City" -> address + coordinates
export function searchPlace(text: string): Promise<PlaceInfo> {
  return callGeocodingApi(`address=${encodeURIComponent(text)}&region=eg`);
}

// Coordinates -> readable address
export async function getAddress(latitude: number, longitude: number): Promise<PlaceInfo> {
  const place = await callGeocodingApi(`latlng=${latitude},${longitude}`);
  // keep the exact phone coordinates, only take the address from Google
  return { address: place.address, latitude, longitude };
}

// Image of a small map with a pin (Google Static Maps API).
export function staticMapUrl(latitude: number, longitude: number): string {
  const marker = encodeURIComponent(`color:0x6D3AEA|${latitude},${longitude}`);
  return `${BASE_URL}/staticmap?center=${latitude},${longitude}&zoom=15&size=600x300&scale=2&markers=${marker}&key=${API_KEY}`;
}

// Opens the Google Maps app (or website) on this place.
export function googleMapsLink(latitude: number, longitude: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
}
