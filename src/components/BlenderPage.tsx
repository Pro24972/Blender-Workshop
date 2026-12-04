import { Box, Layers, Lightbulb, Camera, ChevronRight } from 'lucide-react';
import { BLENDER_PROCESS, BLENDER_USES, PageId } from '../utils/workshopData';

interface BlenderPageProps {
  onNavigate: (page: PageId, anchor?: string) => void;
}

const PROCESS_ICONS = [Box, Layers, Lightbulb, Camera];

export default function BlenderPage({ onNavigate }: BlenderPageProps) {
  return (
    <div>
      {/* Page Hero */}
      <section className="border-b border-[#0a2540]/[0.08] py-14 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs font-semibold tracking-wide text-[#635bff]">
            A Tool for Creative Thinking · First, The Tool
          </p>
          <h1 className="mt-4 font-display text-5xl font-extrabold tracking-tight leading-[0.98] text-[#0a2540] sm:text-7xl lg:text-[84px]">
            Meet{' '}
            <span className="bg-gradient-to-r from-[#635bff] via-[#ff3d8b] to-[#ff6b2b] bg-clip-text text-transparent">
              Blender.
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#425466] sm:text-xl">
            A creative 3D software that helps people turn ideas into models, images, animations and visual experiences.
          </p>
          <p className="mt-8 font-mono text-xs text-[#64748b]">
            01. Understanding the Possibilities
          </p>
        </div>
      </section>

      {/* 01. What is Blender? */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl glass-panel p-7 sm:p-10 lg:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gradient-to-br from-[#635bff]/14 via-[#ff3d8b]/12 to-[#ff6b2b]/14 blur-2xl"
            />
            <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">
                <p className="font-mono text-xs font-semibold tracking-wide text-[#635bff]">
                  01. What Is Blender?
                </p>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight leading-[1.08] text-[#0a2540] sm:text-5xl">
                  A digital space to <span className="text-[#425466]">create in 3D.</span>
                </h2>
              </div>

              <div className="lg:col-span-7 max-w-2xl space-y-4">
                <p className="text-lg sm:text-xl font-semibold leading-relaxed text-[#0a2540]">
                  Blender is a free, open-source 3D creation tool.
                </p>
                <p className="text-sm sm:text-base leading-relaxed text-[#425466]">
                  It gives artists, designers, students and creators a place to build objects and worlds on a computer. A model can be simple and playful, or detailed and realistic. Once a scene is built, it can be given materials, lit, viewed through a camera and turned into a final image or animation.
                </p>
                <p className="text-sm sm:text-base leading-relaxed text-[#425466]">
                  Think of it as a digital workshop: instead of working with physical clay, wood or paint, we work with shapes, surfaces, light and virtual cameras.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02. The Creative Process */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs font-semibold tracking-wide text-[#e11d74]">
            02. The Creative Process
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight leading-[1.08] text-[#0a2540] sm:text-5xl">
            From a blank space to a <span className="text-[#425466]">finished scene.</span>
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {BLENDER_PROCESS.map((step, idx) => {
              const Icon = PROCESS_ICONS[idx] || Box;
              return (
                <article
                  key={step.number}
                  className="rounded-2xl glass-card p-6 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <span className="font-mono text-xs font-semibold text-[#635bff] tabular-nums">
                    {step.number}
                  </span>
                  <div className="mt-5 mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#635bff]/20 bg-gradient-to-br from-[#635bff]/12 to-[#ff3d8b]/10 text-[#635bff]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#0a2540]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#425466]">
                    {step.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 03. Where Can It Be Used? */}
      <section className="border-t border-[#0a2540]/[0.07] py-12 sm:py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold tracking-wide text-[#635bff]">
                03. Where Can It Be Used?
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0a2540] sm:text-5xl">
                One tool. <span className="text-[#425466]">Many worlds.</span>
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[#425466]">
              3D creation is used across many creative and professional fields.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            {BLENDER_USES.map((item) => (
              <article
                key={item.number}
                className="rounded-2xl glass-card p-6 sm:p-7 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <p className="font-mono text-xs font-semibold text-[#635bff]">
                  {item.number} · {item.domain}
                </p>
                <h3 className="mt-2.5 font-display text-2xl font-bold text-[#0a2540]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#425466]">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Band */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl glass-panel p-7 sm:p-10">
            <div>
              <p className="font-mono text-xs font-semibold tracking-wide text-[#635bff]">
                Next. See It in Action
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#0a2540] sm:text-4xl">
                Explore what we <span className="text-[#425466]">created.</span>
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#635bff] px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(99,91,255,0.3)] hover:bg-[#5248f0] transition-colors cursor-pointer"
            >
              <span>Visit the project gallery</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
