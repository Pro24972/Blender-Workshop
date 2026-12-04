import { useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronRight, Maximize2 } from 'lucide-react';
import WorkshopCanvas from '../three/WorkshopCanvas';
import {
  PageId,
  ProjectItem,
  PROJECTS,
  SCENE_PRESETS,
  ScenePresetId,
  WHY_3D_STEPS,
} from '../utils/workshopData';

interface HomePageProps {
  onNavigate: (page: PageId, anchor?: string) => void;
  onOpenLightbox: (project: ProjectItem) => void;
  onOpenFullscreenStudio: (preset: ScenePresetId) => void;
  suspend3D?: boolean;
}

export default function HomePage({
  onNavigate,
  onOpenLightbox,
  onOpenFullscreenStudio,
  suspend3D = false,
}: HomePageProps) {
  const [heroPreset, setHeroPreset] = useState<Exclude<ScenePresetId, 'custom'>>('droid');

  const topBentoProjects = PROJECTS.slice(0, 2);
  const featuredWideProject = PROJECTS[2]; // Droid Bot wide bento card

  return (
    <div>
      {/* Hero Split */}
      <section className="mx-auto max-w-[1200px] px-4 pt-10 pb-12 sm:px-6 lg:px-8 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Typographic Column */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="font-mono text-xs font-medium tracking-wide text-[#425466]">
              Workshop Showcase · 03 Final Renders · 04 Interactive Scenes
            </p>
            <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight leading-[1.02] text-[#0a2540] sm:text-5xl lg:text-[64px]">
              Beyond{' '}
              <span className="bg-gradient-to-r from-[#635bff] via-[#ff3d8b] to-[#ff6b2b] bg-clip-text text-transparent">
                Imagination.
              </span>{' '}
              <span className="block mt-2 text-2xl font-bold leading-[1.15] text-[#425466] sm:text-3xl lg:text-[34px]">
                Discover how creative ideas become 3D objects, scenes and visual stories.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#425466]">
              A shared look inside our Blender workshop — exploring hard-surface modelling, lighting, materials, and real-time 3D inspection.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#635bff] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_26px_rgba(99,91,255,0.32)] hover:bg-[#5248f0] transition-colors cursor-pointer"
              >
                <span>Explore our projects</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('blender')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md glass-button-secondary px-4 py-2.5 text-sm font-semibold text-[#0a2540] hover:text-[#635bff] transition-colors cursor-pointer"
              >
                <span>What is Blender?</span>
                <ArrowRight className="h-4 w-4 text-[#635bff]" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-8 font-mono text-xs text-[#64748b]">
              Made Together · Shared With You
            </p>
          </div>

          {/* Right Live Interactive 3D Stage inside Frosted Light-Glass Frame */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="flex-1 rounded-2xl glass-panel p-2 flex flex-col">
              <div className="relative flex-1 min-h-[360px] sm:min-h-[420px] lg:min-h-[460px] overflow-hidden rounded-xl bg-[#0a101d] border border-[#0a2540]/15">
                {!suspend3D && (
                  <WorkshopCanvas
                    preset={heroPreset}
                    shadingMode="lit"
                    explode={0}
                    autoRotate={true}
                    customModelUrl={null}
                    resetSignal={0}
                    testId="hero-canvas"
                  />
                )}

                {/* Top-Right Expand Button (WebGL HUD glass sheen without backdrop-filter) */}
                <button
                  type="button"
                  onClick={() => onOpenFullscreenStudio(heroPreset)}
                  aria-label="Open fullscreen 3D studio"
                  className="absolute top-3 right-3 z-10 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg glass-webgl-hud px-3 py-1.5 text-xs font-semibold text-white hover:border-[#a5b4fc] transition-colors cursor-pointer"
                >
                  <Maximize2 className="h-3.5 w-3.5 text-[#a5b4fc]" aria-hidden="true" />
                  <span>3D Studio</span>
                </button>

                {/* Compact Bottom Preset Bar */}
                <div className="absolute inset-x-3 bottom-3 z-10 flex flex-wrap items-center justify-between gap-2 rounded-xl glass-webgl-hud px-2.5 py-2">
                  <div className="flex flex-wrap items-center gap-1">
                    {SCENE_PRESETS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setHeroPreset(item.id)}
                        className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                          heroPreset === item.id
                            ? 'bg-[#635bff] text-white shadow-[0_4px_14px_rgba(99,91,255,0.45)]'
                            : 'text-[#cbd5e1] hover:bg-white/[0.08] hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                  <span className="hidden sm:inline font-mono text-[11px] text-[#94a3b8]">
                    Drag to orbit
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Frosted Glass Strip below Hero (Stripe proof-row cadence) */}
        <div className="mt-10 grid grid-cols-1 divide-y divide-[#0a2540]/10 rounded-2xl glass-panel sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="px-6 py-4">
            <p className="font-mono text-xs font-semibold text-[#635bff] tabular-nums">
              03 Final Renders
            </p>
            <p className="mt-1 text-sm font-medium text-[#0a2540]">
              Space Station, Donut &amp; Coffee &amp; Droid Bot
            </p>
          </div>
          <div className="px-6 py-4">
            <p className="font-mono text-xs font-semibold text-[#e11d74] tabular-nums">
              04 Interactive Scenes
            </p>
            <p className="mt-1 text-sm font-medium text-[#0a2540]">
              Droid Bot, Space Station, Donut &amp; Core
            </p>
          </div>
          <div className="px-6 py-4">
            <p className="font-mono text-xs font-semibold text-[#ea580c] tabular-nums">
              04 Student Creators
            </p>
            <p className="mt-1 text-sm font-medium text-[#0a2540]">
              Collaborative Blender Workshop
            </p>
          </div>
        </div>
      </section>

      {/* Architectural Horizontal Rule + 01. The Big Idea */}
      <section className="border-t border-[#0a2540]/[0.07] py-12 sm:py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl glass-panel p-7 sm:p-10 lg:p-12">
            {/* Soft interior gradient wash visible through glass */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gradient-to-br from-[#ff6b2b]/16 via-[#ff3d8b]/14 to-[#635bff]/14 blur-2xl"
            />
            <p className="relative font-mono text-xs font-semibold tracking-wide text-[#635bff]">
              01. The Big Idea
            </p>
            <div className="relative mt-4 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-6">
                <h2 className="font-display text-3xl font-bold tracking-tight leading-[1.08] text-[#0a2540] sm:text-5xl">
                  What if you could build an idea?{' '}
                  <span className="text-[#425466]">
                    From a simple cube to a finished visual story.
                  </span>
                </h2>
              </div>
              <div className="lg:col-span-6 max-w-xl">
                <p className="text-base sm:text-lg font-semibold leading-relaxed text-[#0a2540]">
                  That is the exciting possibility of 3D design.
                </p>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#425466]">
                  In our Blender workshop, we explored a digital space where imagination meets practical skills. We learned how a simple starting shape can be developed into something recognisable, detailed and ready to present.
                </p>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#425466]">
                  This website shares what Blender can do, what we explored as a team, and our interactive 3D scenes and rendered projects.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('blender')}
                  className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-md glass-button-secondary px-4 py-2 text-sm font-semibold text-[#0a2540] hover:text-[#635bff] transition-colors cursor-pointer"
                >
                  <span>Discover the world of Blender</span>
                  <ArrowUpRight className="h-4 w-4 text-[#635bff]" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02. Why 3D? */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 rounded-2xl glass-panel p-7 sm:p-8">
              <p className="font-mono text-xs font-semibold tracking-wide text-[#e11d74]">
                02. Why 3D?
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight leading-[1.08] text-[#0a2540] sm:text-4xl">
                More than making things look real.{' '}
                <span className="text-[#425466]">
                  A structured craft from concept to render.
                </span>
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#425466]">
                3D design brings together creativity and careful thinking. It asks us to imagine an object, plan how it is built, make choices about its appearance, and refine the result.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('blender')}
                className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#635bff] px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(99,91,255,0.28)] hover:bg-[#5248f0] transition-colors cursor-pointer"
              >
                <span>Explore what Blender makes possible</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {WHY_3D_STEPS.map((step, i) => {
                const washColors = [
                  'from-[#635bff]/12 to-[#60a5fa]/10',
                  'from-[#ff3d8b]/12 to-[#a88bff]/10',
                  'from-[#ff6b2b]/12 to-[#fbbf24]/10',
                  'from-[#0ea5e9]/12 to-[#635bff]/10',
                ];
                return (
                  <article
                    key={step.number}
                    className="relative overflow-hidden rounded-2xl glass-card p-6 transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute -right-10 -bottom-10 h-36 w-36 rounded-full bg-gradient-to-br ${washColors[i % washColors.length]} blur-xl`}
                    />
                    <span className="relative font-mono text-xs font-semibold text-[#635bff] tabular-nums">
                      {step.number}
                    </span>
                    <h3 className="relative mt-2.5 font-display text-lg font-bold text-[#0a2540]">
                      {step.title}
                    </h3>
                    <p className="relative mt-1.5 text-sm leading-relaxed text-[#425466]">
                      {step.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 03. Selected Work — Stripe Bento Grid Layout */}
      <section className="border-t border-[#0a2540]/[0.07] py-12 sm:py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-3xl">
              <p className="font-mono text-xs font-semibold tracking-wide text-[#635bff]">
                03. Selected Work
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight leading-[1.08] text-[#0a2540] sm:text-4xl lg:text-5xl">
                Ideas, made visible.{' '}
                <span className="text-[#425466]">
                  Three workshop creations — designed to inspect up close or orbit in 3D.
                </span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-md glass-button-secondary px-4 py-2 text-sm font-semibold text-[#0a2540] hover:text-[#635bff] transition-colors cursor-pointer"
            >
              <span>View all projects</span>
              <ArrowUpRight className="h-4 w-4 text-[#635bff]" aria-hidden="true" />
            </button>
          </div>

          {/* Stripe-style Bento Grid: Asymmetric top row (7 + 5) + wide featured Droid Bot card below */}
          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {topBentoProjects.map((project, index) => {
              const spanClass = index === 0 ? 'lg:col-span-7' : 'lg:col-span-5';
              const backdropMesh =
                index === 0
                  ? 'from-[#ff6b2b]/22 via-[#ff3d8b]/18 to-[#635bff]/18'
                  : 'from-[#a88bff]/22 via-[#ff3d8b]/16 to-[#fbbf24]/20';

              return (
                <article
                  key={project.id}
                  className={`${spanClass} group relative overflow-hidden rounded-2xl glass-card flex flex-col justify-between p-6 transition-transform duration-200 hover:-translate-y-1`}
                >
                  {/* Vivid mesh aura behind the media preview (Stripe bento style) */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-4 bottom-4 h-[62%] rounded-2xl bg-gradient-to-tr ${backdropMesh} blur-2xl opacity-80`}
                  />

                  <div className="relative flex items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-xs font-medium text-[#64748b]">
                        {project.number} · {project.category}
                      </p>
                      <h3 className="mt-1.5 font-display text-xl sm:text-2xl font-bold text-[#0a2540]">
                        {project.title} {project.titleEmphasis}
                      </h3>
                      <p className="mt-1 text-sm text-[#425466]">{project.subtitle}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onNavigate('projects', project.id)}
                      aria-label={`Open ${project.title} ${project.titleEmphasis} case study`}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#635bff]/10 text-[#635bff] hover:bg-[#635bff] hover:text-white transition-colors cursor-pointer"
                    >
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Embedded Render Frame */}
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(project)}
                    aria-label={`Inspect ${project.title} ${project.titleEmphasis} render`}
                    className="relative mt-5 h-[230px] sm:h-[260px] w-full overflow-hidden rounded-xl bg-[#070b14] border border-white/60 shadow-[0_14px_34px_rgba(15,23,42,0.16)] cursor-pointer"
                  >
                    <img
                      src={project.imageSrc}
                      alt={project.imageAlt}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full transition-transform duration-500 group-hover:scale-[1.03] ${
                        project.id === 'donut' ? 'object-cover' : 'object-contain p-3'
                      }`}
                    />
                  </button>

                  <div className="relative mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
                    <span className="text-xs font-medium text-[#425466]">
                      {project.details.slice(0, 3).join(' · ')}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('projects', project.id)}
                      className="text-xs font-semibold text-[#635bff] hover:text-[#4338ca] transition-colors cursor-pointer"
                    >
                      Open Case Study →
                    </button>
                  </div>
                </article>
              );
            })}

            {/* Wide Bottom Bento Card for Project 03: Droid Bot */}
            {featuredWideProject && (
              <article className="lg:col-span-12 group relative overflow-hidden rounded-2xl glass-card p-6 sm:p-8 transition-transform duration-200 hover:-translate-y-1">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -bottom-12 h-80 w-3/4 rounded-full bg-gradient-to-l from-[#635bff]/22 via-[#ff3d8b]/18 to-[#ff6b2b]/18 blur-2xl"
                />

                <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-5">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-mono text-xs font-semibold text-[#635bff]">
                        {featuredWideProject.number} · {featuredWideProject.category}
                      </p>
                    </div>
                    <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0a2540]">
                      {featuredWideProject.title} {featuredWideProject.titleEmphasis}
                    </h3>
                    <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#425466]">
                      {featuredWideProject.lead}
                    </p>
                    <p className="mt-3 font-mono text-xs text-[#64748b]">
                      {featuredWideProject.details.join(' · ')}
                    </p>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onOpenFullscreenStudio('droid')}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#635bff] px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(99,91,255,0.28)] hover:bg-[#5248f0] transition-colors cursor-pointer"
                      >
                        <span>Orbit 3D Droid Bot</span>
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('projects', featuredWideProject.id)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md glass-button-secondary px-4 py-2 text-xs font-semibold text-[#0a2540] hover:text-[#635bff] transition-colors cursor-pointer"
                      >
                        <span>Open Case Study</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#635bff]" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-7">
                    <button
                      type="button"
                      onClick={() => onOpenLightbox(featuredWideProject)}
                      aria-label={`Inspect ${featuredWideProject.title} ${featuredWideProject.titleEmphasis} render`}
                      className="relative h-[250px] sm:h-[300px] w-full overflow-hidden rounded-xl bg-[#070b14] border border-white/70 shadow-[0_18px_40px_rgba(15,23,42,0.18)] cursor-pointer"
                    >
                      <img
                        src={featuredWideProject.imageSrc}
                        alt={featuredWideProject.imageAlt}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain p-3 transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </button>
                  </div>
                </div>
              </article>
            )}
          </div>
        </div>
      </section>

      {/* Quote Band */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl glass-panel p-8 sm:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-20 -bottom-20 h-64 w-64 rounded-full bg-gradient-to-tr from-[#635bff]/16 to-[#ff3d8b]/14 blur-2xl"
            />
            <p className="relative font-mono text-xs font-semibold tracking-wide text-[#e11d74]">
              A Workshop Is a Journey
            </p>
            <blockquote className="relative mt-4 font-display text-2xl font-bold tracking-tight leading-snug text-[#0a2540] sm:text-4xl lg:text-5xl">
              “Every finished image begins with a question:{' '}
              <span className="bg-gradient-to-r from-[#635bff] via-[#ff3d8b] to-[#ff6b2b] bg-clip-text text-transparent">
                what can we create?
              </span>”
            </blockquote>
            <p className="relative mt-4 text-sm font-medium text-[#425466]">
              Thank you for being part of our creative journey.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
