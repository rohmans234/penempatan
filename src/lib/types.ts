export interface Kulliyah {
  id: string;
  name: string;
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
  score: number;
  campusId: string | null;
}
