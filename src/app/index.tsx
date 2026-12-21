
import { router } from 'expo-router';
import type { User } from 'firebase/auth';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { WasteTrackLogo } from '@/components/wastetrack-logo';
import { observeAuth } from '@/services/firebase-service';

export default function SplashScreen() {
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const unsubscribe = observeAuth((user: User | null) => {
      setChecking(false);

      router.replace(user ? '/(tabs)' : '/login');
    });

    return unsubscribe;
  }, []);

  return (
    <View style={styles.container}>
      <WasteTrackLogo />

      {checking && (
        <ActivityIndicator
          color="#16A34A"
          style={styles.loader}
          size="large"
        />
      )}

      <Text style={styles.caption}>
        Aplikasi monitoring sampah Indonesia
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0FDF4',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28,
  },
  loader: {
    marginTop: 36,
  },
  caption: {
    color: '#4D7C61',
    fontSize: 13,
    marginTop: 18,
  },
});
