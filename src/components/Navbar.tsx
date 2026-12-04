import { useState } from 'react';
import { Menu, X, ChevronRight } from 'lucide-react';
import { PageId } from '../utils/workshopData';

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId, anchor?: string) => void;
  onOpenStudio: () => void;
}

const NAV_ITEMS: Array<{ id: PageId; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'blender', label: 'Discover Blender' },
  { id: 'projects', label: 'Our Projects' },
  { id: 'team', label: 'Our Team' },
];

export default function Navbar({ activePage, onNavigate, onOpenStudio }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (page: PageId) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-30 glass-nav">
      <div className="mx-auto flex h-16 md:h-[72px] max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="font-display text-base sm:text-lg font-extrabold tracking-tight text-[#0a2540] whitespace-nowrap shrink-0 hover:text-[#635bff] transition-colors"
        >
          Beyond Imagination
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#0a2540]'
                    : 'text-[#334155] hover:text-[#0a2540]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-gradient-to-r from-[#635bff] to-[#ff3d8b]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenStudio();
            }}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-md bg-[#635bff] px-4 py-2 text-xs font-semibold tracking-wide text-white shadow-[0_6px_18px_rgba(99,91,255,0.32)] whitespace-nowrap shrink-0 hover:bg-[#5248f0] transition-colors cursor-pointer"
          >
            <span>Interactive 3D</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg glass-button-secondary text-[#0a2540] md:hidden hover:text-[#635bff] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer (frosted light sheet) */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#0a2540]/10 bg-white/88 backdrop-blur-2xl px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex min-h-[44px] w-full items-center justify-between rounded-lg px-3 text-left text-base font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'border border-[#635bff]/20 bg-[#635bff]/10 text-[#635bff]'
                      : 'text-[#334155] hover:bg-[#0a2540]/[0.04] hover:text-[#0a2540]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && <span className="font-mono text-xs text-[#635bff]">Active</span>}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenStudio();
              }}
              className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#635bff] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(99,91,255,0.28)] hover:bg-[#5248f0] transition-colors cursor-pointer"
            >
              <span>Open Interactive 3D Studio</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
