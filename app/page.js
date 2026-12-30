'use client';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { useData } from '@/lib/use-data';
import { InstallBanner } from '@/components/install-banner';
import { ThemeToggle } from '@/components/theme-toggle';
import { Today } from '@/components/today';
import { Schedules } from '@/components/schedules';
import { Exercises } from '@/components/exercises';
import { Progress } from '@/components/progress';

const TABS = [
  { id: 'today', label: 'Today', View: Today },
  { id: 'schedules', label: 'Schedules', View: Schedules },
  { id: 'exercises', label: 'Exercises', View: Exercises },
  { id: 'progress', label: 'Progress', View: Progress },
];

export default function Page() {
  const [tab, setTab] = useState('today');
  const store = useData();

  useEffect(() => {
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') navigator.serviceWorker.register('/sw.js');
  }, []);

  const current = TABS.find((t) => t.id === tab);

  return (
    <div className="flex min-h-dvh flex-col pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-12">
      <header className="sticky top-0 z-10 border-b bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex max-w-[1680px] items-center gap-8 px-4 md:px-12">
          <h1 className="py-3 text-base font-bold tracking-tight">
            workout<span className="text-accent-ink">.</span>log
          </h1>
          {/* Desktop/tablet: tabs live in the header. */}
          <nav className="hidden flex-1 gap-6 md:flex">
            {TABS.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                aria-current={tab === id ? 'page' : undefined}
                className={cn('label border-b-[3px] border-transparent pt-5 pb-4 hover:text-foreground', tab === id && 'border-primary text-foreground')}
              >
                {label}
              </button>
            ))}
          </nav>
          <div className="ml-auto"><ThemeToggle /></div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1680px] flex-1 flex-col gap-6 p-4 md:px-12 md:py-10">
        <InstallBanner />
        {store.data ? <current.View {...store} /> : <p className="label animate-pulse">Loading…</p>}
      </main>

      {/* Phone: bottom tab bar. */}
      <nav className="fixed inset-x-0 bottom-0 z-10 border-t bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <div className="mx-auto grid max-w-xl grid-cols-4">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              aria-current={tab === id ? 'page' : undefined}
              className={cn('label border-t-[3px] border-transparent pt-3.5 pb-4', tab === id && 'border-primary text-foreground')}
            >
              {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
