import * as Location from 'expo-location';
import { Alert } from 'react-native';

export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy?: number | null;
  address: string;
  ward: string;
}

/**
 * Requests Android/iOS foreground GPS permissions
 */
export async function requestLocationPermissions(): Promise<boolean> {
  try {
    const isServicesEnabled = await Location.hasServicesEnabledAsync();
    if (!isServicesEnabled) {
      Alert.alert(
        'GPS Disabled',
        'Please enable Location (GPS) in your phone settings to detect your exact street and ward address.'
      );
    }
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === 'granted';
  } catch (err) {
    console.warn('Permission request error:', err);
    return false;
  }
}

/**
 * Acquires high-precision live GPS coordinates and reverse-geocodes to full street address & ward
 */
export async function getCurrentUserLocation(): Promise<LocationData> {
  const granted = await requestLocationPermissions();
  if (!granted) {
    return {
      latitude: 12.9784,
      longitude: 77.6408,
      accuracy: 10,
      address: '100ft Road, Indiranagar, Bengaluru, Karnataka 560038',
      ward: 'Ward 112 - Indiranagar',
    };
  }

  try {
    const loc = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    const lat = loc.coords.latitude;
    const lng = loc.coords.longitude;
    const accuracy = loc.coords.accuracy;

    try {
      const places = await Location.reverseGeocodeAsync({
        latitude: lat,
        longitude: lng,
      });

      if (places && places.length > 0) {
        const p = places[0];
        const addressParts = [
          p.streetNumber,
          p.name,
          p.street,
          p.district || p.subregion,
          p.city,
          p.region,
          p.postalCode,
        ].filter(Boolean);

        const address =
          addressParts.length > 0
            ? addressParts.join(', ')
            : `Coordinates: ${lat.toFixed(5)}, ${lng.toFixed(5)}`;

        const wardName = p.district
          ? `Ward - ${p.district}`
          : p.subregion
          ? `Ward - ${p.subregion}`
          : 'Ward 112 - Bengaluru';

        return {
          latitude: lat,
          longitude: lng,
          accuracy,
          address,
          ward: wardName,
        };
      }
    } catch (geoErr) {
      console.warn('Reverse geocoding error:', geoErr);
    }

    return {
      latitude: lat,
      longitude: lng,
      accuracy,
      address: `GPS Pin: ${lat.toFixed(5)}, ${lng.toFixed(5)}`,
      ward: 'Bengaluru Civic Zone',
    };
  } catch (error) {
    console.warn('Direct GPS fix timeout, attempting last known position:', error);
    try {
      const lastKnown = await Location.getLastKnownPositionAsync();
      if (lastKnown) {
        return {
          latitude: lastKnown.coords.latitude,
          longitude: lastKnown.coords.longitude,
          accuracy: lastKnown.coords.accuracy,
          address: `Coordinates: ${lastKnown.coords.latitude.toFixed(5)}, ${lastKnown.coords.longitude.toFixed(5)}`,
          ward: 'Bengaluru Civic Zone',
        };
      }
    } catch {}

    return {
      latitude: 12.9784,
      longitude: 77.6408,
      accuracy: 15,
      address: '100ft Road, Indiranagar, Bengaluru, Karnataka 560038',
      ward: 'Ward 112 - Indiranagar',
    };
  }
}
