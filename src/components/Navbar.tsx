import { Menu, Shield, User as UserIcon, X } from 'lucide-react';
import { useState } from 'react';
import type { AuthUser, PageView } from '../types.ts';
import { CampusPulseLogo } from './BrandMark.tsx';

interface NavbarProps {
  currentPage: PageView;
  onNavigate: (page: PageView) => void;
  user: AuthUser | null;
  onLogout: () => void;
}

export function Navbar({ currentPage, onNavigate, user, onLogout }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ id: PageView; label: string }> = [
    { id: 'home', label: 'Overview' },
    { id: 'explorer', label: 'Explore Reports' },
    { id: 'report', label: 'Report Issue' },
    { id: 'dashboard', label: 'Student Portal' },
    { id: 'admin', label: 'Admin Console' },
  ];

  const handleSelect = (page: PageView) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#101B35]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark + Pulse Logo */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="text-left focus-visible:outline-none rounded-lg py-1 whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="Campus Pulse Home"
        >
          <CampusPulseLogo />
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {navItems.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#356DFF]'
                    : 'text-[#526079] hover:text-[#101B35]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-[#356DFF]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action / Account Control */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          {user ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleSelect(user.role === 'admin' ? 'admin' : 'dashboard')}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#101B35] hover:text-[#356DFF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {user.role === 'admin' ? (
                  <Shield className="w-4 h-4 text-[#356DFF]" aria-hidden="true" />
                ) : (
                  <UserIcon className="w-4 h-4 text-[#356DFF]" aria-hidden="true" />
                )}
                <span className="max-w-[150px] truncate">{user.fullName}</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#101B35]/15 text-[#101B35] hover:bg-[#F5F7FB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handleSelect('auth')}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#356DFF] hover:bg-[#2557DB] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#101B35]/10 text-[#101B35] hover:bg-[#F5F7FB] cursor-pointer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#101B35]/10 bg-white px-4 py-4 space-y-2">
          {navItems.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#356DFF]/10 text-[#356DFF]'
                    : 'text-[#101B35] hover:bg-[#F5F7FB]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2 border-t border-[#101B35]/10 flex items-center justify-between gap-3">
            {user ? (
              <>
                <span className="text-xs font-medium text-[#526079] truncate">
                  Signed in as {user.fullName} ({user.role})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onLogout();
                  }}
                  className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#101B35]/15 text-[#101B35] whitespace-nowrap cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => handleSelect('auth')}
                className="w-full py-2.5 text-sm font-semibold text-white bg-[#356DFF] rounded-lg cursor-pointer"
              >
                Sign In or Register
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
