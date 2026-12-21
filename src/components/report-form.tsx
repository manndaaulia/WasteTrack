import { router } from 'expo-router';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { auth } from '@/config/firebase';
import {
  createReport,
  updateReport,
} from '@/services/firebase-service';
import {
  URGENCY_COLORS,
  URGENCY_DESCRIPTIONS,
  URGENCY_LEVELS,
  WASTE_CATEGORIES,
  type UrgencyLevel,
  type WasteReport,
  type WasteReportInput,
} from '@/types/report';
import { getCurrentLocation } from '@/utils/location';

type Props = {
  initialReport?: WasteReport;
};

function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : 'Terjadi kesalahan. Periksa koneksi internet dan coba lagi.';
}

export function ReportForm({ initialReport }: Props) {
  const savingRef = useRef(false);
  const [title, setTitle] = useState(initialReport?.title ?? '');
  const [description, setDescription] = useState(
    initialReport?.description ?? ''
  );
  const [category, setCategory] = useState<WasteReport['category']>(
    initialReport?.category ?? WASTE_CATEGORIES[0]
  );
  const [urgency, setUrgency] = useState<UrgencyLevel | ''>(
    initialReport?.urgency ?? ''
  );
  const [latitude, setLatitude] = useState(
    initialReport ? String(initialReport.latitude) : ''
  );
  const [longitude, setLongitude] = useState(
    initialReport ? String(initialReport.longitude) : ''
  );
  const [location, setLocation] = useState(initialReport?.location ?? '');
  const [loading, setLoading] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);

  const takeLocation = async () => {
    if (gettingLocation) return;
    setGettingLocation(true);

    try {
      const current = await getCurrentLocation();
      setLatitude(String(current.latitude));
      setLongitude(String(current.longitude));
      setLocation(current.location);
    } catch (error) {
      Alert.alert('Lokasi gagal diambil', errorMessage(error));
    } finally {
      setGettingLocation(false);
    }
  };

  const saveReport = async () => {
    if (savingRef.current) return;

    const user = auth.currentUser;
    if (!user) {
      Alert.alert('Sesi berakhir', 'Silakan login kembali.');
      return;
    }

    if (
      !title.trim() ||
      !description.trim() ||
      !location.trim() ||
      !urgency
    ) {
      Alert.alert(
        'Data belum lengkap',
        'Isi judul, deskripsi, lokasi, dan tingkat urgensi.'
      );
      return;
    }

    if (!latitude.trim() || !longitude.trim()) {
      Alert.alert(
        'Koordinat belum tersedia',
        'Ambil lokasi GPS atau isi latitude dan longitude.'
      );
      return;
    }

    const lat = Number(latitude);
    const lng = Number(longitude);
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      Alert.alert(
        'Koordinat tidak valid',
        'Periksa kembali latitude dan longitude.'
      );
      return;
    }

    savingRef.current = true;
    setLoading(true);

    try {
      const input: WasteReportInput = {
        userId: user.uid,
        userName: user.displayName || user.email || 'Pelapor WasteTrack',
        title: title.trim(),
        description: description.trim(),
        category,
        latitude: lat,
        longitude: lng,
        location: location.trim(),
        urgency,
      };

      if (initialReport) {
        await updateReport(initialReport.reportId, user.uid, input);
      } else {
        await createReport(input);
      }

      Alert.alert(
        initialReport
          ? 'Laporan Berhasil Diperbarui!'
          : 'Laporan Berhasil Disimpan!',
        initialReport
          ? 'Perubahan laporan berhasil disimpan.'
          : 'Laporan penumpukan sampah berhasil disimpan. Terima kasih telah berkontribusi menjaga lingkungan.',
        [
          {
            text: 'OK',
            onPress: () => router.replace('/(tabs)/reports'),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        'Laporan belum berhasil disimpan',
        errorMessage(error)
      );
    } finally {
      savingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.label}>Judul laporan</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Contoh: Penumpukan sampah di jalan utama"
        style={styles.input}
      />

      <Text style={styles.label}>Deskripsi kondisi</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Jelaskan kondisi, ukuran area, dan risiko"
        multiline
        style={[styles.input, styles.textarea]}
      />

      <Text style={styles.label}>Kategori sampah</Text>
      <View style={styles.options}>
        {WASTE_CATEGORIES.map((item) => (
          <Pressable
            key={item}
            onPress={() => setCategory(item)}
            style={[
              styles.option,
              item === category && styles.optionSelected,
            ]}
          >
            <Text
              style={[
                styles.optionText,
                item === category && styles.optionTextSelected,
              ]}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Tingkat urgensi penanganan</Text>
      <View style={styles.urgencyList}>
        {URGENCY_LEVELS.map((item) => {
          const selected = item === urgency;
          return (
            <Pressable
              key={item}
              onPress={() => setUrgency(item)}
              style={[
                styles.urgencyOption,
                selected && {
                  borderColor: URGENCY_COLORS[item],
                  backgroundColor: `${URGENCY_COLORS[item]}14`,
                },
              ]}
            >
              <View
                style={[
                  styles.urgencyDot,
                  { backgroundColor: URGENCY_COLORS[item] },
                ]}
              />
              <View style={styles.urgencyTextContainer}>
                <Text style={styles.urgencyTitle}>{item}</Text>
                <Text style={styles.urgencyDescription}>
                  {URGENCY_DESCRIPTIONS[item]}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.label}>Lokasi GPS</Text>
      <Pressable
        onPress={takeLocation}
        disabled={gettingLocation}
        style={[styles.locationButton, gettingLocation && styles.disabled]}
      >
        {gettingLocation ? (
          <ActivityIndicator color="#16A34A" />
        ) : (
          <Text style={styles.locationButtonText}>
            Ambil lokasi terkini
          </Text>
        )}
      </Pressable>

      <View style={styles.coords}>
        <TextInput
          value={latitude}
          onChangeText={setLatitude}
          keyboardType="decimal-pad"
          placeholder="Latitude"
          style={[styles.input, styles.coordInput]}
        />
        <TextInput
          value={longitude}
          onChangeText={setLongitude}
          keyboardType="decimal-pad"
          placeholder="Longitude"
          style={[styles.input, styles.coordInput]}
        />
      </View>

      <Text style={styles.label}>Lokasi laporan</Text>
      <TextInput
        value={location}
        onChangeText={setLocation}
        placeholder="Nama lokasi atau alamat"
        style={styles.input}
      />

      <Pressable
        onPress={() => void saveReport()}
        disabled={loading}
        style={[styles.saveButton, loading && styles.disabled]}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.saveButtonText}>
            {initialReport ? 'Simpan perubahan' : 'Simpan laporan'}
          </Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6FBF7' },
  content: { padding: 20, paddingBottom: 48 },
  label: {
    color: '#14532D',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1FAE5',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: '#0F172A',
  },
  textarea: { height: 112, textAlignVertical: 'top' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: {
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  optionSelected: { backgroundColor: '#16A34A', borderColor: '#16A34A' },
  optionText: { color: '#166534', fontSize: 12 },
  optionTextSelected: { color: '#FFFFFF', fontWeight: '700' },
  urgencyList: { gap: 10 },
  urgencyOption: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1FAE5',
    borderRadius: 14,
    padding: 14,
  },
  urgencyDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginTop: 3,
  },
  urgencyTextContainer: { flex: 1, marginLeft: 12 },
  urgencyTitle: { color: '#14532D', fontWeight: '700' },
  urgencyDescription: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  locationButton: {
    backgroundColor: '#DCFCE7',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
  },
  locationButtonText: { color: '#166534', fontWeight: '700' },
  coords: { flexDirection: 'row', gap: 10, marginTop: 10 },
  coordInput: { flex: 1 },
  saveButton: {
    backgroundColor: '#16A34A',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginTop: 28,
  },
  disabled: { opacity: 0.6 },
  saveButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
