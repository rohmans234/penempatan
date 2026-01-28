export interface Kampus {
  id: string;
  name: string;
  lokasi: string;
  gender: 'putra' | 'putri';
  capacity: number;
  quota: number;
  status: 'active' | 'inactive';
}

export interface Santri {
  id: string;
  name: string;
  registrationNumber: string;
  gender: 'putra' | 'putri';
  asalDaerah: string;
  score: number;
  campusId: string | null;
}
