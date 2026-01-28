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
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                <path d="m9 9 2 2 4-4" />
                <path d="m12 13-2-2 2-2" />
            </svg>
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-gray-50 sm:text-5xl font-headline">
          SantriPlacement Pro
        </h1>
        <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">
          Check your santri placement results quickly and easily.
        </p>

        <ResultChecker />
       </div>
       <footer className="absolute bottom-4 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>Powered by SantriPlacement Pro. &copy; {new Date().getFullYear()}</p>
       </footer>
    </main>
  );
}
