import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ReportCard } from '@/components/report-card';
import { subscribeReports } from '@/services/firebase-service';
import type { WasteReport } from '@/types/report';

export default function ReportsScreen() {
  const [reports, setReports] = useState<WasteReport[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(
    () =>
      subscribeReports(
        (items) => {
          setReports(items);
          setLoading(false);
        },
        (error) => {
          setLoading(false);
          Alert.alert('Data gagal dimuat', error.message);
        }
      ),
    []
  );

  const filtered = useMemo(() => {
    const query = search.toLowerCase().trim();
    if (!query) return reports;
    return reports.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query)
    );
  }, [reports, search]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Daftar laporan</Text>
        <Text style={styles.subtitle}>
          Temukan laporan penumpukan sampah di Indonesia.
        </Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Cari judul, kategori, atau lokasi"
          style={styles.search}
        />
      </View>
      {loading ? (
        <ActivityIndicator color="#16A34A" style={styles.loader} />
      ) : filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Tidak ada laporan</Text>
          <Text style={styles.emptyText}>
            Coba kata kunci lain atau tambah laporan baru.
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.reportId}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => <ReportCard report={item} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6FBF7' },
  header: { padding: 20, paddingBottom: 12 },
  title: { color: '#14532D', fontSize: 26, fontWeight: '800' },
  subtitle: { color: '#64748B', marginTop: 6 },
  search: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCFCE7',
    borderRadius: 14,
    padding: 14,
    marginTop: 16,
  },
  loader: { marginTop: 40 },
  list: { padding: 20, paddingTop: 8 },
  empty: { padding: 40, alignItems: 'center' },
  emptyTitle: { color: '#14532D', fontWeight: '700' },
  emptyText: { color: '#64748B', marginTop: 6, textAlign: 'center' },
});
