# WasteTrack

WasteTrack adalah aplikasi mobile berbasis Expo/React Native untuk monitoring dan pelaporan lokasi penumpukan sampah di seluruh Indonesia.

**Slogan:** Monitor, Report, Take Action.

## Teknologi

- Expo SDK 58
- React Native 0.88
- TypeScript 6
- Expo Router
- Firebase Authentication dan Firestore
- Expo Location
- React Native Maps
- LeafletJS untuk peta web

## Fitur

- Registrasi, login, identifikasi sesi, dan logout pengguna
- Dashboard ringkasan laporan
- Tambah laporan dengan judul, deskripsi, kategori, urgensi, dan lokasi GPS
- Peta persebaran laporan di Indonesia
- Pencarian daftar laporan
- Detail laporan dan peta mini
- Edit dan hapus laporan milik pengguna
- Validasi form, izin lokasi, dan error Firebase

## Struktur utama

- `src/app`: route dan halaman Expo Router
- `src/components`: komponen tampilan bersama
- `src/config`: konfigurasi Firebase
- `src/services`: autentikasi dan CRUD Firestore dalam satu service
- `src/types`: tipe data laporan
- `src/utils`: utilitas GPS

## Instalasi

```powershell
npm install
npx expo start
```

Untuk Android:

```powershell
npx expo start --android
```

Gunakan development build bila fitur native belum tersedia pada Expo Go:

```powershell
npx expo run:android
```

## Konfigurasi Firebase

Konfigurasi Firebase yang sudah tersedia pada proyek dipusatkan di:

`src/config/firebase.ts`

Konfigurasi tersebut berasal dari konfigurasi lama yang sudah ada pada proyek. Jangan menaruh service account/private key di aplikasi mobile. Pastikan Firebase Console memiliki:

1. Email/Password Authentication aktif.
2. Firestore Database aktif.
3. Firestore Rules membatasi perubahan laporan berdasarkan `request.auth.uid`.

Aturan yang dapat diterapkan tersedia pada `firestore.rules`.
Aturan tersebut membatasi edit/hapus laporan kepada pemilik `userId`.

Untuk menerapkan aturan ke proyek `pgpbl2026-95911`:

```powershell
npm install -g firebase-tools
firebase login
firebase deploy --project pgpbl2026-95911 --only firestore:rules
```

Perintah deploy hanya mengubah aturan Firebase. Perintah tersebut tidak mengubah konfigurasi aplikasi atau mengubah proyek Firebase.

Jika kredensial Firebase milik Anda berbeda dari konfigurasi lama, ganti nilai pada `firebaseConfig` di `src/config/firebase.ts`. Jangan mengubah nilai secara sembarangan tanpa kredensial resmi dari Firebase Console.

## Data dan pengujian

Aplikasi tidak menyimpan data laporan dummy permanen. Daftar akan kosong sampai laporan dibuat dan disimpan ke Firestore.

Peta, GPS, Auth, dan Firestore perlu diuji pada perangkat Android atau development build. Pada emulator, GPS mungkin memerlukan lokasi simulasi.

Peta web menggunakan LeafletJS. Peta Android menggunakan React Native Maps.

Realtime Database tidak digunakan oleh WasteTrack. Konfigurasi `databaseURL` tetap dipertahankan karena merupakan bagian dari konfigurasi Firebase asli, tetapi aplikasi tidak memanggil `getDatabase()`.
