
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ReportCard } from '@/components/report-card';
import { WasteTrackLogo } from '@/components/wastetrack-logo';
import {
  logoutUser,
  observeAuth,
  subscribeReports,
} from '@/services/firebase-service';
import type { WasteReport } from '@/types/report';
import type { User } from 'firebase/auth';

export default function DashboardScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [reports, setReports] = useState<WasteReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const unsubscribe = observeAuth(setUser);
    return unsubscribe;
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeReports(
      (items) => {
        setReports(items);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        Alert.alert('Data gagal dimuat', error.message);
      }
    );

    return unsubscribe;
  }, []);

  const userReports = reports.filter(
    (item) => item.userId === user?.uid
  );

  const performLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);

      // Keluar dari Firebase Authentication
      await logoutUser();

      // Kembali ke halaman login setelah logout berhasil
      router.replace('/login');
    } catch (error) {
      console.error('Logout gagal:', error);

      const message =
        error instanceof Error
          ? error.message
          : 'Silakan coba kembali.';

      Alert.alert('Logout gagal', message);
      setLoggingOut(false);
    }
  };

  const handleLogout = () => {
    if (loggingOut) return;

    // Konfirmasi khusus browser/web
    if (Platform.OS === 'web') {
      const confirmed = window.confirm(
        'Apakah kamu yakin ingin keluar dari WasteTrack?'
      );

      if (confirmed) {
        void performLogout();
      }

      return;
    }

    // Konfirmasi untuk Android/iOS
    Alert.alert(
      'Keluar',
      'Anda yakin ingin keluar dari WasteTrack?',
      [
        {
          text: 'Batal',
          style: 'cancel',
        },
        {
          text: 'Keluar',
          style: 'destructive',
          onPress: () => {
            void performLogout();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.top}>
          <WasteTrackLogo compact />

          <Pressable
            onPress={handleLogout}
            disabled={loggingOut}
            style={styles.logoutButton}
          >
            {loggingOut ? (
              <ActivityIndicator color="#DC2626" size="small" />
            ) : (
              <Text style={styles.logout}>Keluar</Text>
            )}
          </Pressable>
        </View>

        <Text style={styles.greeting}>
          Halo, {user?.displayName || 'Pelapor'}!
        </Text>

        <Text style={styles.subtitle}>
          Bersama pantau dan laporkan sampah di seluruh Indonesia.
        </Text>

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>
              {reports.length}
            </Text>
            <Text style={styles.summaryLabel}>
              Laporan seluruhnya
            </Text>
          </View>

          <View style={[styles.summaryCard, styles.userSummary]}>
            <Text style={styles.summaryNumber}>
              {userReports.length}
            </Text>
            <Text style={styles.summaryLabel}>
              Laporan Anda
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => router.push('/report-form')}
          style={styles.addButton}
        >
          <Text style={styles.addButtonText}>
            + Tambah laporan sampah
          </Text>
        </Pressable>

        <View style={styles.actions}>
          <Pressable
            onPress={() => router.push('/(tabs)/map')}
            style={styles.action}
          >
            <Text style={styles.actionText}>Lihat peta</Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/(tabs)/reports')}
            style={styles.action}
          >
            <Text style={styles.actionText}>Semua laporan</Text>
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>
          Laporan terbaru
        </Text>

        {loading ? (
          <ActivityIndicator color="#16A34A" />
        ) : reports.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>
              Belum ada laporan
            </Text>
            <Text style={styles.emptyText}>
              Tambahkan laporan pertama dari area Anda.
            </Text>
          </View>
        ) : (
          reports.slice(0, 5).map((report) => (
            <ReportCard
              key={report.reportId}
              report={report}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6FBF7',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logoutButton: {
    padding: 8,
  },
  logout: {
    color: '#DC2626',
    fontWeight: '700',
  },
  greeting: {
    color: '#14532D',
    fontSize: 26,
    fontWeight: '800',
    marginTop: 24,
  },
  subtitle: {
    color: '#64748B',
    marginTop: 6,
    lineHeight: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#16A34A',
    borderRadius: 18,
    padding: 18,
  },
  userSummary: {
    backgroundColor: '#0F766E',
  },
  summaryNumber: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
  },
  summaryLabel: {
    color: '#DCFCE7',
    fontSize: 12,
    marginTop: 4,
  },
  addButton: {
    backgroundColor: '#14532D',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 18,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  action: {
    flex: 1,
    backgroundColor: '#DCFCE7',
    borderRadius: 14,
    padding: 13,
    alignItems: 'center',
  },
  actionText: {
    color: '#166534',
    fontWeight: '700',
  },
  sectionTitle: {
    color: '#14532D',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 28,
    marginBottom: 12,
  },
  empty: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
  },
  emptyTitle: {
    color: '#14532D',
    fontWeight: '700',
  },
  emptyText: {
    color: '#64748B',
    marginTop: 6,
    textAlign: 'center',
  },
});
