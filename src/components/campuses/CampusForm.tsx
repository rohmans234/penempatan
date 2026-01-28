'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Kampus } from '@/lib/types';

const formSchema = z.object({
  name: z.string().min(3, 'Nama harus memiliki minimal 3 karakter.'),
  lokasi: z.string().min(3, 'Lokasi harus memiliki minimal 3 karakter.'),
  gender: z.enum(['putra', 'putri'], { required_error: 'Silakan pilih kategori gender.' }),
  capacity: z.coerce.number().int().min(0, 'Kapasitas tidak boleh negatif.'),
  quota: z.coerce.number().int().min(0, 'Kuota tidak boleh negatif.'),
  status: z.enum(['active', 'inactive'], { required_error: 'Silakan pilih status.' }),
});

type CampusFormValues = z.infer<typeof formSchema>;

interface CampusFormProps {
  campus?: Kampus | null;
  onSubmit: (values: CampusFormValues) => void;
  onClose: () => void;
}

export function CampusForm({ campus, onSubmit, onClose }: CampusFormProps) {
  const form = useForm<CampusFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: campus?.name ?? '',
      lokasi: campus?.lokasi ?? '',
      gender: campus?.gender ?? undefined,
      capacity: campus?.capacity ?? 0,
      quota: campus?.quota ?? 0,
      status: campus?.status ?? 'active',
    },
  });

  const handleSubmit = (values: CampusFormValues) => {
    onSubmit(values);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nama Kampus</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Kampus Pusat Putra" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="lokasi"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Lokasi</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Ponorogo, Jawa Timur" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="gender"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Gender</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih gender" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="putra">Putra</SelectItem>
                    <SelectItem value="putri">Putri</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="active">Aktif</SelectItem>
                    <SelectItem value="inactive">Nonaktif</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="capacity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Kapasitas Total</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="quota"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Kuota Penempatan</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
            <Button type="submit">{campus ? 'Simpan Perubahan' : 'Buat Kampus'}</Button>
        </div>
      </form>
    </Form>
  );
}
