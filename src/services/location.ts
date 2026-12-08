import * as Location from 'expo-location';

// Asks for permission and returns the phone's current position.
export async function getCurrentCoords(): Promise<{ latitude: number; longitude: number }> {
  const servicesOn = await Location.hasServicesEnabledAsync();
  if (!servicesOn) {
    throw new Error('Location is turned off on your phone. Turn it on and try again.');
  }

  const permission = await Location.requestForegroundPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Location permission was denied. You can allow it from your phone settings.');
  }

  const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  };
}
