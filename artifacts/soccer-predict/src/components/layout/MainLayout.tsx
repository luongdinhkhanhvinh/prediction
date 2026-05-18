import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

export function MainLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background text-foreground font-sans">
      {/* Desktop Sidebar */}
      <Sidebar className="hidden md:flex" />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header & Sidebar */}
        <Sheet open={open} onOpenChange={setOpen}>
          <Header onMenuClick={() => setOpen(true)} />
          <SheetContent side="left" className="p-0 w-64 border-r-0">
            <Sidebar className="w-full h-full" />
          </SheetContent>
        </Sheet>

        <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
