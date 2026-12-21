import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { User } from 'firebase/auth';

import { ReportForm } from '@/components/report-form';
import {
  getReport,
  observeAuth,
} from '@/services/firebase-service';
import type { WasteReport } from '@/types/report';

export default function EditReportScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [report, setReport] = useState<WasteReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(
    () =>
      observeAuth((nextUser) => {
        setUser(nextUser);
        if (!nextUser) {
          setLoading(false);
        }
      }),
    []
  );

  useEffect(() => {
    if (user === undefined) {
      return;
    }

    let active = true;
    if (!user) {
      return;
    }

    getReport(String(id))
      .then((item) => {
        if (!active) return;
        if (!item) {
          setReport(null);
        } else if (item.userId !== user.uid) {
          Alert.alert('Akses ditolak', 'Laporan ini bukan milik Anda.');
          setReport(null);
        } else {
          setReport(item);
        }
      })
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
  }, [id, user]);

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
        <Text style={styles.empty}>Laporan tidak dapat diedit.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Stack.Screen options={{ title: 'Edit laporan' }} />
      <ReportForm initialReport={report} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty: { color: '#64748B' },
});
