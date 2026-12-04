import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import HomePage from './components/HomePage';
import BlenderPage from './components/BlenderPage';
import ProjectsPage from './components/ProjectsPage';
import TeamPage from './components/TeamPage';
import Footer from './components/Footer';
import ImageLightbox from './components/ImageLightbox';
import StudioLab from './components/StudioLab';
import {
  PageId,
  ProjectItem,
  resolveInitialRoute,
  ScenePresetId,
} from './utils/workshopData';

export default function App() {
  const [initialRoute] = useState(() =>
    resolveInitialRoute(window.location.search, window.location.hash),
  );
  const [activePage, setActivePage] = useState<PageId>(initialRoute.page);
  const [studioPreset, setStudioPreset] = useState<ScenePresetId>(initialRoute.initialScene);
  const [fullscreenStudio, setFullscreenStudio] = useState(initialRoute.autostartStudio);
  const [lightboxProject, setLightboxProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    if (initialRoute.sectionAnchor) {
      const target = document.getElementById(initialRoute.sectionAnchor);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [initialRoute]);

  useEffect(() => {
    const onHashChange = () => {
      const next = resolveInitialRoute(window.location.search, window.location.hash);
      setActivePage(next.page);
      setStudioPreset(next.initialScene);
      if (next.sectionAnchor) {
        requestAnimationFrame(() => {
          document.getElementById(next.sectionAnchor!)?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = (page: PageId, anchor?: string) => {
    setActivePage(page);
    if (anchor === 'droid') setStudioPreset('droid');
    if (anchor === 'iss') setStudioPreset('iss');
    if (anchor === 'donut') setStudioPreset('donut');

    window.history.replaceState(null, '', anchor ? `#${anchor}` : `#${page}`);

    if (anchor) {
      requestAnimationFrame(() => {
        const target = document.getElementById(anchor);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenStudio = (preset?: ScenePresetId) => {
    if (preset) setStudioPreset(preset);
    setFullscreenStudio(true);
  };

  const handleInspect3DFromLightbox = (preset: ScenePresetId) => {
    setStudioPreset(preset);
    setActivePage('projects');
    setFullscreenStudio(true);
  };

  return (
    <div
      className="relative min-h-screen flex flex-col bg-[#f7f9fc] text-[#0a2540] overflow-x-clip"
      data-page={activePage}
    >
      {/* Stripe-inspired sweeping silk mesh ribbon & vivid pastel washes behind frosted glass */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* Top-right sweeping diagonal orange -> coral magenta -> lavender -> sky blue silk ribbon */}
        <svg
          viewBox="0 0 1440 860"
          fill="none"
          preserveAspectRatio="xMidYMin slice"
          className="absolute inset-x-0 top-0 h-[680px] sm:h-[780px] w-full opacity-90 sm:opacity-95"
        >
          <defs>
            <linearGradient id="silkMain" x1="25%" y1="0%" x2="96%" y2="85%">
              <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.16" />
              <stop offset="28%" stopColor="#a78bfa" stopOpacity="0.52" />
              <stop offset="56%" stopColor="#ff3d8b" stopOpacity="0.7" />
              <stop offset="82%" stopColor="#ff6b2b" stopOpacity="0.86" />
              <stop offset="100%" stopColor="#ffb347" stopOpacity="0.75" />
            </linearGradient>
            <linearGradient id="silkUpper" x1="40%" y1="0%" x2="100%" y2="65%">
              <stop offset="0%" stopColor="#ff3d8b" stopOpacity="0.42" />
              <stop offset="48%" stopColor="#ff6b2b" stopOpacity="0.84" />
              <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.58" />
            </linearGradient>
            <linearGradient id="silkLower" x1="15%" y1="10%" x2="90%" y2="95%">
              <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.28" />
              <stop offset="45%" stopColor="#818cf8" stopOpacity="0.48" />
              <stop offset="85%" stopColor="#f472b6" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#fb923c" stopOpacity="0.32" />
            </linearGradient>
            <filter id="silkBlur" x="-15%" y="-15%" width="130%" height="130%">
              <feGaussianBlur stdDeviation="22" />
            </filter>
          </defs>

          <path
            d="M 280,-60 C 480,140 720,120 990,305 C 1190,440 1330,560 1520,660 L 1520,-60 Z"
            fill="url(#silkMain)"
            filter="url(#silkBlur)"
          />
          <path
            d="M 520,-80 C 690,110 910,90 1130,250 C 1295,370 1395,460 1540,540 L 1540,-80 Z"
            fill="url(#silkUpper)"
            filter="url(#silkBlur)"
          />
          <path
            d="M 210,-40 C 420,190 640,210 900,380 C 1120,525 1295,645 1520,760 L 1520,590 C 1275,480 1080,340 845,195 C 630,60 440,40 280,-40 Z"
            fill="url(#silkLower)"
            filter="url(#silkBlur)"
          />
        </svg>

        {/* Subtle lower ambient pastel orbs behind bento & footer sections */}
        <div
          className="absolute top-[42%] -left-32 h-[540px] w-[540px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 107, 43, 0.16) 0%, rgba(255, 61, 139, 0.1) 45%, transparent 72%)',
          }}
        />
        <div
          className="absolute top-[56%] right-[-10%] h-[580px] w-[580px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(99, 91, 255, 0.16) 0%, rgba(168, 139, 255, 0.1) 45%, transparent 72%)',
          }}
        />
        <div
          className="absolute bottom-[-100px] left-[22%] h-[500px] w-[500px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(96, 165, 250, 0.16) 0%, rgba(244, 114, 182, 0.1) 48%, transparent 72%)',
          }}
        />
      </div>

      {/* Subtle Architectural Guide Rails framing the 1200px container (Stripe layout motif) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 z-[1] hidden w-full max-w-[1200px] -translate-x-1/2 border-x border-[#0a2540]/[0.06] xl:block"
      />

      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        onOpenStudio={() => handleOpenStudio()}
      />

      <main className="relative z-10 flex-1">
        {activePage === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            onOpenLightbox={(project) => setLightboxProject(project)}
            onOpenFullscreenStudio={(preset) => handleOpenStudio(preset)}
            suspend3D={fullscreenStudio}
          />
        )}

        {activePage === 'blender' && <BlenderPage onNavigate={handleNavigate} />}

        {activePage === 'projects' && (
          <ProjectsPage
            activePreset={studioPreset}
            onPresetChange={setStudioPreset}
            onOpenLightbox={(project) => setLightboxProject(project)}
            onToggleFullscreen={(open) => setFullscreenStudio(open)}
            onNavigate={handleNavigate}
            suspend3D={fullscreenStudio}
          />
        )}

        {activePage === 'team' && <TeamPage onNavigate={handleNavigate} />}
      </main>

      <Footer onNavigate={handleNavigate} />

      <ImageLightbox
        project={lightboxProject}
        onClose={() => setLightboxProject(null)}
        onInspect3D={handleInspect3DFromLightbox}
      />

      {fullscreenStudio && (
        <StudioLab
          preset={studioPreset}
          onPresetChange={setStudioPreset}
          fullscreen={true}
          onToggleFullscreen={(open) => setFullscreenStudio(open)}
        />
      )}
    </div>
  );
}
