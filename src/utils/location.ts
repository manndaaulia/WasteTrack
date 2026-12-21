import * as Location from 'expo-location';

export type CurrentLocation = {
  latitude: number;
  longitude: number;
  location: string;
};

export async function getCurrentLocation(): Promise<CurrentLocation> {
  const servicesEnabled = await Location.hasServicesEnabledAsync();
  if (!servicesEnabled) {
    throw new Error(
      'Layanan lokasi tidak aktif. Aktifkan GPS pada pengaturan perangkat.'
    );
  }

  const permission = await Location.requestForegroundPermissionsAsync();
  if (permission.status !== 'granted') {
    throw new Error(
      'Izin lokasi ditolak. Aktifkan izin lokasi untuk mengambil koordinat.'
    );
  }

  let position: Location.LocationObject;
  try {
    position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
  } catch {
    throw new Error(
      'Koordinat lokasi saat ini tidak dapat diperoleh. Pastikan GPS aktif dan coba lagi.'
    );
  }

  const { latitude, longitude } = position.coords;
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new Error('Koordinat lokasi yang diterima tidak valid.');
  }
  let location = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;

  try {
    const addresses = await Location.reverseGeocodeAsync({
      latitude,
      longitude,
    });
    const address = addresses[0];
    if (address) {
      location =
        [address.street, address.district, address.city, address.region]
          .filter(Boolean)
          .join(', ') || location;
    }
  } catch {
    // Koordinat tetap tersedia jika reverse geocoding tidak berhasil.
  }

  return { latitude, longitude, location };
}
