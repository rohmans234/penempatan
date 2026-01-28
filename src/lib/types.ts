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
  // uid is deprecated, use id instead which is the auth.user.id
  uid?: string;
  email: string;
  role: 'admin' | 'superadmin';
  created_at: string;
}

export interface ActivityLog {
  id: string;
  admin_email: string;
  action: 'create' | 'update' | 'delete' | 'placement' | 'reset';
  entity: 'kampus' | 'santri' | 'placement';
  entity_id?: string;
  timestamp: string;
  details?: Record<string, any>;
}
