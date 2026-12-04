import { ChevronRight } from 'lucide-react';
import { PageId, TEAM_MEMBERS } from '../utils/workshopData';

interface TeamPageProps {
  onNavigate: (page: PageId) => void;
}

export default function TeamPage({ onNavigate }: TeamPageProps) {
  return (
    <div>
      {/* Page Hero */}
      <section className="border-b border-[#0a2540]/[0.08] py-14 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs font-semibold tracking-wide text-[#635bff]">
            Four People · One Shared Presentation · The People Behind the Ideas
          </p>
          <h1 className="mt-4 font-display text-5xl font-extrabold tracking-tight leading-[0.98] text-[#0a2540] sm:text-7xl lg:text-[84px]">
            Built on{' '}
            <span className="bg-gradient-to-r from-[#635bff] via-[#ff3d8b] to-[#ff6b2b] bg-clip-text text-transparent">
              Teamwork.
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#425466] sm:text-xl">
            This workshop showcase is a shared effort — learning, experimenting and presenting our creative work together.
          </p>
        </div>
      </section>

      {/* Team Roster */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs font-semibold tracking-wide text-[#635bff]">
            Our Workshop Team
          </p>

          <div className="mt-4 grid grid-cols-1 items-end gap-6 lg:grid-cols-12 lg:gap-12">
            <h2 className="lg:col-span-6 font-display text-3xl font-bold tracking-tight leading-[1.08] text-[#0a2540] sm:text-5xl">
              Different perspectives.{' '}
              <span className="text-[#425466]">One creative journey.</span>
            </h2>
            <p className="lg:col-span-6 text-sm sm:text-base leading-relaxed text-[#425466]">
              We are presenting our exploration of Blender as a team. The projects and ideas in this showcase are shared work, and every member is part of the group behind this presentation.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM_MEMBERS.map((member, idx) => {
              const avatarGrad = [
                'from-[#635bff]/18 via-[#60a5fa]/14 to-[#a88bff]/18',
                'from-[#ff3d8b]/18 via-[#a88bff]/14 to-[#635bff]/18',
                'from-[#ff6b2b]/18 via-[#ff3d8b]/14 to-[#fbbf24]/18',
                'from-[#0ea5e9]/18 via-[#635bff]/14 to-[#ff3d8b]/16',
              ][idx % 4];
              return (
                <article
                  key={member.number}
                  className="flex flex-col justify-between rounded-2xl glass-card p-6 transition-transform duration-200 hover:-translate-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#635bff] tabular-nums">
                      {member.number}
                    </span>
                    <span className="font-mono text-[11px] text-[#64748b]">Creator</span>
                  </div>

                  <div
                    aria-hidden="true"
                    className={`my-6 flex h-16 w-16 items-center justify-center rounded-xl border border-white/80 bg-gradient-to-br ${avatarGrad} font-display text-3xl font-bold text-[#0a2540] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_20px_rgba(15,23,42,0.06)]`}
                  >
                    {member.initial}
                  </div>

                  <div>
                    <h3 className="font-display text-base font-bold text-[#0a2540]">
                      {member.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#64748b]">Blender Workshop</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Takeaway Message */}
      <section className="py-10 sm:py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl glass-panel p-8 sm:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-gradient-to-tr from-[#ff6b2b]/14 via-[#ff3d8b]/14 to-[#635bff]/16 blur-2xl"
            />
            <div className="relative max-w-3xl">
              <p className="font-mono text-xs font-semibold tracking-wide text-[#e11d74]">
                What We Hope You Take Away
              </p>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight leading-[1.1] text-[#0a2540] sm:text-5xl">
                Creativity grows when{' '}
                <span className="bg-gradient-to-r from-[#635bff] via-[#ff3d8b] to-[#ff6b2b] bg-clip-text text-transparent">
                  we make things together.
                </span>
              </h2>
              <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#425466]">
                Our goal today is to give you a glimpse of the world of 3D creation: the ideas behind it, the process of bringing a scene together, and the satisfaction of seeing a finished render.
              </p>
              <p className="mt-6 text-base font-semibold text-[#0a2540]">
                Thank you for taking the time to explore our work.
              </p>

              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="mt-8 inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#635bff] px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_26px_rgba(99,91,255,0.3)] hover:bg-[#5248f0] transition-colors cursor-pointer"
              >
                <span>Explore Our 3D Projects</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
