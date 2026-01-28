'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Campus } from '@/lib/types';

const formSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters.'),
  gender: z.enum(['putra', 'putri'], { required_error: 'Please select a gender category.' }),
  capacity: z.coerce.number().int().min(0, 'Capacity cannot be negative.'),
  quota: z.coerce.number().int().min(0, 'Quota cannot be negative.'),
  status: z.enum(['active', 'inactive'], { required_error: 'Please select a status.' }),
});

type CampusFormValues = z.infer<typeof formSchema>;

interface CampusFormProps {
  campus?: Campus | null;
  onSubmit: (values: CampusFormValues) => void;
  onClose: () => void;
}

export function CampusForm({ campus, onSubmit, onClose }: CampusFormProps) {
  const form = useForm<CampusFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: campus?.name ?? '',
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
              <FormLabel>Campus Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Kampus Pusat Putra" {...field} />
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
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="putra">Putra (Male)</SelectItem>
                    <SelectItem value="putri">Putri (Female)</SelectItem>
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
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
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
                <FormLabel>Total Capacity</FormLabel>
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
                <FormLabel>Placement Quota</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">{campus ? 'Save Changes' : 'Create Campus'}</Button>
        </div>
      </form>
    </Form>
  );
}
