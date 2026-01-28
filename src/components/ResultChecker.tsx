'use client';

import { useState } from 'react';
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Search, Loader2, XCircle, ArrowRight, CheckCircle2, MapPin, Download } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { Santri, Kulliyah } from '@/lib/types';

export function ResultChecker() {
  const [regNum, setRegNum] = useState('');
  const [result, setResult] = useState<{ santri: Santri; kulliyah: Kulliyah | null } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { findSantriByRegNum, kulliyat } = useAppContext();

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regNum) {
      setError('Silakan masukkan nomor pendaftaran.');
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    setTimeout(() => {
      const santri = findSantriByRegNum(regNum);
      if (santri) {
        const kulliyah = santri.campusId ? kulliyat.find(c => c.id === santri.campusId) : null;
        setResult({ santri, kulliyah });
      } else {
        setError('Nomor pendaftaran tidak ditemukan.');
      }
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="w-full max-w-2xl mx-auto mt-8">
      <Card className="p-0 shadow-none border-0 bg-transparent rounded-2xl">
        <CardContent className="p-0">
          <form onSubmit={handleCheck} className="flex flex-col sm:flex-row items-center gap-4 bg-card p-2 rounded-full border shadow-lg">
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                id="registration-number"
                placeholder="Contoh: 2024001"
                value={regNum}
                onChange={(e) => setRegNum(e.target.value)}
                required
                className="pl-12 h-12 text-md rounded-full bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
              />
            </div>
            <Button type="submit" size="lg" className="w-full sm:w-auto h-12 rounded-full text-base font-bold" disabled={loading}>
              {loading ? (
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              ) : (
                <>
                  Cek Hasil <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive" className="mt-6 rounded-xl">
          <XCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {result && (
        <div className="mt-8 text-left">
          <div className="relative rounded-2xl p-6 bg-secondary border">
             <div className="flex items-center justify-center flex-col text-center">
                <div className="inline-flex items-center justify-center bg-[hsl(var(--chart-2))] text-white rounded-full h-10 w-10 mb-2">
                    <CheckCircle2 className="h-6 w-6" />
                </div>
                <p className="text-sm font-semibold text-[hsl(var(--chart-1))]">STATUS KELULUSAN</p>
                <p className="text-3xl font-bold text-[hsl(var(--chart-1))]">DITERIMA / LULUS</p>
             </div>
             <div className="absolute top-4 right-6 text-right">
                <p className="text-sm text-muted-foreground">Tahun Ajaran</p>
                <p className="font-bold text-foreground">1446 / 2025</p>
             </div>
          </div>
          
          <Card className="mt-[-2rem] pt-12 shadow-xl rounded-2xl">
            <CardContent>
              <div className="grid md:grid-cols-5 gap-8">
                <div className="md:col-span-3 space-y-6">
                  <div>
                    <p className="text-sm text-muted-foreground">Nomor Pendaftaran</p>
                    <p className="text-xl font-bold">{result.santri.registrationNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Nama Lengkap</p>
                    <p className="text-3xl font-bold">{result.santri.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Asal Daerah</p>
                    <p className="text-lg">Surabaya, Jawa Timur</p>
                  </div>
                </div>

                <div className="md:col-span-2">
                   {result.kulliyah ? (
                     <div className="bg-muted rounded-2xl p-6 text-center h-full flex flex-col justify-between items-center">
                        <p className="text-sm text-muted-foreground font-semibold">DITEMPATKAN DI KAMPUS</p>
                        <div className="bg-primary text-primary-foreground rounded-2xl p-6 my-4 w-full">
                            <MapPin className="h-8 w-8 mx-auto mb-2" />
                            <p className="text-xl font-bold">{result.kulliyah.name}</p>
                            <p className="text-sm opacity-90">Ponorogo, Jawa Timur</p>
                        </div>
                        <Button variant="outline" className="w-full bg-card">
                            <Download className="mr-2 h-4 w-4" />
                            Unduh Surat Bukti Lulus
                        </Button>
                     </div>
                   ) : (
                    <div className="bg-muted rounded-2xl p-6 text-center h-full flex flex-col justify-center items-center">
                        <p className="text-lg font-semibold">Belum Ditempatkan</p>
                        <p className="text-muted-foreground mt-2 text-center">Hasil penempatan belum tersedia atau belum final. Silakan cek kembali nanti.</p>
                    </div>
                   )}
                </div>
              </div>
            </CardContent>
            <CardFooter className="bg-muted/50 p-4 rounded-b-2xl mt-8 border-t">
                <p className="text-sm text-muted-foreground text-center w-full">
                    <span className="font-bold text-foreground">Catatan:</span> Harap melakukan daftar ulang sebelum tanggal <span className="font-bold text-foreground">25 Mei 2024</span>. Informasi lebih lanjut hubungi panitia.
                </p>
            </CardFooter>
          </Card>
        </div>
      )}
    </div>
  );
}
