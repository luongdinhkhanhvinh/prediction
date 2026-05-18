import React from 'react';
import { TopNav } from './TopNav';

export function MainLayout({ children, showLeagueBar }: { children: React.ReactNode; showLeagueBar?: boolean }) {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <TopNav />
      <main className="max-w-5xl mx-auto px-4 py-5 pb-24">
        {children}
      </main>
    </div>
  );
}
