
import { Stack, router, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { StatusBar } from 'react-native';

import { observeAuth } from '@/services/firebase-service';
import type { User } from 'firebase/auth';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const segments = useSegments();

  // Memantau status login Firebase
  useEffect(() => {
    const unsubscribe = observeAuth((currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });

    return unsubscribe;
  }, []);

  // Mengatur akses halaman berdasarkan status login
  useEffect(() => {
    if (!authReady) return;

    const currentRoute = segments[0];

    const isLoginPage = currentRoute === 'login';
    const isRegisterPage = currentRoute === 'register';

    if (!user) {
      // Pengguna belum login hanya boleh membuka login/register
      if (!isLoginPage && !isRegisterPage) {
        router.replace('/login');
      }
    } else {
      // Pengguna yang sudah login diarahkan ke Beranda
      // jika mencoba membuka login atau register
      if (isLoginPage || isRegisterPage || !currentRoute) {
        router.replace('/(tabs)');
      }
    }
  }, [user, authReady, segments]);

  // Splash screen menunggu status autentikasi diketahui
  useEffect(() => {
    if (authReady) {
      void SplashScreen.hideAsync();
    }
  }, [authReady]);

  if (!authReady) {
    return null;
  }

  return (
    <>
      <StatusBar barStyle="dark-content" />

      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="report-form" />
        <Stack.Screen name="report/[id]" />
        <Stack.Screen name="report/edit/[id]" />
      </Stack>
    </>
  );
}
