
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, { Callout, Marker } from 'react-native-maps';

import { subscribeReports } from '@/services/firebase-service';
import {
  URGENCY_COLORS,
  type WasteReport,
} from '@/types/report';
import { getCurrentLocation } from '@/utils/location';

// Posisi awal peta: seluruh wilayah Indonesia
const INDONESIA_REGION = {
  latitude: -2.5,
  longitude: 118,
  latitudeDelta: 26,
  longitudeDelta: 26,
};

// Memastikan koordinat laporan berada di Indonesia
function isValidReport(report: WasteReport) {
  const latitude = Number(report.latitude);
  const longitude = Number(report.longitude);

  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -11 &&
    latitude <= 6 &&
    longitude >= 94 &&
    longitude <= 142
  );
}

// Format tanggal dari Firebase Realtime Database
function formatDate(report: WasteReport) {
  return report.createdAt
    ? new Date(report.createdAt).toLocaleDateString('id-ID')
    : '-';
}

export default function MapScreen() {
  const mapRef = useRef<MapView>(null);

  const [reports, setReports] = useState<WasteReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [gettingLocation, setGettingLocation] = useState(false);

  // Mengambil laporan dengan koordinat valid di Indonesia
  const validReports = useMemo(
    () => reports.filter(isValidReport),
    [reports]
  );

  // Memantau data laporan dari Firebase
  useEffect(() => {
    const unsubscribe = subscribeReports(
      (items) => {
        setReports(items);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        Alert.alert('Peta gagal dimuat', error.message);
      }
    );

    return unsubscribe;
  }, []);

  // Mengembalikan peta ke tampilan seluruh Indonesia
  useEffect(() => {
    mapRef.current?.animateToRegion(
      INDONESIA_REGION,
      600
    );
  }, [validReports]);

  // Tombol untuk menuju lokasi pengguna
  const goToUser = async () => {
    if (gettingLocation) return;

    try {
      setGettingLocation(true);

      const location = await getCurrentLocation();

      mapRef.current?.animateToRegion(
        {
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.08,
          longitudeDelta: 0.08,
        },
        800
      );
    } catch (error) {
      Alert.alert(
        'Lokasi gagal diambil',
        error instanceof Error
          ? error.message
          : 'Tidak dapat mengambil lokasi saat ini.'
      );
    } finally {
      setGettingLocation(false);
    }
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={INDONESIA_REGION}
        minZoomLevel={4}
        maxZoomLevel={18}
      >
        {validReports.map((report) => (
          <Marker
            key={report.reportId}
            coordinate={{
              latitude: Number(report.latitude),
              longitude: Number(report.longitude),
            }}
            pinColor={URGENCY_COLORS[report.urgency]}
            onCalloutPress={() =>
              router.push(`/report/${report.reportId}`)
            }
          >
            <Callout>
              <View style={styles.callout}>
                <Text style={styles.calloutTitle}>
                  {report.title}
                </Text>

                <Text style={styles.calloutText}>
                  {report.category}
                </Text>

                <Text
                  style={[
                    styles.calloutText,
                    {
                      color: URGENCY_COLORS[report.urgency],
                      fontWeight: '700',
                    },
                  ]}
                >
                  Urgensi: {report.urgency}
                </Text>

                <Text
                  numberOfLines={3}
                  style={styles.calloutText}
                >
                  {report.description}
                </Text>

                <Text style={styles.calloutText}>
                  Pelapor: {report.userName}
                </Text>

                <Text style={styles.calloutText}>
                  Lokasi: {report.location}
                </Text>

                <Text style={styles.calloutText}>
                  Koordinat: {Number(report.latitude).toFixed(6)},{' '}
                  {Number(report.longitude).toFixed(6)}
                </Text>

                <Text style={styles.calloutText}>
                  Tanggal: {formatDate(report)}
                </Text>

                <Text style={styles.calloutLink}>
                  Lihat detail
                </Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

      {/* Informasi peta */}
      <View style={styles.header}>
        <Text style={styles.title}>
          Peta persebaran sampah
        </Text>

        <Text style={styles.subtitle}>
          {validReports.length} laporan tersimpan
        </Text>
      </View>

      {/* Tombol lokasi pengguna */}
      <Pressable
        onPress={goToUser}
        disabled={gettingLocation}
        style={styles.locationButton}
      >
        {gettingLocation ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.locationButtonText}>
            Lokasi saya
          </Text>
        )}
      </Pressable>

      {/* Indikator loading */}
      {loading && (
        <View style={styles.loading}>
          <ActivityIndicator color="#16A34A" />
          <Text style={styles.loadingText}>
            Memuat laporan...
          </Text>
        </View>
      )}

      {/* Jika belum ada laporan */}
      {!loading && validReports.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            Belum ada laporan pada peta.
          </Text>
        </View>
      )}

      {/* Legenda tingkat urgensi */}
      <View style={styles.legend}>
        <Text style={styles.legendTitle}>
          Tingkat urgensi
        </Text>

        {(['Rendah', 'Sedang', 'Tinggi'] as const).map(
          (urgency) => (
            <View key={urgency} style={styles.legendItem}>
              <View
                style={[
                  styles.legendDot,
                  {
                    backgroundColor: URGENCY_COLORS[urgency],
                  },
                ]}
              />

              <Text style={styles.legendText}>
                {urgency}
              </Text>
            </View>
          )
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6FBF7',
  },
  map: {
    flex: 1,
  },
  header: {
    position: 'absolute',
    top: 54,
    left: 20,
    right: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    elevation: 4,
  },
  title: {
    color: '#14532D',
    fontSize: 20,
    fontWeight: '800',
  },
  subtitle: {
    color: '#64748B',
    marginTop: 4,
  },
  locationButton: {
    position: 'absolute',
    right: 20,
    bottom: 28,
    backgroundColor: '#16A34A',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 14,
    elevation: 4,
  },
  locationButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  callout: {
    width: 230,
    padding: 6,
  },
  calloutTitle: {
    color: '#14532D',
    fontWeight: '800',
    fontSize: 14,
  },
  calloutText: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 4,
  },
  calloutLink: {
    color: '#16A34A',
    fontWeight: '700',
    marginTop: 8,
  },
  loading: {
    position: 'absolute',
    alignSelf: 'center',
    top: '45%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
  },
  loadingText: {
    color: '#64748B',
    marginTop: 6,
    fontSize: 12,
  },
  empty: {
    position: 'absolute',
    alignSelf: 'center',
    top: '45%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
  },
  emptyText: {
    color: '#64748B',
  },
  legend: {
    position: 'absolute',
    left: 16,
    bottom: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    elevation: 4,
  },
  legendTitle: {
    color: '#14532D',
    fontWeight: '800',
    marginBottom: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  legendText: {
    color: '#64748B',
    fontSize: 12,
  },
});
