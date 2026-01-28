import type { Kulliyah, Santri } from './types';

export const initialKulliyat: Kulliyah[] = [
  { id: 'c1', name: 'Kulliyah Pusat Putra', gender: 'putra', capacity: 200, quota: 50, status: 'active' },
  { id: 'c2', name: 'Kulliyah Pusat Putri', gender: 'putri', capacity: 250, quota: 60, status: 'active' },
  { id: 'c3', name: 'Kulliyah Cabang 1 Putra', gender: 'putra', capacity: 150, quota: 40, status: 'active' },
  { id: 'c4', name: 'Kulliyah Cabang 2 Putri', gender: 'putri', capacity: 180, quota: 45, status: 'active' },
  { id: 'c5', name: 'Kulliyah Baru Putra', gender: 'putra', capacity: 100, quota: 0, status: 'inactive' },
];

export const initialSantri: Santri[] = [
  { id: 's001', name: 'Ahmad Abdullah', registrationNumber: '2024001', gender: 'putra', score: 95, campusId: null },
  { id: 's002', name: 'Budi Santoso', registrationNumber: '2024002', gender: 'putra', score: 88, campusId: null },
  { id: 's003', name: 'Citra Lestari', registrationNumber: '2024003', gender: 'putri', score: 92, campusId: null },
  { id: 's004', name: 'Dewi Anggraini', registrationNumber: '2024004', gender: 'putri', score: 85, campusId: null },
  { id: 's005', name: 'Eko Prasetyo', registrationNumber: '2024005', gender: 'putra', score: 78, campusId: null },
  { id: 's006', name: 'Fajar Nugroho', registrationNumber: '2024006', gender: 'putra', score: 91, campusId: null },
  { id: 's007', name: 'Gita Permata', registrationNumber: '2024007', gender: 'putri', score: 89, campusId: null },
  { id: 's008', name: 'Hadi Wijoyo', registrationNumber: '2024008', gender: 'putra', score: 82, campusId: null },
  { id: 's009', name: 'Indah Sari', registrationNumber: '2024009', gender: 'putri', score: 95, campusId: null },
  { id: 's010', name: 'Joko Susilo', registrationNumber: '2024010', gender: 'putra', score: 89, campusId: null },
  { id: 's011', name: 'Kartika Chandra', registrationNumber: '2024011', gender: 'putri', score: 79, campusId: null },
  { id: 's012', name: 'Lia Aminah', registrationNumber: '2024012', gender: 'putri', score: 98, campusId: null },
  { id: 's013', name: 'Muhammad Rizky', registrationNumber: '2024013', gender: 'putra', score: 99, campusId: null },
  { id: 's014', name: 'Nurul Hidayah', registrationNumber: '2024014', gender: 'putri', score: 88, campusId: null },
  { id: 's015', name: 'Omar Faruq', registrationNumber: '2024015', gender: 'putra', score: 87, campusId: null },
  ...Array.from({ length: 150 }, (_, i) => ({
    id: `s${16 + i}`,
    name: `Santri Putra ${i + 1}`,
    registrationNumber: `2024${String(16 + i).padStart(3, '0')}`,
    gender: 'putra' as const,
    score: Math.floor(Math.random() * (100 - 60 + 1)) + 60,
    campusId: null,
  })),
  ...Array.from({ length: 180 }, (_, i) => ({
    id: `s${166 + i}`,
    name: `Santri Putri ${i + 1}`,
    registrationNumber: `2024${String(166 + i).padStart(3, '0')}`,
    gender: 'putri' as const,
    score: Math.floor(Math.random() * (100 - 60 + 1)) + 60,
    campusId: null,
  })),
];
