import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  URGENCY_COLORS,
  type WasteReport,
} from '@/types/report';

type Props = {
  report: WasteReport;
};

export function ReportCard({ report }: Props) {
  const date = new Date(report.createdAt).toLocaleDateString('id-ID');

  return (
    <Pressable
      onPress={() => router.push(`/report/${report.reportId}`)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.content}>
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
        <Text numberOfLines={1} style={styles.title}>
          {report.title}
        </Text>
        <Text numberOfLines={1} style={styles.location}>
          {report.location}
        </Text>
        <Text numberOfLines={1} style={styles.description}>
          {report.description}
        </Text>
        <Text numberOfLines={1} style={styles.meta}>
          {report.userName} · {report.latitude.toFixed(4)},{' '}
          {report.longitude.toFixed(4)}
        </Text>
        <Text style={styles.date}>{date}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  pressed: {
    opacity: 0.75,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  category: {
    color: '#16A34A',
    fontSize: 12,
    fontWeight: '700',
  },
  urgency: {
    alignSelf: 'flex-start',
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 4,
    marginTop: 6,
  },
  urgencyText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  title: {
    color: '#14532D',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 4,
  },
  location: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 5,
  },
  description: {
    color: '#475569',
    fontSize: 12,
    marginTop: 4,
  },
  meta: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 4,
  },
  date: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 6,
  },
});
