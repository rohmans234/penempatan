import type { Kampus, Santri } from './types';

export const initialKampus: Kampus[] = [
  { id: 'c1', name: 'Kampus Pusat Putra', lokasi: 'Ponorogo, Jawa Timur', gender: 'putra', capacity: 200, quota: 50, status: 'active' },
  { id: 'c2', name: 'Kampus Pusat Putri', lokasi: 'Mantingan, Ngawi', gender: 'putri', capacity: 250, quota: 60, status: 'active' },
  { id: 'c3', name: 'Kampus Cabang 1 Putra', lokasi: 'Siman, Ponorogo', gender: 'putra', capacity: 150, quota: 40, status: 'active' },
  { id: 'c4', name: 'Kampus Cabang 2 Putri', lokasi: 'Widodaren, Ngawi', gender: 'putri', capacity: 180, quota: 45, status: 'active' },
  { id: 'c5', name: 'Kampus Baru Putra', lokasi: 'Banyuwangi, Jawa Timur', gender: 'putra', capacity: 100, quota: 0, status: 'inactive' },
];

const kotaAsal = ['Jakarta', 'Surabaya', 'Bandung', 'Medan', 'Makassar', 'Semarang', 'Palembang', 'Depok', 'Tangerang', 'Bekasi'];

export const initialSantri: Santri[] = [
  { id: 's001', name: 'Ahmad Abdullah', registrationNumber: '2024001', gender: 'putra', asalDaerah: 'Surabaya, Jawa Timur', score: 95, campusId: null },
  { id: 's002', name: 'Budi Santoso', registrationNumber: '2024002', gender: 'putra', asalDaerah: 'Jakarta Selatan, DKI Jakarta', score: 88, campusId: null },
  { id: 's003', name: 'Citra Lestari', registrationNumber: '2024003', gender: 'putri', asalDaerah: 'Bandung, Jawa Barat', score: 92, campusId: null },
  { id: 's004', name: 'Dewi Anggraini', registrationNumber: '2024004', gender: 'putri', asalDaerah: 'Medan, Sumatera Utara', score: 85, campusId: null },
  { id: 's005', name: 'Eko Prasetyo', registrationNumber: '2024005', gender: 'putra', asalDaerah: 'Semarang, Jawa Tengah', score: 78, campusId: null },
  { id: 's006', name: 'Fajar Nugroho', registrationNumber: '2024006', gender: 'putra', asalDaerah: 'Makassar, Sulawesi Selatan', score: 91, campusId: null },
  { id: 's007', name: 'Gita Permata', registrationNumber: '2024007', gender: 'putri', asalDaerah: 'Palembang, Sumatera Selatan', score: 89, campusId: null },
  { id: 's008', name: 'Hadi Wijoyo', registrationNumber: '2024008', gender: 'putra', asalDaerah: 'Yogyakarta, DIY', score: 82, campusId: null },
  { id: 's009', name: 'Indah Sari', registrationNumber: '2024009', gender: 'putri', asalDaerah: 'Denpasar, Bali', score: 95, campusId: null },
  { id: 's010', name: 'Joko Susilo', registrationNumber: '2024010', gender: 'putra', asalDaerah: 'Solo, Jawa Tengah', score: 89, campusId: null },
  { id: 's011', name: 'Kartika Chandra', registrationNumber: '2024011', gender: 'putri', asalDaerah: 'Pontianak, Kalimantan Barat', score: 79, campusId: null },
  { id: 's012', name: 'Lia Aminah', registrationNumber: '2024012', gender: 'putri', asalDaerah: 'Banjarmasin, Kalimantan Selatan', score: 98, campusId: null },
  { id: 's013', name: 'Muhammad Rizky', registrationNumber: '2024013', gender: 'putra', asalDaerah: 'Pekanbaru, Riau', score: 99, campusId: null },
  { id: 's014', name: 'Nurul Hidayah', registrationNumber: '2024014', gender: 'putri', asalDaerah: 'Samarinda, Kalimantan Timur', score: 88, campusId: null },
  { id: 's015', name: 'Omar Faruq', registrationNumber: '2024015', gender: 'putra', asalDaerah: 'Padang, Sumatera Barat', score: 87, campusId: null },
  ...Array.from({ length: 150 }, (_, i) => ({
    id: `s${16 + i}`,
    name: `Santri Putra ${i + 1}`,
    registrationNumber: `2024${String(16 + i).padStart(3, '0')}`,
    gender: 'putra' as const,
    asalDaerah: `${kotaAsal[i % kotaAsal.length]}, Indonesia`,
    score: Math.floor(Math.random() * (100 - 60 + 1)) + 60,
    campusId: null,
  })),
  ...Array.from({ length: 180 }, (_, i) => ({
    id: `s${166 + i}`,
    name: `Santri Putri ${i + 1}`,
    registrationNumber: `2024${String(166 + i).padStart(3, '0')}`,
    gender: 'putri' as const,
    asalDaerah: `${kotaAsal[i % kotaAsal.length]}, Indonesia`,
    score: Math.floor(Math.random() * (100 - 60 + 1)) + 60,
    campusId: null,
  })),
];
