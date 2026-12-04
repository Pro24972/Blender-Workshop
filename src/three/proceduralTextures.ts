import * as THREE from 'three';

export interface TextureBundle {
  radialShadow: THREE.CanvasTexture;
  solarCellAlbedo: THREE.CanvasTexture;
  metalRoughness: THREE.CanvasTexture;
  stoneAlbedo: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  doughBump: THREE.CanvasTexture;
  coffeeCrema: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context unavailable');
  }
  return [canvas, ctx];
}

export function createProceduralTextures(maxAnisotropy: number): TextureBundle {
  const anisotropy = Math.max(1, Math.min(8, maxAnisotropy));

  // 1. Soft radial contact shadow
  const [shadowCanvas, sCtx] = makeCanvas(256, 256);
  const grad = sCtx.createRadialGradient(128, 128, 10, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.32)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 256, 256);
  const radialShadow = new THREE.CanvasTexture(shadowCanvas);

  // 2. Photovoltaic solar cell albedo (ISS arrays)
  const [solarCanvas, solCtx] = makeCanvas(512, 256);
  solCtx.fillStyle = '#0f2f64';
  solCtx.fillRect(0, 0, 512, 256);
  // Subtle gradient sheen
  const solGrad = solCtx.createLinearGradient(0, 0, 512, 256);
  solGrad.addColorStop(0, 'rgba(46, 114, 212, 0.25)');
  solGrad.addColorStop(0.5, 'rgba(13, 38, 84, 0.1)');
  solGrad.addColorStop(1, 'rgba(62, 134, 232, 0.28)');
  solCtx.fillStyle = solGrad;
  solCtx.fillRect(0, 0, 512, 256);
  // Solar cell grid
  solCtx.strokeStyle = '#6da7f0';
  solCtx.lineWidth = 2;
  for (let x = 0; x <= 512; x += 64) {
    solCtx.beginPath();
    solCtx.moveTo(x, 0);
    solCtx.lineTo(x, 256);
    solCtx.stroke();
  }
  for (let y = 0; y <= 256; y += 32) {
    solCtx.beginPath();
    solCtx.moveTo(0, y);
    solCtx.lineTo(512, y);
    solCtx.stroke();
  }
  // Fine silver busbars
  solCtx.strokeStyle = 'rgba(214, 232, 255, 0.35)';
  solCtx.lineWidth = 1;
  for (let x = 16; x < 512; x += 32) {
    solCtx.beginPath();
    solCtx.moveTo(x, 0);
    solCtx.lineTo(x, 256);
    solCtx.stroke();
  }
  const solarCellAlbedo = new THREE.CanvasTexture(solarCanvas);
  solarCellAlbedo.colorSpace = THREE.SRGBColorSpace;
  solarCellAlbedo.wrapS = THREE.RepeatWrapping;
  solarCellAlbedo.wrapT = THREE.RepeatWrapping;
  solarCellAlbedo.anisotropy = anisotropy;

  // 3. Brushed metal roughness map
  const [metalCanvas, mCtx] = makeCanvas(256, 256);
  mCtx.fillStyle = '#808080';
  mCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const lum = 105 + Math.floor(((Math.sin(y * 1.7) + 1) * 0.5) * 55);
    mCtx.fillStyle = `rgb(${lum},${lum},${lum})`;
    mCtx.fillRect(0, y, 256, 1);
  }
  const metalRoughness = new THREE.CanvasTexture(metalCanvas);
  metalRoughness.wrapS = THREE.RepeatWrapping;
  metalRoughness.wrapT = THREE.RepeatWrapping;
  metalRoughness.anisotropy = anisotropy;

  // 4. Warm stone countertop albedo & bump (Donut & Coffee scene)
  const [stoneCanvas, stCtx] = makeCanvas(512, 512);
  const [stoneBumpCanvas, sbCtx] = makeCanvas(512, 512);
  stCtx.fillStyle = '#4e4134';
  stCtx.fillRect(0, 0, 512, 512);
  sbCtx.fillStyle = '#808080';
  sbCtx.fillRect(0, 0, 512, 512);

  // Deterministic pseudo-random speckles for fine mineral stone grain
  let seed = 4217;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 9500; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 0.5 + rand() * 1.6;
    const v = rand();
    if (v > 0.58) {
      stCtx.fillStyle = 'rgba(196, 174, 146, 0.24)';
      sbCtx.fillStyle = 'rgba(205, 205, 205, 0.22)';
    } else if (v > 0.25) {
      stCtx.fillStyle = 'rgba(116, 97, 78, 0.28)';
      sbCtx.fillStyle = 'rgba(140, 140, 140, 0.2)';
    } else {
      stCtx.fillStyle = 'rgba(28, 22, 16, 0.34)';
      sbCtx.fillStyle = 'rgba(55, 55, 55, 0.26)';
    }
    stCtx.beginPath();
    stCtx.arc(x, y, r, 0, Math.PI * 2);
    stCtx.fill();

    sbCtx.beginPath();
    sbCtx.arc(x, y, r, 0, Math.PI * 2);
    sbCtx.fill();
  }
  const stoneAlbedo = new THREE.CanvasTexture(stoneCanvas);
  stoneAlbedo.colorSpace = THREE.SRGBColorSpace;
  stoneAlbedo.wrapS = THREE.RepeatWrapping;
  stoneAlbedo.wrapT = THREE.RepeatWrapping;
  stoneAlbedo.repeat.set(2, 2);
  stoneAlbedo.anisotropy = anisotropy;

  const stoneBump = new THREE.CanvasTexture(stoneBumpCanvas);
  stoneBump.wrapS = THREE.RepeatWrapping;
  stoneBump.wrapT = THREE.RepeatWrapping;
  stoneBump.repeat.set(2, 2);

  // 5. Baked dough micro-bump
  const [doughCanvas, dCtx] = makeCanvas(256, 256);
  dCtx.fillStyle = '#808080';
  dCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const shade = rand() > 0.5 ? 190 : 75;
    dCtx.fillStyle = `rgba(${shade},${shade},${shade},0.3)`;
    dCtx.beginPath();
    dCtx.arc(x, y, 1 + rand() * 2.5, 0, Math.PI * 2);
    dCtx.fill();
  }
  const doughBump = new THREE.CanvasTexture(doughCanvas);
  doughBump.wrapS = THREE.RepeatWrapping;
  doughBump.wrapT = THREE.RepeatWrapping;

  // 6. Coffee & crema foam surface
  const [coffeeCanvas, cCtx] = makeCanvas(256, 256);
  const cGrad = cCtx.createRadialGradient(128, 128, 18, 128, 128, 128);
  cGrad.addColorStop(0, '#160d07');
  cGrad.addColorStop(0.55, '#2b190d');
  cGrad.addColorStop(0.84, '#6b4425');
  cGrad.addColorStop(1, '#9b6b3e');
  cCtx.fillStyle = cGrad;
  cCtx.fillRect(0, 0, 256, 256);
  // Subtle micro-bubbles along crema ring
  for (let i = 0; i < 140; i++) {
    const angle = rand() * Math.PI * 2;
    const radius = 58 + rand() * 58;
    const bx = 128 + Math.cos(angle) * radius;
    const by = 128 + Math.sin(angle) * radius;
    cCtx.fillStyle = 'rgba(225, 186, 138, 0.35)';
    cCtx.beginPath();
    cCtx.arc(bx, by, 0.8 + rand() * 1.8, 0, Math.PI * 2);
    cCtx.fill();
  }
  const coffeeCrema = new THREE.CanvasTexture(coffeeCanvas);
  coffeeCrema.colorSpace = THREE.SRGBColorSpace;
  coffeeCrema.anisotropy = anisotropy;

  return {
    radialShadow,
    solarCellAlbedo,
    metalRoughness,
    stoneAlbedo,
    stoneBump,
    doughBump,
    coffeeCrema,
    dispose: () => {
      radialShadow.dispose();
      solarCellAlbedo.dispose();
      metalRoughness.dispose();
      stoneAlbedo.dispose();
      stoneBump.dispose();
      doughBump.dispose();
      coffeeCrema.dispose();
    },
  };
}
