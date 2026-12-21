
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: 'AIzaSyCAdkYCCFeom2j0W982KZwdjchjzqDxcWI',
  authDomain: 'pgpbl2026-95911.firebaseapp.com',
  databaseURL: 'https://pgpbl2026-95911-default-rtdb.firebaseio.com',
  projectId: 'pgpbl2026-95911',
  storageBucket: 'pgpbl2026-95911.firebasestorage.app',
  messagingSenderId: '248606079953',
  appId: '1:248606079953:web:b27202a494fb5ba8597ef0',
  measurementId: 'G-7D53VNX107',
};

export const firebaseApp =
  getApps().length > 0
    ? getApp()
    : initializeApp(firebaseConfig);

export const auth = getAuth(firebaseApp);
export const database = getDatabase(firebaseApp);
