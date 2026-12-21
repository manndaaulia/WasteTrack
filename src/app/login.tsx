
import { router } from 'expo-router';
import { FirebaseError } from 'firebase/app';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { WasteTrackLogo } from '@/components/wastetrack-logo';
import { loginUser } from '@/services/firebase-service';

function authMessage(error: unknown) {
  if (error instanceof FirebaseError) {
    if (
      error.code === 'auth/invalid-credential' ||
      error.code === 'auth/user-not-found' ||
      error.code === 'auth/wrong-password'
    ) {
      return 'Email atau password salah.';
    }

    if (error.code === 'auth/invalid-email') {
      return 'Format email tidak valid.';
    }

    if (error.code === 'auth/network-request-failed') {
      return 'Periksa koneksi internet Anda.';
    }
  }

  return error instanceof Error ? error.message : 'Login gagal.';
}

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Data belum lengkap', 'Isi email dan password.');
      return;
    }

    setLoading(true);

    try {
      await loginUser(email.trim(), password);
      router.replace('/(tabs)');
    } catch (error) {
      Alert.alert('Login gagal', authMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <WasteTrackLogo />
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Masuk ke WasteTrack</Text>

        <Text style={styles.subtitle}>
          Pantau dan laporkan penumpukan sampah di sekitar Anda.
        </Text>

        <Text style={styles.label}>Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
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

        <Pressable
          onPress={submit}
          disabled={loading}
          style={[styles.primary, loading && styles.disabled]}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.primaryText}>Masuk</Text>
          )}
        </Pressable>

        <Pressable onPress={() => router.push('/register')}>
          <Text style={styles.link}>
            Belum punya akun? Daftar sekarang
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0FDF4',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 26,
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
    marginBottom: 18,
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
