import { ResultChecker } from '@/components/ResultChecker';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
       <div className="max-w-md w-full text-center">
        <div className="flex justify-center mb-6">
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-16 w-16 text-primary"
            >
                <path d="M4 22V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14" />
                <path d="M12 2L12 6" />
                <path d="M18 6a6 6 0 0 0-12 0" />
                <path d="M14 22V12h-4v10" />
            </svg>
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-gray-50 sm:text-5xl font-headline">
          Penempatan Santri Gontor
        </h1>
        <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">
          Cek hasil penempatan santri Anda dengan cepat dan mudah.
        </p>

        <ResultChecker />
       </div>
       <footer className="absolute bottom-4 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>Didukung oleh Pondok Modern Gontor. &copy; {new Date().getFullYear()}</p>
       </footer>
    </main>
  );
}
