
import { router } from 'expo-router';
import { FirebaseError } from 'firebase/app';
import { useState } from 'react';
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
import { SafeAreaView } from 'react-native-safe-area-context';

import { WasteTrackLogo } from '@/components/wastetrack-logo';
import { registerUser } from '@/services/firebase-service';

function authMessage(error: unknown) {
  if (error instanceof FirebaseError) {
    if (error.code === 'auth/email-already-in-use') {
      return 'Email sudah digunakan. Silakan login atau gunakan email lain.';
    }

    if (error.code === 'auth/weak-password') {
      return 'Password terlalu lemah. Gunakan minimal 6 karakter.';
    }

    if (error.code === 'auth/invalid-email') {
      return 'Format email tidak valid.';
    }

    if (error.code === 'auth/operation-not-allowed') {
      return 'Aktifkan Email/Password di Firebase Authentication.';
    }

    if (error.code === 'auth/network-request-failed') {
      return 'Periksa koneksi internet Anda.';
    }
  }

  return error instanceof Error ? error.message : 'Pendaftaran gagal.';
}

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!name.trim() || !email.trim() || !password || !confirmation) {
      Alert.alert('Data belum lengkap', 'Isi seluruh kolom.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert('Email tidak valid', 'Gunakan format nama@email.com.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Password tidak valid', 'Minimal 6 karakter.');
      return;
    }

    if (password !== confirmation) {
      Alert.alert('Password berbeda', 'Konfirmasi password harus sama.');
      return;
    }

    setLoading(true);

    try {
      await registerUser(name.trim(), email.trim(), password);
      router.replace('/(tabs)');
    } catch (error) {
      Alert.alert('Pendaftaran gagal', authMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.logo}>
          <WasteTrackLogo compact />
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Buat akun baru</Text>

          <Text style={styles.subtitle}>
            Bergabung untuk melaporkan lokasi penumpukan sampah.
          </Text>

          <Text style={styles.label}>Nama lengkap</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            placeholder="Nama lengkap"
            style={styles.input}
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="nama@email.com"
            style={styles.input}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="Minimal 6 karakter"
            style={styles.input}
          />

          <Text style={styles.label}>Konfirmasi password</Text>
          <TextInput
            value={confirmation}
            onChangeText={setConfirmation}
            secureTextEntry
            placeholder="Ulangi password"
            style={styles.input}
          />

          <Pressable
            onPress={submit}
            disabled={loading}
            style={[styles.primary, loading && styles.disabled]}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryText}>Daftar</Text>
            )}
          </Pressable>

          <Pressable onPress={() => router.replace('/login')}>
            <Text style={styles.link}>Sudah punya akun? Masuk</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0FDF4',
  },
  content: {
    padding: 20,
  },
  logo: {
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  title: {
    color: '#14532D',
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    color: '#64748B',
    marginTop: 8,
    marginBottom: 12,
  },
  label: {
    color: '#14532D',
    fontWeight: '700',
    marginTop: 12,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#D1FAE5',
    borderRadius: 14,
    padding: 14,
    marginTop: 7,
  },
  primary: {
    backgroundColor: '#16A34A',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  disabled: {
    opacity: 0.6,
  },
  primaryText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  link: {
    color: '#16A34A',
    textAlign: 'center',
    marginTop: 18,
    fontWeight: '700',
  },
});
