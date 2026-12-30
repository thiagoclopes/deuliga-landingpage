import type { ReactNode } from 'react';
import { AppNavbar } from './AppNavbar';
import { DemoDock } from './DemoDock';

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-brand-cream text-brand-ink">
      <AppNavbar />
      <main className="mx-auto max-w-[1440px] px-4 py-6 lg:px-8">
        {children}
      </main>
      <DemoDock />
    </div>
  );
}
