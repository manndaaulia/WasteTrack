
import { router, Stack, useLocalSearchParams } from 'expo-router';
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

import { ReportMiniMap } from '@/components/report-mini-map';
import {
  deleteReport,
  getReport,
  observeAuth,
} from '@/services/firebase-service';
import {
  URGENCY_COLORS,
  type WasteReport,
} from '@/types/report';
import type { User } from 'firebase/auth';

export default function ReportDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [user, setUser] = useState<User | null>(null);
  const [report, setReport] = useState<WasteReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => observeAuth(setUser), []);

  useEffect(() => {
    let active = true;
    getReport(String(id))
      .then((item) => active && setReport(item))
      .catch((error) =>
        Alert.alert(
          'Laporan gagal dimuat',
          error instanceof Error ? error.message : 'Coba lagi.'
        )
      )
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  const confirmDelete = () =>
    new Promise<boolean>((resolve) => {
      if (Platform.OS === 'web') {
        resolve(
          globalThis.confirm(
            'Hapus laporan? Laporan yang dihapus tidak dapat dikembalikan.'
          )
        );
        return;
      }

      Alert.alert(
        'Hapus laporan?',
        'Laporan yang dihapus tidak dapat dikembalikan.',
        [
          {
            text: 'Batal',
            style: 'cancel',
            onPress: () => resolve(false),
          },
          {
            text: 'Hapus',
            style: 'destructive',
            onPress: () => resolve(true),
          },
        ],
        {
          cancelable: true,
          onDismiss: () => resolve(false),
        }
      );
    });

  const remove = async () => {
    if (!report || !user || deleting) {
      return;
    }

    const confirmed = await confirmDelete();
    if (!confirmed) {
      return;
    }

    setDeleting(true);
    try {
      await deleteReport(report.reportId, user.uid);

      if (Platform.OS === 'web') {
        globalThis.alert('Laporan berhasil dihapus.');
      } else {
        Alert.alert('Berhasil', 'Laporan berhasil dihapus.');
      }
      router.replace('/(tabs)/reports');
    } catch (error) {
      Alert.alert(
        'Hapus gagal',
        error instanceof Error
          ? error.message
          : 'Laporan gagal dihapus. Coba lagi.'
      );
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#16A34A" />
      </View>
    );
  }
  if (!report) {
    return (
      <View style={styles.center}>
        <Text style={styles.empty}>Laporan tidak ditemukan.</Text>
      </View>
    );
  }

  const date = report.createdAt
  ? new Date(report.createdAt).toLocaleDateString('id-ID')
  : '-';
  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ title: 'Detail laporan' }} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.category}>{report.category}</Text>
        <View
          style={[
            styles.urgency,
            { backgroundColor: URGENCY_COLORS[report.urgency] },
          ]}
        >
          <Text style={styles.urgencyText}>
            Urgensi {report.urgency}
          </Text>
        </View>
        <Text style={styles.title}>{report.title}</Text>
        <Text style={styles.description}>{report.description}</Text>

        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Pelapor</Text>
          <Text style={styles.infoValue}>{report.userName}</Text>
          <Text style={styles.infoLabel}>Tanggal</Text>
          <Text style={styles.infoValue}>{date}</Text>
          <Text style={styles.infoLabel}>Lokasi</Text>
          <Text style={styles.infoValue}>{report.location}</Text>
          <Text style={styles.infoLabel}>Koordinat</Text>
          <Text style={styles.infoValue}>
            {report.latitude.toFixed(6)}, {report.longitude.toFixed(6)}
          </Text>
        </View>

        <ReportMiniMap
          latitude={report.latitude}
          longitude={report.longitude}
        />

        {user?.uid === report.userId && (
          <View style={styles.actions}>
            <Pressable
              onPress={() =>
                router.push(`/report/edit/${report.reportId}`)
              }
              style={[styles.action, styles.edit]}
            >
              <Text style={styles.actionText}>Edit laporan</Text>
            </Pressable>
            <Pressable
              onPress={remove}
              disabled={deleting}
              style={[
                styles.action,
                styles.delete,
                deleting && styles.disabled,
              ]}
            >
              {deleting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.actionText}>Hapus</Text>
              )}
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6FBF7' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 20, paddingBottom: 48 },
  category: {
    color: '#16A34A',
    fontWeight: '700',
    marginTop: 18,
  },
  urgency: {
    alignSelf: 'flex-start',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginTop: 8,
  },
  urgencyText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  title: {
    color: '#14532D',
    fontSize: 26,
    fontWeight: '800',
    marginTop: 6,
  },
  description: { color: '#475569', lineHeight: 22, marginTop: 12 },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginTop: 20,
  },
  infoLabel: { color: '#94A3B8', fontSize: 12, marginTop: 10 },
  infoValue: { color: '#14532D', fontWeight: '600', marginTop: 3 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 22 },
  action: {
    flex: 1,
    borderRadius: 14,
    padding: 15,
    alignItems: 'center',
  },
  edit: { backgroundColor: '#16A34A' },
  delete: { backgroundColor: '#DC2626' },
  disabled: { opacity: 0.6 },
  actionText: { color: '#FFFFFF', fontWeight: '700' },
  empty: { color: '#64748B' },
});
