import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { cn } from '@/lib/utils';
import { useGetLeagues } from '@workspace/api-client-react';
import { Search, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Trang chủ', href: '/' },
  { label: 'Lịch thi đấu', href: '/fixtures' },
  { label: 'Dự đoán', href: '/predictions' },
  { label: 'Thống kê', href: '/stats' },
];

export function TopNav() {
  const [location] = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchVal, setSearchVal] = useState('');

  return (
    <header className="sticky top-0 z-50 bg-primary shadow-md">
      {/* Main nav row */}
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 rounded-md bg-white/20 flex items-center justify-center font-black text-white text-sm">
            W
          </div>
          <span className="text-white font-black text-lg tracking-tight leading-none">WinFast</span>
        </Link>

        {/* Desktop nav links */}
        <nav className="hidden md:flex items-center gap-1 flex-1 justify-center">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href}>
              <span
                className={cn(
                  'px-3 py-1.5 rounded-full text-sm font-semibold transition-colors',
                  location === link.href
                    ? 'bg-white text-primary'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                )}
              >
                {link.label}
              </span>
            </Link>
          ))}
        </nav>

        {/* Search icon */}
        <button
          onClick={() => setSearchOpen((v) => !v)}
          className="text-white/80 hover:text-white transition-colors shrink-0"
          data-testid="btn-search-toggle"
        >
          {searchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
        </button>
      </div>

      {/* Search bar dropdown */}
      {searchOpen && (
        <div className="border-t border-white/20 bg-primary/95 backdrop-blur-sm px-4 py-2">
          <div className="max-w-5xl mx-auto">
            <input
              autoFocus
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder="Tìm đội bóng, giải đấu..."
              className="w-full bg-white/15 text-white placeholder:text-white/50 rounded-lg px-4 py-2 text-sm outline-none focus:bg-white/20 transition-colors"
              data-testid="input-search-top"
            />
          </div>
        </div>
      )}

      {/* Mobile nav tabs */}
      <div className="md:hidden border-t border-white/20 flex">
        {NAV_LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="flex-1">
            <span
              className={cn(
                'block text-center py-2 text-xs font-semibold transition-colors',
                location === link.href
                  ? 'text-white border-b-2 border-white'
                  : 'text-white/60 hover:text-white/90'
              )}
            >
              {link.label}
            </span>
          </Link>
        ))}
      </div>
    </header>
  );
}

export function LeagueFilterBar() {
  const { data: leagues } = useGetLeagues();
  const [location, setLocation] = useLocation();

  const params = new URLSearchParams(window.location.search);
  const activeLeague = params.get('league');

  const handleLeague = (id: string | null) => {
    if (id) setLocation(`/?league=${id}`);
    else setLocation('/');
  };

  if (!leagues || leagues.length === 0) return null;

  return (
    <div className="bg-white border-b border-border sticky top-[56px] md:top-[56px] z-40">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex gap-1.5 overflow-x-auto py-2 scrollbar-hide">
          <button
            onClick={() => handleLeague(null)}
            data-testid="filter-league-all"
            className={cn(
              'px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors shrink-0',
              !activeLeague
                ? 'bg-primary text-white'
                : 'bg-muted text-muted-foreground hover:bg-muted/70'
            )}
          >
            Tất cả
          </button>
          {leagues.map((league) => (
            <button
              key={league.id}
              onClick={() => handleLeague(league.id)}
              data-testid={`filter-league-${league.id}`}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors shrink-0',
                activeLeague === league.id
                  ? 'bg-primary text-white'
                  : 'bg-muted text-muted-foreground hover:bg-muted/70'
              )}
            >
              {league.logo && <img src={league.logo} alt="" className="w-3.5 h-3.5 object-contain" />}
              {league.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
