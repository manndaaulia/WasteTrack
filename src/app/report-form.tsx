import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ReportForm } from '@/components/report-form';

export default function CreateReportScreen() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Stack.Screen
        options={{ title: 'Tambah laporan sampah', headerShown: true }}
      />
      <ReportForm />
    </SafeAreaView>
  );
}
