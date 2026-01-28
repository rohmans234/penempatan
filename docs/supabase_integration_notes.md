# Panduan Integrasi Supabase

Dokumen ini berisi langkah-langkah untuk menghubungkan aplikasi Next.js Anda ke proyek Supabase.

## Langkah 1: Siapkan Proyek Supabase

1.  Buka [supabase.com](https://supabase.com/) dan buat akun atau login.
2.  Buat proyek baru. Simpan informasi **Project URL** dan **`anon` public key**. Anda akan memerlukannya nanti.

## Langkah 2: Jalankan Skema SQL

1.  Di dasbor Supabase proyek Anda, buka **SQL Editor**.
2.  Buka file `docs/supabase_schema.sql` yang ada di proyek ini.
3.  Salin seluruh konten dari file tersebut.
4.  Tempelkan ke dalam SQL Editor di Supabase, lalu klik **Run**.

Ini akan membuat semua tabel (`kampus`, `santri`, `users`, `activity_logs`) dan tipe data yang diperlukan oleh aplikasi.

## Langkah 3: Konfigurasi Variabel Lingkungan

1.  Di root direktori proyek Anda, buat file baru bernama `.env.local`.
2.  Salin konten dari file `.env.local.example` ke dalamnya.
3.  Ganti nilai placeholder dengan **Project URL** dan **`anon` public key** dari proyek Supabase Anda.

File `.env.local` Anda akan terlihat seperti ini:
```
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
```

## Langkah 4: Atur Row Level Security (RLS)

Ini adalah langkah **paling penting** untuk mengamankan data Anda. Secara default, Supabase memblokir semua akses API sampai Anda mengaktifkan RLS dan membuat kebijakan (policy).

1.  Di dasbor Supabase, buka **Authentication** -> **Policies**.
2.  Untuk setiap tabel (`kampus`, `santri`, `users`, `activity_logs`), klik **Enable RLS**.
3.  Setelah RLS diaktifkan, Anda perlu menambahkan kebijakan. Klik "New Policy" untuk setiap aturan di bawah ini. Anda bisa menggunakan template yang ada atau memilih "For full customization".

### Contoh Kebijakan (Policies)

Berikut adalah contoh kebijakan dasar. Anda mungkin perlu menyesuaikannya sesuai kebutuhan keamanan yang lebih spesifik.

**Tabel: `users`**
*   **Akses BACA (READ):** Izinkan semua pengguna yang terautentikasi untuk membaca data pengguna.
    *   Policy Name: `Allow authenticated read access`
    *   Allowed operation: `SELECT`
    *   USING expression: `auth.role() = 'authenticated'`
*   **Akses TULIS (WRITE):** Izinkan pengguna untuk membuat profil mereka sendiri.
    *   Policy Name: `Allow user to create their own profile`
    *   Allowed operation: `INSERT`
    *   WITH CHECK expression: `auth.uid() = id`

**Tabel: `kampus`, `santri`, `activity_logs`**
Untuk tabel-tabel ini, kita asumsikan hanya admin yang boleh melakukan segalanya.

Fungsi helper di SQL:
Pertama, buat fungsi ini di SQL Editor untuk memeriksa peran pengguna.
```sql
create or replace function get_user_role(user_id uuid)
returns text
language sql
security definer
set search_path = public
as $$
  select role from users where id = user_id;
$$;
```

Sekarang, buat kebijakan berikut untuk tabel `kampus`, `santri`, dan `activity_logs`:
*   **Akses Penuh untuk Admin:** Izinkan pengguna dengan peran `admin` atau `superadmin` untuk melakukan semua operasi (SELECT, INSERT, UPDATE, DELETE).
    *   Policy Name: `Allow full access for admins`
    *   Allowed operation: `ALL`
    *   USING expression (untuk SELECT): `get_user_role(auth.uid()) IN ('admin', 'superadmin')`
    *   WITH CHECK expression (untuk INSERT, UPDATE, DELETE): `get_user_role(auth.uid()) IN ('admin', 'superadmin')`

Ulangi kebijakan "Allow full access for admins" untuk ketiga tabel tersebut.

## Langkah 5: Instal Dependensi & Jalankan Aplikasi

1.  Buka terminal di root proyek Anda dan jalankan:
    ```bash
    npm install
    ```
2.  Setelah instalasi selesai, jalankan server pengembangan:
    ```bash
    npm run dev
    ```

Aplikasi sekarang akan terhubung ke database Supabase Anda.

## Langkah 6: Hapus File Firebase (Opsional)

Untuk membersihkan proyek, Anda dapat menghapus folder dan file yang berhubungan dengan Firebase, karena sudah tidak digunakan lagi:
*   Folder: `src/firebase`
*   File: `firestore.rules`
*   File: `firebase.json` (jika ada)

Selesai! Aplikasi Anda sekarang berjalan dengan Supabase sebagai backend.
