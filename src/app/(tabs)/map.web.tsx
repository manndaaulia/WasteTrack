
import 'leaflet/dist/leaflet.css';

import { router } from 'expo-router';
import type {
  LayerGroup as LeafletLayerGroup,
  Map as LeafletMap,
} from 'leaflet';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { subscribeReports } from '@/services/firebase-service';
import {
  URGENCY_COLORS,
  type WasteReport,
} from '@/types/report';

type LeafletModule = typeof import('leaflet');

// Posisi dan batas wilayah Indonesia
const INDONESIA_CENTER: [number, number] = [-2.5, 118];

const INDONESIA_BOUNDS: [[number, number], [number, number]] = [
  [-11.5, 93],
  [6.5, 143],
];

const INDONESIA_ZOOM = 5;

// Mengamankan data teks
function safeText(value: unknown): string {
  return String(value ?? '');
}

function escapeHtml(value: unknown): string {
  return safeText(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Memeriksa koordinat laporan di Indonesia
function isValidReport(report: WasteReport): boolean {
  const latitude = Number(report.latitude);
  const longitude = Number(report.longitude);

  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -11.5 &&
    latitude <= 6.5 &&
    longitude >= 93 &&
    longitude <= 143
  );
}

// Format tanggal Firebase Realtime Database
function formatDate(report: WasteReport): string {
  const timestamp = Number(report.createdAt);

  if (!Number.isFinite(timestamp) || timestamp <= 0) {
    return '-';
  }

  return new Date(timestamp).toLocaleString('id-ID');
}

// Warna berdasarkan tingkat urgensi
function getUrgencyColor(urgency: unknown): string {
  const colors = URGENCY_COLORS as Record<string, string>;

  return colors[safeText(urgency)] || '#64748B';
}

// Informasi popup marker
function createPopup(report: WasteReport): string {
  const reportId = escapeHtml(report.reportId);
  const title = escapeHtml(report.title || 'Laporan sampah');
  const category = escapeHtml(report.category || '-');
  const urgency = escapeHtml(report.urgency || '-');
  const description = escapeHtml(report.description || '-');
  const userName = escapeHtml(report.userName || '-');
  const location = escapeHtml(report.location || '-');
  const color = getUrgencyColor(report.urgency);

  const latitude = Number(report.latitude);
  const longitude = Number(report.longitude);

  return `
    <div style="
      min-width:220px;
      max-width:280px;
      font-family:Arial,sans-serif;
      color:#14532D;
      line-height:1.5;
    ">
      <strong style="font-size:15px;">
        ${title}
      </strong>

      <div style="margin-top:6px;color:#166534;">
        ${category}
      </div>

      <div style="margin-top:6px;color:${color};">
        <strong>Urgensi:</strong> ${urgency}
      </div>

      <div style="margin-top:6px;color:#475569;">
        ${description}
      </div>

      <div style="margin-top:8px;color:#64748B;">
        <strong>Pelapor:</strong> ${userName}
      </div>

      <div style="margin-top:4px;color:#64748B;">
        <strong>Lokasi:</strong> ${location}
      </div>

      <div style="margin-top:4px;color:#64748B;">
        <strong>Koordinat:</strong>
        ${latitude.toFixed(6)}, ${longitude.toFixed(6)}
      </div>

      <div style="margin-top:4px;color:#64748B;">
        <strong>Tanggal:</strong>
        ${escapeHtml(formatDate(report))}
      </div>

      <button
        data-report-id="${reportId}"
        style="
          margin-top:10px;
          border:0;
          border-radius:8px;
          background:#16A34A;
          color:white;
          padding:8px 12px;
          font-weight:bold;
          cursor:pointer;
        "
      >
        Lihat detail
      </button>
    </div>
  `;
}

// Menampilkan marker tanpa mengubah zoom peta
function updateLeafletMarkers(
  L: LeafletModule,
  layer: LeafletLayerGroup,
  reports: WasteReport[]
) {
  layer.clearLayers();

  const validReports = reports.filter(isValidReport);

  validReports.forEach((report) => {
    const latitude = Number(report.latitude);
    const longitude = Number(report.longitude);
    const color = getUrgencyColor(report.urgency);

    const marker = L.marker(
      [latitude, longitude],
      {
        icon: L.divIcon({
          className: 'wastetrack-marker',
          html: `
            <div style="
              width:22px;
              height:22px;
              border-radius:50% 50% 50% 0;
              background:${color};
              border:3px solid white;
              box-shadow:0 2px 6px rgba(15,23,42,.35);
              transform:rotate(-45deg);
            "></div>
          `,
          iconSize: [22, 22],
          iconAnchor: [11, 22],
          popupAnchor: [0, -22],
        }),
      }
    );

    marker.bindPopup(createPopup(report), {
      maxWidth: 300,
      minWidth: 240,
    });

    marker.addTo(layer);
  });
}

export default function MapWebScreen() {
  const mapContainerRef = useRef<HTMLElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const layerRef = useRef<LeafletLayerGroup | null>(null);
  const leafletRef = useRef<LeafletModule | null>(null);

  const [reports, setReports] = useState<WasteReport[]>([]);
  const [loading, setLoading] = useState(true);

  // Inisialisasi peta Leaflet
  useEffect(() => {
    let active = true;
    let resizeObserver: ResizeObserver | null = null;
    let mapContainer: HTMLElement | null = null;
    let detailClickListener: ((event: Event) => void) | null = null;

    const initializeMap = async () => {
      try {
        mapContainer = mapContainerRef.current;

        if (!mapContainer || !active) return;

        const leaflet = await import('leaflet');
        const L = leaflet.default as unknown as LeafletModule;

        if (!active) return;

        const map = L.map(mapContainer, {
          zoomControl: true,
          attributionControl: true,
          minZoom: 4,
          maxZoom: 18,
          maxBounds: L.latLngBounds(
            INDONESIA_BOUNDS[0],
            INDONESIA_BOUNDS[1]
          ),
          maxBoundsViscosity: 1.0,
        });

        // Selalu mulai dari wilayah Indonesia
        map.setView(INDONESIA_CENTER, INDONESIA_ZOOM);

        L.tileLayer(
          'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
          {
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
            maxZoom: 19,
          }
        ).addTo(map);

        const layer = L.layerGroup().addTo(map);

        mapRef.current = map;
        layerRef.current = layer;
        leafletRef.current = L;

        // Tombol lihat detail pada popup
        detailClickListener = (event: Event) => {
          const target = event.target;

          if (!(target instanceof HTMLElement)) return;

          const button = target.closest(
            'button[data-report-id]'
          ) as HTMLButtonElement | null;

          const reportId = button?.dataset.reportId;

          if (reportId) {
            router.push(
              `/report/${encodeURIComponent(reportId)}`
            );
          }
        };

        mapContainer.addEventListener(
          'click',
          detailClickListener
        );

        // Memastikan ukuran peta sesuai layar
        map.invalidateSize();

        if (typeof ResizeObserver !== 'undefined') {
          resizeObserver = new ResizeObserver(() => {
            map.invalidateSize();
          });

          resizeObserver.observe(mapContainer);
        }

        // Tampilkan marker awal tanpa mengubah posisi peta
        updateLeafletMarkers(L, layer, reports);
      } catch (error) {
        console.error('Gagal menginisialisasi Leaflet:', error);
      }
    };

    void initializeMap();

    return () => {
      active = false;

      if (mapContainer && detailClickListener) {
        mapContainer.removeEventListener(
          'click',
          detailClickListener
        );
      }

      resizeObserver?.disconnect();

      mapRef.current?.remove();

      mapRef.current = null;
      layerRef.current = null;
      leafletRef.current = null;
    };
  }, []);

  // Mengambil laporan dari Firebase Realtime Database
  useEffect(() => {
    const unsubscribe = subscribeReports(
      (items) => {
        setReports(Array.isArray(items) ? items : []);
        setLoading(false);
      },
      (error) => {
        console.error('Gagal mengambil laporan:', error);
        setLoading(false);
        console.error(error.message);
      }
    );

    return () => {
      unsubscribe();
    };
  }, []);

  // Memperbarui marker ketika data berubah
  // Tidak mengubah zoom atau posisi peta
  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    const L = leafletRef.current;

    if (map && layer && L) {
      updateLeafletMarkers(L, layer, reports);
    }
  }, [reports]);

  const validReports = reports.filter(isValidReport);

  return (
    <SafeAreaView style={styles.container}>
      <View
        ref={(node) => {
          mapContainerRef.current =
            node as unknown as HTMLElement | null;
        }}
        style={styles.map}
      />

      {/* Header peta */}
      <View style={styles.header}>
        <Text style={styles.title}>
          Peta persebaran sampah
        </Text>

        <Text style={styles.subtitle}>
          {validReports.length} laporan tersimpan
        </Text>
      </View>

      {/* Legenda urgensi */}
      <View style={styles.legend}>
        <Text style={styles.legendTitle}>
          Tingkat urgensi
        </Text>

        <View style={styles.legendItem}>
          <View
            style={[styles.dot, { backgroundColor: '#16A34A' }]}
          />
          <Text style={styles.legendText}>Rendah</Text>
        </View>

        <View style={styles.legendItem}>
          <View
            style={[styles.dot, { backgroundColor: '#EAB308' }]}
          />
          <Text style={styles.legendText}>Sedang</Text>
        </View>

        <View style={styles.legendItem}>
          <View
            style={[styles.dot, { backgroundColor: '#DC2626' }]}
          />
          <Text style={styles.legendText}>Tinggi</Text>
        </View>
      </View>

      {/* Loading */}
      {loading && (
        <View style={styles.loading}>
          <ActivityIndicator
            color="#16A34A"
            size="large"
          />

          <Text style={styles.loadingText}>
            Memuat data laporan...
          </Text>
        </View>
      )}

      {/* Belum ada laporan */}
      {!loading && validReports.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            Belum ada laporan dengan koordinat Indonesia yang valid.
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6FBF7',
  },

  map: {
    flex: 1,
    minHeight: 320,
  },

  header: {
    position: 'absolute',
    top: 54,
    left: 20,
    right: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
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

  legend: {
    position: 'absolute',
    bottom: 25,
    left: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    gap: 8,
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },

  legendTitle: {
    color: '#14532D',
    fontWeight: '800',
    marginBottom: 2,
  },

  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  dot: {
    width: 11,
    height: 11,
    borderRadius: 6,
  },

  legendText: {
    color: '#475569',
    fontSize: 12,
  },

  loading: {
    position: 'absolute',
    alignSelf: 'center',
    top: '45%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },

  loadingText: {
    color: '#475569',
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
    textAlign: 'center',
  },
});
