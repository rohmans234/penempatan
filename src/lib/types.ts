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
  nilai_bind: number;
  nilai_imla: number;
  nilai_alqu: number;
  nilai_berh: number;
  campusId: string | null;
}
