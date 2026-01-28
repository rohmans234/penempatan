import { Timestamp } from "firebase/firestore";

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

export interface UserProfile {
  id: string;
  uid: string;
  email: string;
  role: 'admin' | 'superadmin';
  createdAt: Timestamp;
}

export interface ActivityLog {
  id: string;
  adminEmail: string;
  action: 'create' | 'update' | 'delete' | 'placement' | 'reset';
  entity: 'kampus' | 'santri' | 'placement';
  entityId?: string;
  timestamp: Timestamp;
  details?: Record<string, any>;
}
