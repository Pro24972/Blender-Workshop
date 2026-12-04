import { Box, ChevronRight, Expand } from 'lucide-react';
import StudioLab from './StudioLab';
import {
  PageId,
  ProjectItem,
  PROJECTS,
  ScenePresetId,
} from '../utils/workshopData';

interface ProjectsPageProps {
  activePreset: ScenePresetId;
  onPresetChange: (preset: ScenePresetId) => void;
  onOpenLightbox: (project: ProjectItem) => void;
  onToggleFullscreen: (open: boolean) => void;
  onNavigate: (page: PageId) => void;
  suspend3D?: boolean;
}

export default function ProjectsPage({
  activePreset,
  onPresetChange,
  onOpenLightbox,
  onToggleFullscreen,
  onNavigate,
  suspend3D = false,
}: ProjectsPageProps) {
  const handleInspect3D = (preset: ScenePresetId) => {
    onPresetChange(preset);
    const el = document.getElementById('studio-lab');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div>
      {/* Page Hero */}
      <section className="border-b border-[#0a2540]/[0.08] py-14 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs font-semibold tracking-wide text-[#635bff]">
            The Workshop Gallery · Our Ideas, In 3D
          </p>
          <h1 className="mt-4 font-display text-5xl font-extrabold tracking-tight leading-[0.98] text-[#0a2540] sm:text-7xl lg:text-[84px]">
            Made to{' '}
            <span className="bg-gradient-to-r from-[#635bff] via-[#ff3d8b] to-[#ff6b2b] bg-clip-text text-transparent">
              Be Seen.
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#425466] sm:text-xl">
            Three distinct workshop creations — an orbital station, a product visualisation, and a hard-surface Droid Bot — presented alongside our interactive 3D studio.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => handleInspect3D('droid')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#635bff] px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_22px_rgba(99,91,255,0.3)] hover:bg-[#5248f0] transition-colors cursor-pointer"
            >
              <Box className="h-4 w-4" aria-hidden="true" />
              <span>Inspect 3D Droid Bot</span>
            </button>
            <p className="font-mono text-xs text-[#64748b]">
              03 Final Renders · 04 Interactive 3D Scenes
            </p>
          </div>
        </div>
      </section>

      {/* Detailed Project Case Studies */}
      {PROJECTS.map((project, index) => {
        const meshTone =
          index === 0
            ? 'from-[#60a5fa]/18 via-[#635bff]/16 to-[#a88bff]/18'
            : index === 1
              ? 'from-[#ff6b2b]/20 via-[#ff3d8b]/16 to-[#fbbf24]/18'
              : 'from-[#ff3d8b]/18 via-[#635bff]/18 to-[#60a5fa]/18';

        return (
          <section
            key={project.id}
            id={project.id}
            className="border-b border-[#0a2540]/[0.07] py-14 sm:py-20"
          >
            <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
              <p className="font-mono text-xs font-semibold tracking-wide text-[#635bff]">
                Project {project.number} · {project.category}
              </p>

              <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
                <h2 className="font-display text-4xl font-bold tracking-tight leading-[1.04] text-[#0a2540] sm:text-6xl">
                  {project.title}{' '}
                  <span className="text-[#425466]">{project.titleEmphasis}</span>
                </h2>
                <p className="text-sm font-medium text-[#425466]">{project.subtitle}</p>
              </div>

              {/* Render Frame inside Frosted Glass Bento Stage */}
              <div className="group relative mt-8 overflow-hidden rounded-2xl glass-card p-3 sm:p-5">
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -inset-4 bg-gradient-to-tr ${meshTone} blur-2xl opacity-75`}
                />

                <button
                  type="button"
                  onClick={() => onOpenLightbox(project)}
                  aria-label={`Open full-screen preview of ${project.title} ${project.titleEmphasis}`}
                  className="relative block w-full overflow-hidden rounded-xl bg-[#070b14] border border-white/70 p-3 sm:p-6 shadow-[0_18px_40px_rgba(15,23,42,0.16)] cursor-pointer"
                >
                  <img
                    src={project.imageSrc}
                    alt={project.imageAlt}
                    referrerPolicy="no-referrer"
                    className="mx-auto h-[240px] w-full object-contain sm:h-[420px] lg:h-[500px] transition-transform duration-500 group-hover:scale-[1.015]"
                  />
                </button>

                <div className="relative mt-4 flex flex-wrap items-center justify-between gap-3 px-1">
                  <span className="font-mono text-xs text-[#425466]">
                    Original Blender Workshop Render
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenLightbox(project)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md glass-button-secondary px-3 py-1.5 text-xs font-semibold text-[#0a2540] hover:text-[#635bff] transition-colors cursor-pointer"
                    >
                      <Expand className="h-3.5 w-3.5 text-[#635bff]" aria-hidden="true" />
                      <span>View Full Render</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInspect3D(project.scenePreset)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#635bff] px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(99,91,255,0.28)] hover:bg-[#5248f0] transition-colors cursor-pointer"
                    >
                      <Box className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Inspect 3D Model</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Project Narrative in Frosted Glass Panel */}
              <div className="mt-6 rounded-2xl glass-panel p-6 sm:p-8 lg:p-10">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
                  <div className="lg:col-span-5">
                    <p className="font-mono text-xs font-semibold tracking-wide text-[#e11d74]">
                      The Idea
                    </p>
                    <p className="mt-3 text-lg sm:text-xl font-semibold leading-relaxed text-[#0a2540]">
                      {project.lead}
                    </p>
                  </div>

                  <div className="lg:col-span-7 space-y-4">
                    {project.paragraphs.map((text, idx) => (
                      <p
                        key={idx}
                        className="text-sm sm:text-base leading-relaxed text-[#425466]"
                      >
                        {text}
                      </p>
                    ))}

                    <p className="pt-2 font-mono text-xs font-medium text-[#64748b]">
                      {project.details.join(' · ')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
      })}

      {/* Interactive 3D Studio Section */}
      <section id="studio-lab" className="py-16 sm:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold tracking-wide text-[#635bff]">
                Interactive 3D Studio
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0a2540] sm:text-5xl">
                Bring a model <span className="text-[#425466]">to life.</span>
              </h2>
              <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#425466]">
                Orbit our articulated Droid Bot and Blender scenes in real-time Three.js, toggle viewport shading (Lit, Clay, Wireframe), separate mechanical assemblies with the Explode slider, or load your own .glb / .gltf export locally.
              </p>
            </div>
          </div>

          {!suspend3D ? (
            <StudioLab
              preset={activePreset}
              onPresetChange={onPresetChange}
              fullscreen={false}
              onToggleFullscreen={onToggleFullscreen}
            />
          ) : (
            <div className="h-[420px] sm:h-[520px] lg:h-[600px] rounded-2xl glass-panel" />
          )}
        </div>
      </section>

      {/* Quote & Team CTA */}
      <section className="py-8 sm:py-12">
        <div className="mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl glass-panel p-8 sm:p-10">
            <p className="font-mono text-xs font-semibold tracking-wide text-[#e11d74]">
              Two Different Approaches
            </p>
            <blockquote className="mt-4 font-display text-2xl font-bold tracking-tight leading-snug text-[#0a2540] sm:text-4xl lg:text-5xl">
              From the scale of a space station to the details of a coffee break —{' '}
              <span className="bg-gradient-to-r from-[#635bff] via-[#ff3d8b] to-[#ff6b2b] bg-clip-text text-transparent">
                3D gives ideas a form.
              </span>
            </blockquote>
            <p className="mt-4 text-sm font-medium text-[#425466]">
              All three projects are presented as collaborative workshop work.
            </p>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl glass-panel p-7 sm:p-10">
            <div>
              <p className="font-mono text-xs font-semibold tracking-wide text-[#635bff]">
                The People Behind the Presentation
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#0a2540] sm:text-4xl">
                Meet our <span className="text-[#425466]">team.</span>
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('team')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#635bff] px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(99,91,255,0.3)] hover:bg-[#5248f0] transition-colors cursor-pointer"
            >
              <span>Meet the team</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
