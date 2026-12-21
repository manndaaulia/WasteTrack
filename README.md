# WasteTrack
Aplikasi Monitoring dan Pelaporan Lokasi Penumpukan Sampah di Seluruh Indonesia

## 1. Deskripsi Produk

WasteTrack merupakan aplikasi yang dikembangkan untuk membantu masyarakat melaporkan lokasi penumpukan sampah secara lebih terstruktur. Pengguna dapat mengisi informasi berupa judul laporan, deskripsi kondisi, kategori sampah, tingkat urgensi, serta koordinat lokasi yang diperoleh melalui GPS.

Data laporan disimpan menggunakan Firebase Realtime Database dan divisualisasikan dalam bentuk titik pada peta digital. Aplikasi ini diharapkan dapat membantu pemantauan persebaran lokasi penumpukan sampah serta menyediakan informasi awal yang dapat dimanfaatkan sebagai bahan pertimbangan penanganan oleh pihak terkait.

## 2. Komponen Pembangun Produk

| Komponen | Fungsi |
| React Native | Membangun antarmuka aplikasi |
| Expo | Mendukung proses pengembangan aplikasi |
| TypeScript | Bahasa pemrograman |
| Firebase Authentication | Mengelola registrasi dan login pengguna |
| Firebase Realtime Database | Menyimpan dan membaca data laporan |
| GPS | Mengambil koordinat lokasi laporan |
| LeafletJS | Membuat peta interaktif pada versi web |
| OpenStreetMap | Menyediakan peta dasar |
| React Native Maps | Menampilkan peta pada perangkat mobile |

## 3. Sumber Data

Sumber data yang digunakan dalam aplikasi WasteTrack meliputi:

1. **Data laporan pengguna**, yaitu judul, deskripsi, kategori sampah, dan tingkat urgensi yang dimasukkan melalui formulir.
2. **Data koordinat GPS**, yaitu latitude dan longitude yang diperoleh dari lokasi perangkat pengguna.
3. **OpenStreetMap**, digunakan sebagai sumber peta dasar untuk visualisasi lokasi pada versi web.
4. **Firebase Realtime Database**, digunakan sebagai media penyimpanan data laporan.

Referensi informasi permasalahan sampah:
- [Liputan6 – Masalah Sampah di Indonesia Belum Terkendali](https://www.liputan6.com/hot/read/5704909/masalah-sampah-di-indonesia-belum-terkendali-hasilkan-69-juta-ton-setiap-tahun)
- [Sistem Informasi Pengelolaan Sampah Nasional (SIPSN)](https://sampahnasional.kemenlh.go.id/)

## 4. Tangkapan Layar Komponen Penting Produk

### Halaman Login
<img width="198" height="228" alt="Screenshot 2026-12-21 195126" src="https://github.com/user-attachments/assets/693fba57-5c38-4141-9a85-b7ad006101bc" />


### Halaman Utama
<img width="212" height="226" alt="Screenshot 2026-12-21 193345" src="https://github.com/user-attachments/assets/cdafd0c9-3921-49eb-95f9-3a22558a96fd" />


### Formulir Laporan
<img width="212" height="241" alt="Screenshot 2026-12-21 193512" src="https://github.com/user-attachments/assets/b664580c-6aab-432b-ae3d-ae0fe2657df5" />



### Peta Persebaran Lokasi Sampah
Masukkan tangkapan layar peta yang menampilkan titik lokasi laporan di sini.
<img width="215" height="324" alt="Screenshot 2026-12-21 195017" src="https://github.com/user-attachments/assets/73c4a198-4582-4ba9-bdd2-a4cbc14224d4" />



## 5. Tujuan Pengembangan

WasteTrack dikembangkan untuk mempermudah pelaporan lokasi penumpukan sampah, memvisualisasikan persebaran laporan melalui peta digital, serta menyediakan informasi awal yang dapat mendukung pemantauan dan penentuan prioritas penanganan sampah.
