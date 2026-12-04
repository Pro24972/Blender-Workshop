import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { createProceduralTextures, TextureBundle } from './proceduralTextures';
import { buildProceduralPreset, ProceduralSceneModel } from './proceduralModels';
import {
  computeNormalizedModelTransform,
  computePartOffset,
  ScenePresetId,
  ShadingMode,
} from '../utils/workshopData';

export interface WorkshopCanvasProps {
  preset: ScenePresetId;
  shadingMode: ShadingMode;
  explode: number;
  autoRotate: boolean;
  customModelUrl: string | null;
  customModelName?: string | null;
  resetSignal: number;
  className?: string;
  testId?: string;
  onModelStatus?: (status: { state: 'idle' | 'loading' | 'ready' | 'error'; message: string }) => void;
}

// Pre-allocated scratch helpers outside render loop (zero GC)
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _box = new THREE.Box3();
const _size = new THREE.Vector3();
const _center = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export default function WorkshopCanvas({
  preset,
  shadingMode,
  explode,
  autoRotate,
  customModelUrl,
  customModelName,
  resetSignal,
  className = '',
  testId = 'workshop-canvas',
  onModelStatus,
}: WorkshopCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [isReady, setIsReady] = useState(false);

  // Store live reactive props in refs so WebGLRenderer mounts once and never tears down
  const stateRef = useRef({
    preset,
    shadingMode,
    targetExplode: explode,
    currentExplode: explode,
    autoRotate,
    customModelUrl,
    customModelName,
  });
  stateRef.current.preset = preset;
  stateRef.current.shadingMode = shadingMode;
  stateRef.current.targetExplode = explode;
  stateRef.current.autoRotate = autoRotate;
  stateRef.current.customModelUrl = customModelUrl;
  stateRef.current.customModelName = customModelName;

  const statusCallbackRef = useRef(onModelStatus);
  statusCallbackRef.current = onModelStatus;

  const engineRef = useRef<{
    applyPreset: (p: ScenePresetId, url: string | null) => void;
    applyShading: (mode: ShadingMode) => void;
    triggerCameraReset: () => void;
    requestRender: () => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgColor = new THREE.Color(0x0b0f17);
    scene.background = bgColor;
    scene.fog = new THREE.FogExp2(0x0b0f17, 0.04);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(2.75, 2.25, 3.65);

    // Mandatory procedural studio environment map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Warm / cool studio 3-point lighting rig
    const hemiLight = new THREE.HemisphereLight(0xc2dcff, 0x161b26, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5ea, 2.15);
    keyLight.position.set(4.8, 7.2, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -4.2;
    keyLight.shadow.camera.right = 4.2;
    keyLight.shadow.camera.top = 4.2;
    keyLight.shadow.camera.bottom = -4.2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.05);
    rimLight.position.set(-4.5, 3.0, -4.0);
    scene.add(rimLight);

    let rectLight: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      rectLight = new THREE.RectAreaLight(0xf0f7ff, 2.3, 3.5, 2.0);
      rectLight.position.set(-3.2, 3.4, 2.6);
      rectLight.lookAt(0, 1.0, 0);
      scene.add(rectLight);
    }

    // Subtle studio floor horizon ring (no z-fighting, offset below y=0)
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0e1420,
      roughness: 0.9,
      metalness: 0.12,
    });
    const floorGeo = new THREE.CircleGeometry(14, 64);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -0.02;
    floorMesh.receiveShadow = true;
    floorMesh.userData.skipShadingOverride = true;
    scene.add(floorMesh);

    const gridHelper = new THREE.GridHelper(12, 24, 0x293854, 0x151e2e);
    gridHelper.position.y = -0.005;
    gridHelper.userData.skipShadingOverride = true;
    scene.add(gridHelper);

    const textures: TextureBundle = createProceduralTextures(
      renderer.capabilities.getMaxAnisotropy(),
    );

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.6;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(0, 1.38, 0);

    // Shared shading override materials
    const clayMat = new THREE.MeshStandardMaterial({
      color: 0xdce2ea,
      roughness: 0.72,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
    });

    const modelHolder = new THREE.Group();
    scene.add(modelHolder);

    let activeProcedural: ProceduralSceneModel | null = null;
    let activeCustomGroup: THREE.Group | null = null;
    let activeMixer: THREE.AnimationMixer | null = null;
    let cameraTransitionActive = false;
    let defaultCamPos: [number, number, number] = [3.2, 2.35, 3.8];
    let defaultCamTarget: [number, number, number] = [0, 1.35, 0];

    const cancelTransition = () => {
      cameraTransitionActive = false;
    };
    controls.addEventListener('start', cancelTransition);

    function applyShadingToGroup(target: THREE.Object3D, mode: ShadingMode) {
      target.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (!mesh.isMesh || mesh.userData.skipShadingOverride) return;
        if (!mesh.userData.originalMaterial) {
          mesh.userData.originalMaterial = mesh.material;
        }
        if (mode === 'lit') {
          mesh.material = mesh.userData.originalMaterial;
        } else if (mode === 'clay') {
          mesh.material = clayMat;
        } else {
          mesh.material = wireMat;
        }
      });
    }

    function clearActiveModels() {
      if (activeProcedural) {
        modelHolder.remove(activeProcedural.root);
        activeProcedural.dispose();
        activeProcedural = null;
      }
      if (activeCustomGroup) {
        modelHolder.remove(activeCustomGroup);
        activeCustomGroup.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.geometry?.dispose();
            const orig = mesh.userData.originalMaterial || mesh.material;
            if (Array.isArray(orig)) orig.forEach((m) => m.dispose());
            else orig?.dispose();
          }
        });
        activeCustomGroup = null;
      }
      if (activeMixer) {
        activeMixer.stopAllAction();
        activeMixer = null;
      }
    }

    function setCameraGoal(pos: [number, number, number], target: [number, number, number], snap: boolean) {
      defaultCamPos = pos;
      defaultCamTarget = target;
      _camGoalPos.set(...pos);
      _camGoalTarget.set(...target);
      if (snap || isSoftwareGl) {
        camera.position.copy(_camGoalPos);
        controls.target.copy(_camGoalTarget);
        controls.update();
        cameraTransitionActive = false;
      } else {
        cameraTransitionActive = true;
      }
    }

    let loadSeq = 0;

    function loadScenePreset(nextPreset: ScenePresetId, nextUrl: string | null) {
      loadSeq += 1;
      const mySeq = loadSeq;

      if (nextPreset === 'custom' && nextUrl) {
        statusCallbackRef.current?.({
          state: 'loading',
          message: 'Loading Blender export in browser...',
        });
        const loader = new GLTFLoader();
        loader.load(
          nextUrl,
          (gltf) => {
            if (mySeq !== loadSeq) return;
            clearActiveModels();

            const wrapper = new THREE.Group();
            const modelRoot = gltf.scene;

            modelRoot.traverse((child) => {
              const mesh = child as THREE.Mesh;
              if (mesh.isMesh) {
                mesh.castShadow = !isSoftwareGl;
                mesh.receiveShadow = !isSoftwareGl;
              }
            });

            _box.setFromObject(modelRoot);
            _box.getSize(_size);
            _box.getCenter(_center);

            const normalized = computeNormalizedModelTransform(_size, _center, 2.7);
            modelRoot.scale.setScalar(normalized.scale);
            modelRoot.position.set(normalized.offset.x, normalized.offset.y, normalized.offset.z);
            wrapper.add(modelRoot);

            // Ground contact shadow
            const discGeo = new THREE.CircleGeometry(1.85, 40);
            const discMat = new THREE.MeshBasicMaterial({
              map: textures.radialShadow,
              transparent: true,
              opacity: 0.45,
              depthWrite: false,
            });
            const disc = new THREE.Mesh(discGeo, discMat);
            disc.rotation.x = -Math.PI / 2;
            disc.position.y = 0.015;
            disc.userData.skipShadingOverride = true;
            wrapper.add(disc);

            activeCustomGroup = wrapper;
            modelHolder.add(wrapper);

            if (gltf.animations && gltf.animations.length > 0) {
              activeMixer = new THREE.AnimationMixer(modelRoot);
              gltf.animations.forEach((clip) => activeMixer?.clipAction(clip).play());
            }

            applyShadingToGroup(wrapper, stateRef.current.shadingMode);
            setCameraGoal([2.9, 2.1, 3.4], [0, 0.9, 0], false);
            statusCallbackRef.current?.({
              state: 'ready',
              message: `${stateRef.current.customModelName || 'Custom model'} · Drag to rotate, scroll to zoom. Stays on this device.`,
            });
            requestRender();
          },
          undefined,
          () => {
            if (mySeq !== loadSeq) return;
            statusCallbackRef.current?.({
              state: 'error',
              message: 'Could not read that .glb/.gltf file. Try re-exporting from Blender with embedded textures.',
            });
          },
        );
        return;
      }

      clearActiveModels();
      const safePreset = nextPreset === 'custom' ? 'workshop' : nextPreset;
      activeProcedural = buildProceduralPreset(safePreset, textures);
      modelHolder.add(activeProcedural.root);
      applyShadingToGroup(activeProcedural.root, stateRef.current.shadingMode);
      setCameraGoal(
        activeProcedural.recommendedCameraPos,
        activeProcedural.recommendedTarget,
        mySeq === 1,
      );
      requestRender();
    }

    // Frame pacing & software-WebGL guard
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTimeMs = performance.now();
    let pendingSize: { w: number; h: number } | null = null;

    function applyExplodeState(factor: number) {
      if (!activeProcedural) return;
      for (let i = 0; i < activeProcedural.explodableParts.length; i++) {
        const part = activeProcedural.explodableParts[i];
        const [nx, ny, nz] = computePartOffset(part.basePos, part.explodeDir, factor);
        part.object.position.set(nx, ny, nz);
      }
    }

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function requestRender() {
      if (disposed) return;
      if (!isSoftwareGl) return; // GPU uses continuous rAF loop
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        if (pendingSize) {
          camera.aspect = pendingSize.w / pendingSize.h;
          camera.updateProjectionMatrix();
          renderer.setSize(pendingSize.w, pendingSize.h);
          pendingSize = null;
        }
        stateRef.current.currentExplode = stateRef.current.targetExplode;
        applyExplodeState(stateRef.current.currentExplode);
        controls.autoRotate = false;
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        afterDraw(done);
      });
    }

    // Continuous GPU loop (60fps with exponential damping & zero GC)
    function animateGpu() {
      if (disposed) return;
      const nowMs = performance.now();
      const delta = Math.min((nowMs - lastTimeMs) / 1000, 0.05);
      lastTimeMs = nowMs;

      // Exponentially damped exploded-view separation
      stateRef.current.currentExplode = THREE.MathUtils.damp(
        stateRef.current.currentExplode,
        stateRef.current.targetExplode,
        7.5,
        delta,
      );
      applyExplodeState(stateRef.current.currentExplode);

      // Gentle procedural idle motion when autoRotate is enabled
      if (activeProcedural && stateRef.current.autoRotate) {
        for (let i = 0; i < activeProcedural.animatedObjects.length; i++) {
          const item = activeProcedural.animatedObjects[i];
          item.object.rotation[item.axis] += item.speed * delta;
        }
      }

      if (activeMixer) {
        activeMixer.update(delta);
      }

      // Smooth damped camera preset transition
      if (cameraTransitionActive) {
        const k = 1 - Math.exp(-6 * delta);
        camera.position.lerp(_camGoalPos, k);
        controls.target.lerp(_camGoalTarget, k);
        if (
          camera.position.distanceToSquared(_camGoalPos) < 0.0008 &&
          controls.target.distanceToSquared(_camGoalTarget) < 0.0008
        ) {
          camera.position.copy(_camGoalPos);
          controls.target.copy(_camGoalTarget);
          cameraTransitionActive = false;
        }
      }

      controls.autoRotate = stateRef.current.autoRotate && !cameraTransitionActive;
      controls.autoRotateSpeed = 0.9;
      controls.update();

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animateGpu);
    }

    const onControlsChange = () => {
      if (isSoftwareGl) requestRender();
    };
    controls.addEventListener('change', onControlsChange);

    // ResizeObserver for crisp layout across desktop & mobile
    let prevW = width;
    let prevH = height;
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || disposed) return;
      const w = Math.max(Math.floor(entry.contentRect.width), 1);
      const h = Math.max(Math.floor(entry.contentRect.height), 1);
      if (w === prevW && h === prevH) return;
      prevW = w;
      prevH = h;
      if (isSoftwareGl) {
        pendingSize = { w, h };
        requestRender();
      } else {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      if (isSoftwareGl) requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    engineRef.current = {
      applyPreset: (p, url) => loadScenePreset(p, url),
      applyShading: (mode) => {
        if (activeProcedural) applyShadingToGroup(activeProcedural.root, mode);
        if (activeCustomGroup) applyShadingToGroup(activeCustomGroup, mode);
        if (isSoftwareGl) requestRender();
      },
      triggerCameraReset: () => {
        setCameraGoal(defaultCamPos, defaultCamTarget, false);
        if (isSoftwareGl) requestRender();
      },
      requestRender,
    };

    // Initial load (loadScenePreset calls requestRender once)
    loadScenePreset(stateRef.current.preset, stateRef.current.customModelUrl);
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
      frameId = requestAnimationFrame(animateGpu);
    }
    setIsReady(true);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', cancelTransition);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      clearActiveModels();
      floorGeo.dispose();
      floorMat.dispose();
      clayMat.dispose();
      wireMat.dispose();
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();
      engineRef.current = null;
    };
  }, []);

  const hasMountedRef = useRef(false);

  // Sync preset / customModelUrl changes without recreating renderer
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    engineRef.current?.applyPreset(preset, customModelUrl);
  }, [preset, customModelUrl]);

  // Sync shading mode
  const hasMountedShadingRef = useRef(false);
  useEffect(() => {
    if (!hasMountedShadingRef.current) {
      hasMountedShadingRef.current = true;
      return;
    }
    engineRef.current?.applyShading(shadingMode);
  }, [shadingMode]);

  // Sync explode slider on software WebGL
  const hasMountedExplodeRef = useRef(false);
  useEffect(() => {
    if (!hasMountedExplodeRef.current) {
      hasMountedExplodeRef.current = true;
      return;
    }
    engineRef.current?.requestRender();
  }, [explode]);

  // Sync camera reset trigger
  useEffect(() => {
    if (resetSignal > 0) {
      engineRef.current?.triggerCameraReset();
    }
  }, [resetSignal]);

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[#0b0f17] ${className}`}
      data-testid={testId}
      data-scene={preset}
      data-shading={shadingMode}
      data-ready={isReady ? 'true' : 'false'}
    >
      {/* Isolated WebGL mount node */}
      <div
        ref={mountRef}
        className="w-full h-full touch-none cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D workshop viewport"
      />

      {/* Graceful fallback if WebGL is unavailable or lost */}
      {(webglUnavailable || contextLost) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#111722]">
          <p className="font-display text-lg font-semibold text-[#f3f6fb]">
            {contextLost ? '3D graphics context paused' : 'Interactive 3D preview unavailable'}
          </p>
          <p className="mt-2 max-w-sm text-sm text-[#9aa6b8]">
            Your device browser could not open a WebGL viewport right now. You can still browse all rendered project imagery below.
          </p>
        </div>
      )}
    </div>
  );
}
