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
  score: z.coerce.number().int().min(0, 'Skor tidak boleh negatif.').max(100, 'Skor tidak boleh lebih dari 100.'),
});

type SantriFormValues = z.infer<typeof formSchema>;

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
      score: santri?.score ?? 0,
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
        <FormField
            control={form.control}
            name="score"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Skor</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
            <Button type="submit">{santri ? 'Simpan Perubahan' : 'Tambah Santri'}</Button>
        </div>
      </form>
    </Form>
  );
}
