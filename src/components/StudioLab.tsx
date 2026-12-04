import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  RotateCcw,
  Upload,
  Pause,
  Play,
} from 'lucide-react';
import WorkshopCanvas from '../three/WorkshopCanvas';
import {
  SCENE_PRESETS,
  ScenePresetId,
  ShadingMode,
  validateModelFile,
} from '../utils/workshopData';

interface StudioLabProps {
  preset: ScenePresetId;
  onPresetChange: (preset: ScenePresetId) => void;
  fullscreen?: boolean;
  onToggleFullscreen?: (open: boolean) => void;
}

const SHADING_OPTIONS: Array<{ id: ShadingMode; label: string }> = [
  { id: 'lit', label: 'Lit' },
  { id: 'clay', label: 'Clay' },
  { id: 'wireframe', label: 'Wireframe' },
];

export default function StudioLab({
  preset,
  onPresetChange,
  fullscreen = false,
  onToggleFullscreen,
}: StudioLabProps) {
  const [shadingMode, setShadingMode] = useState<ShadingMode>('lit');
  const [explode, setExplode] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [customModelUrl, setCustomModelUrl] = useState<string | null>(null);
  const [customModelName, setCustomModelName] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Drag to orbit · Scroll or pinch to zoom · Choose a Blender scene or load a local .glb / .gltf file.',
  );
  const [statusError, setStatusError] = useState(false);

  const activeUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (activeUrlRef.current) {
        URL.revokeObjectURL(activeUrlRef.current);
      }
    };
  }, []);

  // Keyboard shortcuts: H toggles dock, Escape exits fullscreen
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'Escape' && fullscreen && onToggleFullscreen) {
        onToggleFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fullscreen, onToggleFullscreen]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const check = validateModelFile(file.name, file.size);
    if (!check.valid) {
      setStatusError(true);
      setStatusMessage(check.message);
      e.target.value = '';
      return;
    }

    if (activeUrlRef.current) {
      URL.revokeObjectURL(activeUrlRef.current);
    }
    const nextUrl = URL.createObjectURL(file);
    activeUrlRef.current = nextUrl;
    setStatusError(false);
    setCustomModelName(file.name);
    setCustomModelUrl(nextUrl);
    setExplode(0);
    onPresetChange('custom');
    setStatusMessage(check.message);
  };

  const activePresetMeta = SCENE_PRESETS.find((p) => p.id === preset);
  const titleLabel =
    preset === 'custom' && customModelName
      ? customModelName
      : activePresetMeta?.label || 'Studio Core';

  const subtitleLabel =
    preset === 'custom'
      ? 'Local Blender Export (.glb / .gltf)'
      : activePresetMeta?.subtitle || 'Interactive 3D Viewport';

  return (
    <div
      className={
        fullscreen
          ? 'fixed inset-0 z-50 flex flex-col bg-[#080d18]'
          : 'relative w-full'
      }
      data-testid={fullscreen ? 'studio-fullscreen' : 'studio-embedded'}
    >
      <div className={fullscreen ? 'relative w-full h-full' : 'rounded-2xl glass-panel p-2'}>
        <div
          className={
            fullscreen
              ? 'relative w-full h-full overflow-hidden bg-[#080d18]'
              : 'relative w-full h-[420px] sm:h-[520px] lg:h-[600px] overflow-hidden rounded-xl border border-[#0a2540]/15 bg-[#080d18]'
          }
        >
          {/* Full-bleed 3D WebGL Canvas */}
          <WorkshopCanvas
            preset={preset}
            shadingMode={shadingMode}
            explode={explode}
            autoRotate={autoRotate}
            customModelUrl={customModelUrl}
            customModelName={customModelName}
            resetSignal={resetSignal}
            testId={fullscreen ? 'studio-canvas-fullscreen' : 'studio-canvas-embedded'}
            onModelStatus={({ state, message }) => {
              setStatusError(state === 'error');
              setStatusMessage(message);
            }}
          />

          {/* Minimal Top-Left Scene Title Overlay (WebGL-safe rgba glass, zero backdrop-filter) */}
          <div className="pointer-events-none absolute top-3 left-3 sm:top-4 sm:left-4 z-10 max-w-[calc(100%-6rem)] rounded-xl glass-webgl-hud px-3.5 py-2">
            <p className="font-display text-xs sm:text-sm font-semibold text-[#f3f6fb] truncate">
              {titleLabel}
            </p>
            <p className="text-[11px] text-[#9aa6b8] truncate">{subtitleLabel}</p>
          </div>

          {/* Top-Right Single Action: Expand or Exit Studio */}
          {onToggleFullscreen && (
            <button
              type="button"
              onClick={() => onToggleFullscreen(!fullscreen)}
              aria-label={fullscreen ? 'Exit fullscreen 3D studio' : 'Expand 3D studio to fullscreen'}
              className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 inline-flex min-h-[40px] items-center gap-2 rounded-xl glass-webgl-hud px-3.5 py-2 text-xs font-semibold text-[#f3f6fb] hover:border-[#a5b4fc] transition-colors cursor-pointer"
            >
              {fullscreen ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5 text-[#a5b4fc]" aria-hidden="true" />
                  <span>Exit Studio</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5 text-[#a5b4fc]" aria-hidden="true" />
                  <span className="hidden sm:inline">Fullscreen</span>
                </>
              )}
            </button>
          )}

          {/* Unified Collapsible Bottom Control Dock (zero side panels) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-3 sm:bottom-4 z-10 flex flex-col items-center px-3">
            <button
              type="button"
              onClick={() => setDockCollapsed((prev) => !prev)}
              aria-expanded={!dockCollapsed}
              className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-xl glass-webgl-hud px-3 py-1 text-[11px] font-medium text-[#cbd5e1] hover:text-white hover:border-[#a5b4fc] transition-colors cursor-pointer"
            >
              {dockCollapsed ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5 text-[#a5b4fc]" aria-hidden="true" />
                  <span>Show Controls</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5 text-[#a5b4fc]" aria-hidden="true" />
                  <span>Hide Controls</span>
                </>
              )}
            </button>

            {!dockCollapsed && (
              <div
                className="pointer-events-auto w-full max-w-[min(1060px,96%)] rounded-2xl glass-webgl-hud p-2 sm:px-3 sm:py-2.5"
                role="region"
                aria-label="3D viewport controls"
              >
                <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-2">
                  {/* Scene Switcher */}
                  <div className="flex flex-wrap items-center gap-1 rounded-xl bg-white/[0.06] border border-white/12 p-1">
                    {SCENE_PRESETS.map((item) => {
                      const active = preset === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onPresetChange(item.id);
                            setStatusError(false);
                            setStatusMessage(
                              `${item.label} · Drag to orbit, scroll to zoom.`,
                            );
                          }}
                          className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#635bff] text-white shadow-[0_0_16px_rgba(99,91,255,0.45)]'
                              : 'text-[#cbd5e1] hover:bg-white/[0.06] hover:text-white'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                        preset === 'custom'
                          ? 'bg-[#635bff] text-white shadow-[0_0_16px_rgba(99,91,255,0.45)]'
                          : 'text-[#cbd5e1] hover:bg-white/[0.08] hover:text-white'
                      }`}
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Load .glb</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".glb,.gltf,model/gltf-binary,model/gltf+json"
                      onChange={handleFileChange}
                      className="sr-only"
                      aria-label="Choose a .glb or .gltf 3D model file"
                    />
                  </div>

                  {/* Shading Mode */}
                  <div className="flex items-center gap-1 rounded-xl bg-white/[0.06] border border-white/12 p-1">
                    {SHADING_OPTIONS.map((mode) => {
                      const active = shadingMode === mode.id;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => setShadingMode(mode.id)}
                          className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                            active
                              ? 'bg-white/18 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]'
                              : 'text-[#9aa6b8] hover:text-white'
                          }`}
                        >
                          {mode.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explode Slider + Camera Tools */}
                  <div className="flex flex-wrap items-center gap-2">
                    {preset !== 'custom' && (
                      <label className="flex items-center gap-1.5 text-xs text-[#cbd5e1]">
                        <span className="whitespace-nowrap">Explode</span>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.01}
                          value={explode}
                          onChange={(e) => setExplode(parseFloat(e.target.value))}
                          aria-label="Exploded view separation"
                          className="w-16 sm:w-20 accent-[#635bff] cursor-pointer"
                        />
                      </label>
                    )}

                    <button
                      type="button"
                      onClick={() => setAutoRotate((prev) => !prev)}
                      aria-label={autoRotate ? 'Pause rotation' : 'Resume rotation'}
                      aria-pressed={autoRotate}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/16 bg-white/[0.05] px-2.5 py-1 text-xs font-medium text-[#cbd5e1] hover:border-white/35 hover:bg-white/[0.1] hover:text-white transition-colors cursor-pointer"
                    >
                      {autoRotate ? (
                        <>
                          <Pause className="h-3.5 w-3.5 text-[#a5b4fc]" aria-hidden="true" />
                          <span className="hidden sm:inline">Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5 text-[#a5b4fc]" aria-hidden="true" />
                          <span className="hidden sm:inline">Rotate</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setExplode(0);
                        setResetSignal((n) => n + 1);
                      }}
                      aria-label="Reset camera view"
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/16 bg-white/[0.05] px-2.5 py-1 text-xs font-medium text-[#cbd5e1] hover:border-white/35 hover:bg-white/[0.1] hover:text-white transition-colors cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-[#a5b4fc]" aria-hidden="true" />
                      <span className="hidden sm:inline">Reset</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Accessible Status Line below embedded viewport */}
      {!fullscreen && (
        <p
          role="status"
          className={`mt-3 font-mono text-xs ${
            statusError ? 'text-[#dc2626]' : 'text-[#425466]'
          }`}
        >
          {statusMessage}
        </p>
      )}
    </div>
  );
}
