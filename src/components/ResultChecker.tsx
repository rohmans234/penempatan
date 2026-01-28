'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Search, Building, Info, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { Santri, Campus } from '@/lib/types';

export function ResultChecker() {
  const [regNum, setRegNum] = useState('');
  const [result, setResult] = useState<{ santri: Santri; campus: Campus | null } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { findSantriByRegNum, campuses } = useAppContext();

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regNum) {
      setError('Please enter a registration number.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    setTimeout(() => {
      const santri = findSantriByRegNum(regNum);
      if (santri) {
        if (santri.campusId) {
          const campus = campuses.find(c => c.id === santri.campusId);
          setResult({ santri, campus: campus || null });
        } else {
          setResult({ santri, campus: null });
        }
      } else {
        setError('Registration number not found.');
      }
      setLoading(false);
    }, 1000); // Simulate network delay
  };

  return (
    <div className="w-full max-w-md mx-auto mt-8">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Check Placement Result
          </CardTitle>
          <CardDescription>Enter your registration number to see the result.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCheck} className="space-y-4">
            <div className="space-y-2">
              <Input
                id="registration-number"
                placeholder="e.g., 2024001"
                value={regNum}
                onChange={(e) => setRegNum(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loading ? 'Checking...' : 'Check Result'}
            </Button>
          </form>

          {error && (
            <Alert variant="destructive" className="mt-4">
              <XCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {result && (
            <div className="mt-6 border-t pt-4">
              {result.campus ? (
                <Alert variant="default" className="bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800">
                  <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                  <AlertTitle className="text-green-800 dark:text-green-300">Congratulations, {result.santri.name}!</AlertTitle>
                  <AlertDescription className="text-green-700 dark:text-green-400">
                    <p className="font-semibold">You have been placed at:</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Building className="h-4 w-4" />
                      <span>{result.campus.name}</span>
                    </div>
                  </AlertDescription>
                </Alert>
              ) : (
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertTitle>Result for {result.santri.name}</AlertTitle>
                  <AlertDescription>
                    The placement result is not yet available or has not been finalized. Please check back later.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
