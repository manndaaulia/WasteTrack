
export const WASTE_CATEGORIES = [
  'Sampah rumah tangga',
  'Sampah plastik',
  'Sampah organik',
  'Sampah konstruksi',
  'Sampah campuran',
  'Lainnya',
] as const;

export type WasteCategory = (typeof WASTE_CATEGORIES)[number];

export const URGENCY_LEVELS = [
  'Rendah',
  'Sedang',
  'Tinggi',
] as const;

export type UrgencyLevel = (typeof URGENCY_LEVELS)[number];

export const URGENCY_DESCRIPTIONS: Record<UrgencyLevel, string> = {
  Rendah:
    'Penumpukan sampah masih sedikit dan belum terlalu mengganggu lingkungan.',
  Sedang:
    'Sampah mulai menumpuk dan mengganggu aktivitas atau kebersihan lingkungan.',
  Tinggi:
    'Penumpukan sampah sudah parah dan berpotensi menimbulkan gangguan kesehatan atau lingkungan.',
};

export const URGENCY_COLORS: Record<UrgencyLevel, string> = {
  Rendah: '#16A34A',
  Sedang: '#EAB308',
  Tinggi: '#DC2626',
};

export type WasteReport = {
  reportId: string;
  userId: string;
  userName: string;
  title: string;
  description: string;
  category: WasteCategory;
  latitude: number;
  longitude: number;
  location: string;
  urgency: UrgencyLevel;
  createdAt: number;
  updatedAt: number;
};

export type WasteReportInput = Omit<
  WasteReport,
  'reportId' | 'createdAt' | 'updatedAt'
>;
