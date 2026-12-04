import { ArrowUp } from 'lucide-react';
import { PageId } from '../utils/workshopData';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative z-10 border-t border-[#0a2540]/10 bg-white/65 backdrop-blur-xl py-10 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-6 pb-8">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-base font-extrabold tracking-tight text-[#0a2540] hover:text-[#635bff] transition-colors cursor-pointer"
          >
            Beyond Imagination
          </button>

          <p className="text-sm text-[#425466]">
            A shared exploration of creativity through Blender 3D.
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs font-medium text-[#425466] hover:text-[#0a2540] transition-colors cursor-pointer"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5 text-[#635bff]" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#0a2540]/10 pt-6 font-mono text-xs text-[#64748b]">
          <span>Blender Workshop Presentation</span>
          <span>Created Collaboratively · 2026</span>
        </div>
      </div>
    </footer>
  );
}
