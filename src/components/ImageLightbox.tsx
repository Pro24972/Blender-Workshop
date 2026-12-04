import { useEffect } from 'react';
import { X, Box } from 'lucide-react';
import { ProjectItem, ScenePresetId } from '../utils/workshopData';

interface ImageLightboxProps {
  project: ProjectItem | null;
  onClose: () => void;
  onInspect3D: (preset: ScenePresetId) => void;
}

export default function ImageLightbox({
  project,
  onClose,
  onInspect3D,
}: ImageLightboxProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#eef3fb]/80 backdrop-blur-2xl p-4 sm:p-6 lg:p-8"
    >
      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-medium tracking-wider text-[#635bff]">
            Project {project.number} · {project.category}
          </p>
          <h2 id="lightbox-title" className="font-display text-lg sm:text-2xl font-bold text-[#0a2540]">
            {project.title} {project.titleEmphasis}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close image preview"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl glass-button-secondary text-[#0a2540] hover:text-[#635bff] transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main High-Resolution Render Stage inside frosted glass frame */}
      <div className="mx-auto my-4 flex min-h-0 w-full max-w-[1280px] flex-1 items-center justify-center overflow-hidden rounded-2xl glass-panel p-2 sm:p-4">
        <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-xl bg-[#070b14] p-3 sm:p-6">
          <img
            src={project.imageSrc}
            alt={project.imageAlt}
            referrerPolicy="no-referrer"
            className="max-h-full max-w-full object-contain rounded-lg"
          />
        </div>
      </div>

      {/* Footer Info & 3D Action */}
      <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-4">
        <p className="text-xs sm:text-sm text-[#425466]">
          Collaborative Blender Workshop Render · {project.details.join(' · ')}
        </p>

        <button
          type="button"
          onClick={() => {
            onClose();
            onInspect3D(project.scenePreset);
          }}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#635bff] px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_22px_rgba(99,91,255,0.32)] hover:bg-[#5248f0] transition-colors cursor-pointer"
        >
          <Box className="h-4 w-4" aria-hidden="true" />
          Inspect Interactive 3D Scene
        </button>
      </div>
    </div>
  );
}
