'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Santri } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const formSchema = z.object({
  name: z.string().min(3, 'Nama harus memiliki minimal 3 karakter.'),
  gender: z.enum(['putra', 'putri'], { required_error: 'Silakan pilih gender.' }),
  asalDaerah: z.string().min(3, 'Asal daerah harus memiliki minimal 3 karakter.'),
  nilai_bind: z.coerce.number().int().min(0, 'Nilai tidak boleh negatif.').max(100, 'Nilai tidak boleh lebih dari 100.'),
  nilai_imla: z.coerce.number().int().min(0, 'Nilai tidak boleh negatif.').max(100, 'Nilai tidak boleh lebih dari 100.'),
  nilai_alqu: z.coerce.number().int().min(0, 'Nilai tidak boleh negatif.').max(100, 'Nilai tidak boleh lebih dari 100.'),
  nilai_berh: z.coerce.number().int().min(0, 'Nilai tidak boleh negatif.').max(100, 'Nilai tidak boleh lebih dari 100.'),
});

export type SantriFormValues = z.infer<typeof formSchema>;

interface SantriFormProps {
  santri?: Santri | null;
  onSubmit: (values: SantriFormValues) => void;
  onClose: () => void;
}

export function SantriForm({ santri, onSubmit, onClose }: SantriFormProps) {
  const form = useForm<SantriFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: santri?.name ?? '',
      gender: santri?.gender,
      asalDaerah: santri?.asalDaerah ?? '',
      nilai_bind: santri?.nilai_bind ?? 0,
      nilai_imla: santri?.nilai_imla ?? 0,
      nilai_alqu: santri?.nilai_alqu ?? 0,
      nilai_berh: santri?.nilai_berh ?? 0,
    },
  });

  const handleSubmit = (values: SantriFormValues) => {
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
              <FormLabel>Nama Santri</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Ahmad Abdullah" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
            control={form.control}
            name="gender"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Gender</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value} disabled={!!santri}>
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
          name="asalDaerah"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Asal Daerah</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Surabaya, Jawa Timur" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <FormField
              control={form.control}
              name="nilai_bind"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nilai Bhs. Indo</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="nilai_imla"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nilai Imla</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <FormField
              control={form.control}
              name="nilai_alqu"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nilai Al-Quran</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="nilai_berh"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nilai Berhitung</FormLabel>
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
            <Button type="submit">{santri ? 'Simpan Perubahan' : 'Tambah Santri'}</Button>
        </div>
      </form>
    </Form>
  );
}
