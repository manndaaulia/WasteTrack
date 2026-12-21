
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';

import {
  get,
  onValue,
  push,
  ref,
  remove,
  set,
  update,
} from 'firebase/database';

import { auth, database } from '@/config/firebase';

import {
  URGENCY_LEVELS,
  WASTE_CATEGORIES,
  type UrgencyLevel,
  type WasteReport,
  type WasteReportInput,
} from '@/types/report';

const reportsRef = ref(database, 'points');

function isValidCoordinate(latitude: number, longitude: number) {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
}

function validateCreateInput(input: WasteReportInput) {
  if (!input.userId?.trim()) {
    throw new Error('Pengguna belum login.');
  }

  if (!input.userName?.trim()) {
    throw new Error('Nama pelapor harus tersedia.');
  }

  if (!input.title?.trim()) {
    throw new Error('Judul laporan harus diisi.');
  }

  if (!input.description?.trim()) {
    throw new Error('Deskripsi laporan harus diisi.');
  }

  if (!WASTE_CATEGORIES.includes(input.category)) {
    throw new Error('Kategori sampah tidak valid.');
  }

  if (!input.location?.trim()) {
    throw new Error('Lokasi laporan harus diisi.');
  }

  if (!isValidCoordinate(input.latitude, input.longitude)) {
    throw new Error('Koordinat lokasi tidak valid.');
  }

  if (!URGENCY_LEVELS.includes(input.urgency)) {
    throw new Error('Tingkat urgensi tidak valid.');
  }
}

function toReport(
  id: string,
  data: Record<string, any>
): WasteReport {
  const urgency =
    typeof data.urgency === 'string' &&
    URGENCY_LEVELS.includes(data.urgency as UrgencyLevel)
      ? data.urgency as UrgencyLevel
      : 'Rendah';

  return {
    reportId: id,
    userId: String(data.userId ?? ''),
    userName: String(data.userName ?? ''),
    title: String(data.title ?? ''),
    description: String(data.description ?? ''),
    category: data.category as WasteReport['category'],
    latitude: Number(data.latitude ?? 0),
    longitude: Number(data.longitude ?? 0),
    location: String(data.location ?? ''),
    urgency,
    createdAt: Number(data.createdAt ?? 0),
    updatedAt: Number(data.updatedAt ?? 0),
  };
}

// LOGIN
export async function loginUser(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(
    auth,
    email,
    password
  );

  return credential.user;
}

// REGISTER
export async function registerUser(
  name: string,
  email: string,
  password: string
) {
  const credential = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );

  await updateProfile(credential.user, {
    displayName: name,
  });

  return credential.user;
}

// LOGOUT
export async function logoutUser() {
  await signOut(auth);
}

// MEMANTAU STATUS LOGIN
export function observeAuth(
  callback: (user: User | null) => void
) {
  return onAuthStateChanged(auth, callback);
}

// MENAMBAH LAPORAN
export async function createReport(input: WasteReportInput) {
  validateCreateInput(input);

  const user = auth.currentUser;

  if (!user || user.uid !== input.userId) {
    throw new Error(
      'Sesi pengguna tidak valid. Silakan login kembali.'
    );
  }

  const newReportRef = push(reportsRef);

  if (!newReportRef.key) {
    throw new Error('ID laporan gagal dibuat.');
  }

  const now = Date.now();

  const reportData: WasteReport = {
    ...input,
    reportId: newReportRef.key,
    createdAt: now,
    updatedAt: now,
  };

  await set(newReportRef, reportData);

  return newReportRef.key;
}

// MENGAMBIL SATU LAPORAN
export async function getReport(
  reportId: string
): Promise<WasteReport | null> {
  const reportSnapshot = await get(
    ref(database, `points/${reportId}`)
  );

  if (!reportSnapshot.exists()) {
    return null;
  }

  return toReport(reportSnapshot.key!, reportSnapshot.val());
}

// MEMPERBARUI LAPORAN
export async function updateReport(
  reportId: string,
  currentUserId: string,
  input: Partial<WasteReportInput>
) {
  const reportRef = ref(database, `points/${reportId}`);

  const snapshot = await get(reportRef);

  if (!snapshot.exists()) {
    throw new Error('Laporan tidak ditemukan.');
  }

  const oldData = snapshot.val();

  if (oldData.userId !== currentUserId) {
    throw new Error(
      'Anda hanya dapat mengubah laporan milik Anda.'
    );
  }

  if (
    input.latitude !== undefined &&
    input.longitude !== undefined &&
    !isValidCoordinate(input.latitude, input.longitude)
  ) {
    throw new Error('Koordinat lokasi tidak valid.');
  }

  if (
    input.urgency !== undefined &&
    !URGENCY_LEVELS.includes(input.urgency)
  ) {
    throw new Error('Tingkat urgensi tidak valid.');
  }

  if (
    input.category !== undefined &&
    !WASTE_CATEGORIES.includes(input.category)
  ) {
    throw new Error('Kategori sampah tidak valid.');
  }

  const updateData = Object.fromEntries(
    Object.entries(input).filter(
      ([, value]) => value !== undefined
    )
  );

  await update(reportRef, {
    ...updateData,
    updatedAt: Date.now(),
  });
}

// MENGHAPUS LAPORAN
export async function deleteReport(
  reportId: string,
  currentUserId: string
) {
  const reportRef = ref(database, `points/${reportId}`);

  const snapshot = await get(reportRef);

  if (!snapshot.exists()) {
    throw new Error('Laporan tidak ditemukan.');
  }

  if (snapshot.val().userId !== currentUserId) {
    throw new Error(
      'Anda hanya dapat menghapus laporan milik Anda.'
    );
  }

  await remove(reportRef);
}

// MENAMPILKAN DAN MEMANTAU DAFTAR LAPORAN
export function subscribeReports(
  onData: (reports: WasteReport[]) => void,
  onError: (error: Error) => void
) {
  return onValue(
    reportsRef,
    (snapshot) => {
      const reports: WasteReport[] = [];

      if (snapshot.exists()) {
        snapshot.forEach((child) => {
          reports.push(
            toReport(child.key!, child.val())
          );
        });
      }

      reports.sort(
        (a, b) => b.createdAt - a.createdAt
      );

      onData(reports);
    },
    (error) => {
      console.error('Gagal mengambil laporan:', error);
      onError(error);
    }
  );
}

// MENGAMBIL DAFTAR LAPORAN SEKALI
export async function getReportsOnce() {
  const snapshot = await get(reportsRef);

  const reports: WasteReport[] = [];

  if (snapshot.exists()) {
    snapshot.forEach((child) => {
      reports.push(
        toReport(child.key!, child.val())
      );
    });
  }

  reports.sort(
    (a, b) => b.createdAt - a.createdAt
  );

  return reports;
}
