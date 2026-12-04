import * as THREE from 'three';
import { TextureBundle } from './proceduralTextures';
import { ScenePresetId } from '../utils/workshopData';

export interface ExplodablePart {
  object: THREE.Object3D;
  basePos: [number, number, number];
  explodeDir: [number, number, number];
}

export interface ProceduralSceneModel {
  root: THREE.Group;
  explodableParts: ExplodablePart[];
  animatedObjects: Array<{
    object: THREE.Object3D;
    axis: 'x' | 'y' | 'z';
    speed: number;
  }>;
  recommendedCameraPos: [number, number, number];
  recommendedTarget: [number, number, number];
  dispose: () => void;
}

function registerExplodable(
  list: ExplodablePart[],
  object: THREE.Object3D,
  explodeDir: [number, number, number],
) {
  list.push({
    object,
    basePos: [object.position.x, object.position.y, object.position.z],
    explodeDir,
  });
}

function createContactShadowDisc(
  texture: THREE.CanvasTexture,
  radius: number,
  y = 0.015,
  opacity = 0.5,
): THREE.Mesh {
  const geo = new THREE.CircleGeometry(radius, 40);
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const disc = new THREE.Mesh(geo, mat);
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = y;
  disc.userData.skipShadingOverride = true;
  return disc;
}

export function buildStudioCoreModel(textures: TextureBundle): ProceduralSceneModel {
  const root = new THREE.Group();
  const explodableParts: ExplodablePart[] = [];
  const animatedObjects: ProceduralSceneModel['animatedObjects'] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Contact shadow grounded at y=0.015
  const shadow = createContactShadowDisc(textures.radialShadow, 2.1, 0.015, 0.55);
  trackGeo(shadow.geometry);
  trackMat(shadow.material as THREE.Material);
  root.add(shadow);

  // 1. Primary Base: Beveled octagonal anodized plinth
  const octShape = new THREE.Shape();
  const r = 1.45;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) octShape.moveTo(x, y);
    else octShape.lineTo(x, y);
  }
  octShape.closePath();

  const plinthGeo = trackGeo(
    new THREE.ExtrudeGeometry(octShape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.05,
      bevelThickness: 0.05,
    }),
  );
  plinthGeo.rotateX(-Math.PI / 2);
  plinthGeo.translate(0, 0.05, 0);

  const plinthMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1a1d24,
      metalness: 0.65,
      roughness: 0.55,
      roughnessMap: textures.metalRoughness,
    }),
  );
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  root.add(plinth);
  registerExplodable(explodableParts, plinth, [0, -0.35, 0]);

  // 2. Secondary Collar: Turned copper gimbal pedestal collar (LatheGeometry)
  const collarPoints = [
    new THREE.Vector2(0.45, 0),
    new THREE.Vector2(0.88, 0),
    new THREE.Vector2(0.92, 0.07),
    new THREE.Vector2(0.76, 0.16),
    new THREE.Vector2(0.46, 0.16),
  ];
  const collarGeo = trackGeo(new THREE.LatheGeometry(collarPoints, 40));
  const accentMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.88,
      roughness: 0.2,
    }),
  );
  const collar = new THREE.Mesh(collarGeo, accentMetalMat);
  collar.position.y = 0.28;
  collar.castShadow = true;
  collar.receiveShadow = true;
  root.add(collar);
  registerExplodable(explodableParts, collar, [0, -0.15, 0]);

  // 3. Outer Gimbal Ring + 36 Instanced Precision Degree Ticks
  const gimbalGroup = new THREE.Group();
  gimbalGroup.position.set(0, 1.55, 0);
  gimbalGroup.rotation.set(0.32, 0.2, 0.45);

  const outerRingGeo = trackGeo(new THREE.TorusGeometry(1.18, 0.045, 18, 72));
  const satinSteelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9e2ee,
      metalness: 0.88,
      roughness: 0.24,
      roughnessMap: textures.metalRoughness,
    }),
  );
  const outerRing = new THREE.Mesh(outerRingGeo, satinSteelMat);
  outerRing.castShadow = true;
  gimbalGroup.add(outerRing);

  // Instanced tick pins around outer ring
  const tickGeo = trackGeo(new THREE.BoxGeometry(0.022, 0.08, 0.03));
  const tickInstanced = new THREE.InstancedMesh(tickGeo, accentMetalMat, 36);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 36; i++) {
    const angle = (i / 36) * Math.PI * 2;
    dummy.position.set(Math.cos(angle) * 1.18, Math.sin(angle) * 1.18, 0);
    dummy.rotation.set(0, 0, angle + Math.PI / 2);
    const scale = i % 3 === 0 ? 1.35 : 0.85;
    dummy.scale.set(1, scale, 1);
    dummy.updateMatrix();
    tickInstanced.setMatrixAt(i, dummy.matrix);
  }
  tickInstanced.instanceMatrix.needsUpdate = true;
  tickInstanced.computeBoundingSphere();
  gimbalGroup.add(tickInstanced);

  root.add(gimbalGroup);
  registerExplodable(explodableParts, gimbalGroup, [0.55, 0.3, 0]);
  animatedObjects.push({ object: gimbalGroup, axis: 'y', speed: 0.28 });

  // 4. Inner Tilted Ring
  const innerRingGroup = new THREE.Group();
  innerRingGroup.position.set(0, 1.55, 0);
  innerRingGroup.rotation.set(-0.5, 0.4, -0.35);

  const innerRingGeo = trackGeo(new THREE.TorusGeometry(0.88, 0.035, 16, 64));
  const innerRing = new THREE.Mesh(innerRingGeo, accentMetalMat);
  innerRing.castShadow = true;
  innerRingGroup.add(innerRing);

  root.add(innerRingGroup);
  registerExplodable(explodableParts, innerRingGroup, [-0.5, 0.25, 0.25]);
  animatedObjects.push({ object: innerRingGroup, axis: 'x', speed: -0.36 });

  // 5. Primary Hero Core: Sculptural layered icosahedron + wireframe cage
  const coreGroup = new THREE.Group();
  coreGroup.position.set(0, 1.55, 0);

  const coreGeo = trackGeo(new THREE.IcosahedronGeometry(0.52, 1));
  const coreMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      metalness: 0.16,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    }),
  );
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.castShadow = true;
  coreGroup.add(coreMesh);

  const cageGeo = trackGeo(new THREE.IcosahedronGeometry(0.6, 1));
  const cageMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.72,
      roughness: 0.32,
      wireframe: true,
    }),
  );
  const cageMesh = new THREE.Mesh(cageGeo, cageMat);
  coreGroup.add(cageMesh);

  root.add(coreGroup);
  registerExplodable(explodableParts, coreGroup, [0, 0.65, 0]);
  animatedObjects.push({ object: coreGroup, axis: 'y', speed: 0.45 });

  // 6. Accent Orbiting Beveled Cubes (Blender primitive homage)
  const cubeShape = new THREE.Shape();
  cubeShape.moveTo(-0.11, -0.11);
  cubeShape.lineTo(0.11, -0.11);
  cubeShape.lineTo(0.11, 0.11);
  cubeShape.lineTo(-0.11, 0.11);
  cubeShape.closePath();

  const cubeGeo = trackGeo(
    new THREE.ExtrudeGeometry(cubeShape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.03,
      bevelThickness: 0.03,
    }),
  );
  cubeGeo.center();

  const cubeOffsets: Array<{ pos: [number, number, number]; dir: [number, number, number]; mat: THREE.Material }> = [
    { pos: [1.35, 2.25, 0.5], dir: [0.6, 0.45, 0.4], mat: accentMetalMat },
    { pos: [-1.25, 0.95, 0.7], dir: [-0.6, -0.2, 0.45], mat: satinSteelMat },
    { pos: [0.35, 2.65, -0.95], dir: [0.25, 0.65, -0.5], mat: satinSteelMat },
  ];

  cubeOffsets.forEach((cfg, idx) => {
    const cube = new THREE.Mesh(cubeGeo, cfg.mat);
    cube.position.set(...cfg.pos);
    cube.rotation.set(0.4 + idx, 0.6 * idx, 0.3);
    cube.castShadow = true;
    root.add(cube);
    registerExplodable(explodableParts, cube, cfg.dir);
    animatedObjects.push({ object: cube, axis: 'z', speed: 0.35 + idx * 0.1 });
  });

  return {
    root,
    explodableParts,
    animatedObjects,
    recommendedCameraPos: [3.2, 2.35, 3.8],
    recommendedTarget: [0, 1.35, 0],
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

export function buildSpaceStationModel(textures: TextureBundle): ProceduralSceneModel {
  const root = new THREE.Group();
  const explodableParts: ExplodablePart[] = [];
  const animatedObjects: ProceduralSceneModel['animatedObjects'] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Materials with crisp roughness/metalness contrast
  const hullMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd6d9df,
      metalness: 0.78,
      roughness: 0.34,
      roughnessMap: textures.metalRoughness,
    }),
  );
  const darkCollarMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x383d47,
      metalness: 0.85,
      roughness: 0.48,
    }),
  );
  const ceramicWhiteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xebe8e1,
      metalness: 0.08,
      roughness: 0.76,
    }),
  );
  const copperJointMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd88346,
      metalness: 0.9,
      roughness: 0.25,
    }),
  );
  const solarMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.solarCellAlbedo,
      metalness: 0.35,
      roughness: 0.2,
      side: THREE.DoubleSide,
    }),
  );
  const cupolaGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x1a2636,
      metalness: 0.2,
      roughness: 0.08,
      clearcoat: 1.0,
    }),
  );

  // Ground shadow disc
  const shadow = createContactShadowDisc(textures.radialShadow, 2.9, 0.015, 0.35);
  trackGeo(shadow.geometry);
  trackMat(shadow.material as THREE.Material);
  root.add(shadow);

  // Station assembly elevated at y=1.35
  const stationGroup = new THREE.Group();
  stationGroup.position.set(0, 1.35, 0);
  stationGroup.rotation.set(0.18, -0.35, -0.08);
  root.add(stationGroup);

  // 1. Main Truss Backbone (horizontal X) + Instanced Diagonal Struts
  const trussGroup = new THREE.Group();
  const railGeo = trackGeo(new THREE.BoxGeometry(5.2, 0.04, 0.04));
  const railOffsets: Array<[number, number]> = [
    [0.09, 0.09],
    [-0.09, 0.09],
    [0.09, -0.09],
    [-0.09, -0.09],
  ];
  railOffsets.forEach(([ry, rz]) => {
    const rail = new THREE.Mesh(railGeo, hullMat);
    rail.position.set(0, ry, rz);
    rail.castShadow = true;
    trussGroup.add(rail);
  });

  // 28 instanced cross struts
  const strutGeo = trackGeo(new THREE.BoxGeometry(0.025, 0.24, 0.025));
  const struts = new THREE.InstancedMesh(strutGeo, darkCollarMat, 28);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 28; i++) {
    const x = -2.45 + (i / 27) * 4.9;
    dummy.position.set(x, 0, i % 2 === 0 ? 0.08 : -0.08);
    dummy.rotation.set(0, 0, i % 2 === 0 ? 0.65 : -0.65);
    dummy.updateMatrix();
    struts.setMatrixAt(i, dummy.matrix);
  }
  struts.instanceMatrix.needsUpdate = true;
  struts.computeBoundingSphere();
  trussGroup.add(struts);
  stationGroup.add(trussGroup);
  registerExplodable(explodableParts, trussGroup, [0, 0.4, 0]);

  // 2. Pressurized Habitat Modules (Z-axis spine)
  const habitatGroup = new THREE.Group();
  const mainCylinderGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 1.8, 28));
  mainCylinderGeo.rotateX(Math.PI / 2);
  const mainModule = new THREE.Mesh(mainCylinderGeo, hullMat);
  mainModule.castShadow = true;
  habitatGroup.add(mainModule);

  // Conical forward & aft nodes via LatheGeometry (y=0 tip, y=0.4 wide base)
  const nodePts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.16, 0.04),
    new THREE.Vector2(0.23, 0.18),
    new THREE.Vector2(0.24, 0.4),
  ];
  const nodeGeo = trackGeo(new THREE.LatheGeometry(nodePts, 28));
  const fwdNode = new THREE.Mesh(nodeGeo, ceramicWhiteMat);
  fwdNode.rotation.x = -Math.PI / 2; // base sits at z-0.4 (0.9), tip points outward to +1.3
  fwdNode.position.z = 1.3;
  fwdNode.castShadow = true;
  habitatGroup.add(fwdNode);

  const aftNode = new THREE.Mesh(nodeGeo, hullMat);
  aftNode.rotation.x = Math.PI / 2; // base sits at z+0.4 (-0.9), tip points outward to -1.3
  aftNode.position.z = -1.3;
  aftNode.castShadow = true;
  habitatGroup.add(aftNode);

  // Docking ring collars (including flush seams at ±0.9)
  const collarGeo = trackGeo(new THREE.TorusGeometry(0.252, 0.028, 12, 32));
  [-0.9, -0.45, 0, 0.45, 0.9].forEach((zPos) => {
    const ring = new THREE.Mesh(collarGeo, darkCollarMat);
    ring.position.z = zPos;
    habitatGroup.add(ring);
  });

  // Cupola Dome on underside/top
  const cupolaBaseGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 0.08, 12));
  const cupolaBase = new THREE.Mesh(cupolaBaseGeo, darkCollarMat);
  cupolaBase.position.set(0, 0.24, 0.5);
  habitatGroup.add(cupolaBase);

  const cupolaDomeGeo = trackGeo(new THREE.SphereGeometry(0.1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5));
  const cupolaDome = new THREE.Mesh(cupolaDomeGeo, cupolaGlassMat);
  cupolaDome.position.set(0, 0.27, 0.5);
  habitatGroup.add(cupolaDome);

  // Cross Lab Modules (Columbus & Kibo)
  const sideLabGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 0.62, 22));
  sideLabGeo.rotateZ(Math.PI / 2);
  const leftLab = new THREE.Mesh(sideLabGeo, ceramicWhiteMat);
  leftLab.position.set(-0.45, 0, 0.45);
  habitatGroup.add(leftLab);

  const rightLab = new THREE.Mesh(sideLabGeo, hullMat);
  rightLab.position.set(0.45, 0, 0.45);
  habitatGroup.add(rightLab);

  stationGroup.add(habitatGroup);
  registerExplodable(explodableParts, habitatGroup, [0, -0.35, 0.65]);

  // 3. Thermal Radiator Panels (matte white ceramic)
  const radGroup = new THREE.Group();
  const radGeo = trackGeo(new THREE.BoxGeometry(0.32, 0.014, 0.95));
  [-0.75, 0.75].forEach((xPos) => {
    const rad = new THREE.Mesh(radGeo, ceramicWhiteMat);
    rad.position.set(xPos, 0.06, -0.58);
    rad.castShadow = true;
    radGroup.add(rad);
  });
  stationGroup.add(radGroup);
  registerExplodable(explodableParts, radGroup, [0, 0.45, -0.65]);

  // 4. Four Pairs (8 wings) of Articulated Solar Arrays
  const solarWingGeo = trackGeo(new THREE.BoxGeometry(0.54, 0.012, 1.55));
  const mastGeo = trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 1.65, 10));
  mastGeo.rotateX(Math.PI / 2);

  const arrayStations = [-2.25, -1.6, 1.6, 2.25];
  arrayStations.forEach((xPos, idx) => {
    const wingAssembly = new THREE.Group();
    wingAssembly.position.set(xPos, 0, 0);

    const rotaryJoint = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.065, 0.065, 0.24, 16)),
      copperJointMat,
    );
    rotaryJoint.rotation.z = Math.PI / 2;
    wingAssembly.add(rotaryJoint);

    const mast = new THREE.Mesh(mastGeo, darkCollarMat);
    mast.position.z = 0;
    wingAssembly.add(mast);

    const foreWing = new THREE.Mesh(solarWingGeo, solarMat);
    foreWing.position.z = 0.92;
    foreWing.rotation.z = 0.14;
    foreWing.castShadow = true;
    wingAssembly.add(foreWing);

    const aftWing = new THREE.Mesh(solarWingGeo, solarMat);
    aftWing.position.z = -0.92;
    aftWing.rotation.z = 0.14;
    aftWing.castShadow = true;
    wingAssembly.add(aftWing);

    stationGroup.add(wingAssembly);
    const dirX = xPos < 0 ? -0.65 : 0.65;
    registerExplodable(explodableParts, wingAssembly, [dirX, idx % 2 === 0 ? 0.25 : -0.25, 0]);
  });

  // 5. Subtle Instanced Starfield around station
  const starGeo = trackGeo(new THREE.OctahedronGeometry(0.022, 0));
  const starMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffe4cc }));
  const stars = new THREE.InstancedMesh(starGeo, starMat, 120);
  let seed = 9183;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 120; i++) {
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const radius = 5.5 + rand() * 5.0;
    dummy.position.set(
      radius * Math.sin(phi) * Math.cos(theta),
      1.2 + radius * Math.cos(phi) * 0.65,
      radius * Math.sin(phi) * Math.sin(theta),
    );
    const s = 0.5 + rand() * 1.1;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    stars.setMatrixAt(i, dummy.matrix);
  }
  stars.instanceMatrix.needsUpdate = true;
  stars.computeBoundingSphere();
  stars.userData.skipShadingOverride = true;
  root.add(stars);

  animatedObjects.push({ object: stationGroup, axis: 'y', speed: 0.14 });

  return {
    root,
    explodableParts,
    animatedObjects,
    recommendedCameraPos: [3.6, 2.7, 4.1],
    recommendedTarget: [0, 1.35, 0],
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

export function buildDonutCoffeeModel(textures: TextureBundle): ProceduralSceneModel {
  const root = new THREE.Group();
  const explodableParts: ExplodablePart[] = [];
  const animatedObjects: ProceduralSceneModel['animatedObjects'] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // 1. Stone Countertop Presentation Slab (grounded at y=0)
  const slabGeo = trackGeo(new THREE.CylinderGeometry(2.35, 2.42, 0.14, 56));
  const slabMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.stoneAlbedo,
      bumpMap: textures.stoneBump,
      bumpScale: 0.015,
      roughness: 0.86,
      metalness: 0.04,
    }),
  );
  const slab = new THREE.Mesh(slabGeo, slabMat);
  slab.position.y = 0.07;
  slab.receiveShadow = true;
  root.add(slab);
  registerExplodable(explodableParts, slab, [0, -0.35, 0]);

  const surfaceY = 0.14;

  // Contact shadows on top of slab
  const plateShadow = createContactShadowDisc(textures.radialShadow, 1.05, surfaceY + 0.012, 0.55);
  plateShadow.position.set(-0.62, surfaceY + 0.012, 0.08);
  trackGeo(plateShadow.geometry);
  trackMat(plateShadow.material as THREE.Material);
  root.add(plateShadow);

  const mugShadow = createContactShadowDisc(textures.radialShadow, 0.68, surfaceY + 0.012, 0.55);
  mugShadow.position.set(0.95, surfaceY + 0.012, -0.18);
  trackGeo(mugShadow.geometry);
  trackMat(mugShadow.material as THREE.Material);
  root.add(mugShadow);

  // 2. Ceramic Plate (LatheGeometry)
  const platePts = [
    new THREE.Vector2(0.0, 0.02),
    new THREE.Vector2(0.55, 0.02),
    new THREE.Vector2(0.74, 0.04),
    new THREE.Vector2(0.95, 0.13),
    new THREE.Vector2(0.99, 0.15),
    new THREE.Vector2(0.95, 0.11),
    new THREE.Vector2(0.72, 0.02),
    new THREE.Vector2(0.52, 0.0),
    new THREE.Vector2(0.0, 0.0),
  ];
  const plateGeo = trackGeo(new THREE.LatheGeometry(platePts, 48));
  const ceramicMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe6dfd3,
      roughness: 0.18,
      metalness: 0.02,
      clearcoat: 0.75,
      clearcoatRoughness: 0.15,
    }),
  );
  const plate = new THREE.Mesh(plateGeo, ceramicMat);
  plate.position.set(-0.62, surfaceY + 0.015, 0.08);
  plate.castShadow = true;
  plate.receiveShadow = true;
  root.add(plate);
  registerExplodable(explodableParts, plate, [-0.35, 0.08, 0.15]);

  // 3. Baked Golden Donut Torus
  const doughGeo = trackGeo(new THREE.TorusGeometry(0.42, 0.21, 28, 56));
  doughGeo.rotateX(Math.PI / 2);
  const doughMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc98845,
      bumpMap: textures.doughBump,
      bumpScale: 0.018,
      roughness: 0.8,
      metalness: 0.02,
    }),
  );
  const dough = new THREE.Mesh(doughGeo, doughMat);
  dough.position.set(-0.62, surfaceY + 0.23, 0.08);
  dough.castShadow = true;
  dough.receiveShadow = true;
  root.add(dough);
  registerExplodable(explodableParts, dough, [-0.35, 0.45, 0.15]);

  // 4. Glossy Pink Strawberry Icing Cap (sculpted torus upper half with subtle organic wave)
  const icingGeo = trackGeo(
    new THREE.TorusGeometry(0.42, 0.215, 24, 56),
  );
  icingGeo.rotateX(Math.PI / 2);
  // Clip/squash bottom vertices gently to create thick frosting drape
  const posAttr = icingGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    const angle = Math.atan2(z, x);
    const drip = Math.sin(angle * 7) * 0.028 + Math.cos(angle * 4) * 0.018;
    if (y < -0.02 + drip) {
      posAttr.setY(i, -0.02 + drip);
    }
  }
  icingGeo.computeVertexNormals();

  const icingMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf46ca5,
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    }),
  );
  const icing = new THREE.Mesh(icingGeo, icingMat);
  icing.position.set(-0.62, surfaceY + 0.255, 0.08);
  icing.castShadow = true;
  icing.receiveShadow = true;
  root.add(icing);
  registerExplodable(explodableParts, icing, [-0.35, 0.92, 0.15]);

  // 5. Instanced Colorful Sprinkles (90 sprinkles)
  const sprinkleGeo = trackGeo(new THREE.CapsuleGeometry(0.013, 0.048, 4, 8));
  const sprinkleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.26,
      metalness: 0.05,
    }),
  );
  const sprinkles = new THREE.InstancedMesh(sprinkleGeo, sprinkleMat, 90);
  const palette = [
    new THREE.Color(0xffe066),
    new THREE.Color(0x2ee59d),
    new THREE.Color(0x4ea8de),
    new THREE.Color(0xff477e),
    new THREE.Color(0xf8f9fa),
  ];
  const dummy = new THREE.Object3D();
  let seed = 7731;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 90; i++) {
    const majorAngle = (i / 90) * Math.PI * 2 + rand() * 0.2;
    const minorAngle = (rand() - 0.5) * 1.45; // top arc of donut tube
    const R = 0.42;
    const rTube = 0.22;
    const cx = (R + rTube * Math.sin(minorAngle)) * Math.cos(majorAngle);
    const cz = (R + rTube * Math.sin(minorAngle)) * Math.sin(majorAngle);
    const cy = rTube * Math.cos(minorAngle);
    dummy.position.set(cx, cy, cz);
    dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    dummy.updateMatrix();
    sprinkles.setMatrixAt(i, dummy.matrix);
    sprinkles.setColorAt(i, palette[i % palette.length]);
  }
  sprinkles.instanceMatrix.needsUpdate = true;
  if (sprinkles.instanceColor) sprinkles.instanceColor.needsUpdate = true;
  sprinkles.computeBoundingSphere();
  sprinkles.position.set(-0.62, surfaceY + 0.255, 0.08);
  root.add(sprinkles);
  registerExplodable(explodableParts, sprinkles, [-0.35, 1.32, 0.15]);

  // 6. Stoneware Coffee Mug (LatheGeometry + TubeGeometry handle)
  const mugGroup = new THREE.Group();
  mugGroup.position.set(0.95, surfaceY + 0.015, -0.18);

  const mugPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.42, 0.0),
    new THREE.Vector2(0.47, 0.16),
    new THREE.Vector2(0.5, 0.52),
    new THREE.Vector2(0.47, 0.88),
    new THREE.Vector2(0.44, 0.91),
    new THREE.Vector2(0.4, 0.88),
    new THREE.Vector2(0.42, 0.52),
    new THREE.Vector2(0.37, 0.12),
    new THREE.Vector2(0.0, 0.12),
  ];
  const mugGeo = trackGeo(new THREE.LatheGeometry(mugPts, 40));
  const mugMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x5c3317,
      bumpMap: textures.stoneBump,
      bumpScale: 0.008,
      roughness: 0.42,
      metalness: 0.05,
      clearcoat: 0.35,
      clearcoatRoughness: 0.4,
    }),
  );
  const mugMesh = new THREE.Mesh(mugGeo, mugMat);
  mugMesh.castShadow = true;
  mugMesh.receiveShadow = true;
  mugGroup.add(mugMesh);

  // Curved mug handle
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.45, 0.72, 0),
    new THREE.Vector3(0.73, 0.74, 0),
    new THREE.Vector3(0.76, 0.45, 0),
    new THREE.Vector3(0.45, 0.26, 0),
  ]);
  const handleGeo = trackGeo(new THREE.TubeGeometry(handleCurve, 24, 0.055, 14, false));
  const handleMesh = new THREE.Mesh(handleGeo, mugMat);
  handleMesh.castShadow = true;
  mugGroup.add(handleMesh);

  // Coffee liquid inside mug (warm dark espresso crema without harsh sky reflection)
  const coffeeGeo = trackGeo(new THREE.CircleGeometry(0.41, 36));
  coffeeGeo.rotateX(-Math.PI / 2);
  const coffeeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xdccbb8,
      map: textures.coffeeCrema,
      roughness: 0.28,
      metalness: 0.02,
      envMapIntensity: 0.25,
    }),
  );
  const coffeeDisc = new THREE.Mesh(coffeeGeo, coffeeMat);
  coffeeDisc.position.y = 0.78;
  mugGroup.add(coffeeDisc);

  mugGroup.rotation.y = -0.32;
  root.add(mugGroup);
  registerExplodable(explodableParts, mugGroup, [0.55, 0.48, -0.25]);

  return {
    root,
    explodableParts,
    animatedObjects,
    recommendedCameraPos: [2.45, 2.35, 3.05],
    recommendedTarget: [0.08, 0.48, 0],
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

export function buildDroidBotModel(textures: TextureBundle): ProceduralSceneModel {
  const root = new THREE.Group();
  const explodableParts: ExplodablePart[] = [];
  const animatedObjects: ProceduralSceneModel['animatedObjects'] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Materials faithful to the Blender BOT render: matte-satin charcoal armor, yellow bands, lavender-white optics
  const armorSphereMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x20232a,
      roughness: 0.46,
      metalness: 0.26,
      bumpMap: textures.metalRoughness,
      bumpScale: 0.008,
    }),
  );
  const wingFacetMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x181b21,
      roughness: 0.38,
      metalness: 0.34,
      flatShading: true,
    }),
  );
  const darkMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x13161b,
      roughness: 0.52,
      metalness: 0.58,
    }),
  );
  const yellowArmorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc8bc1a,
      roughness: 0.36,
      metalness: 0.18,
    }),
  );
  const opticSocketMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x050608,
      roughness: 0.2,
      metalness: 0.1,
    }),
  );
  const lavenderGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xeae4ff,
      emissive: 0xd6c8ff,
      emissiveIntensity: 1.9,
      roughness: 0.14,
      metalness: 0.05,
    }),
  );

  // Soft hover contact shadow on studio floor (y = 0.015)
  const hoverShadow = createContactShadowDisc(textures.radialShadow, 1.85, 0.015, 0.62);
  trackGeo(hoverShadow.geometry);
  trackMat(hoverShadow.material as THREE.Material);
  root.add(hoverShadow);

  const botGroup = new THREE.Group();
  botGroup.position.set(0, 1.24, 0);
  root.add(botGroup);

  // 1. Central Armored Sphere + Crossed Yellow Hull Bands
  const coreGroup = new THREE.Group();
  botGroup.add(coreGroup);

  const sphereGeo = trackGeo(new THREE.SphereGeometry(0.54, 48, 36));
  const coreSphere = new THREE.Mesh(sphereGeo, armorSphereMat);
  coreSphere.castShadow = true;
  coreSphere.receiveShadow = true;
  coreGroup.add(coreSphere);

  // Sculpted curved hull band hugging the sphere radius
  const bandPts = [
    new THREE.Vector2(0.538, -0.095),
    new THREE.Vector2(0.556, -0.088),
    new THREE.Vector2(0.562, 0.0),
    new THREE.Vector2(0.556, 0.088),
    new THREE.Vector2(0.538, 0.095),
  ];
  const bandGeo = trackGeo(new THREE.LatheGeometry(bandPts, 56));

  const sagittalBand = new THREE.Mesh(bandGeo, yellowArmorMat);
  sagittalBand.rotation.z = Math.PI / 2;
  sagittalBand.castShadow = true;
  coreGroup.add(sagittalBand);

  const coronalBand = new THREE.Mesh(bandGeo, yellowArmorMat);
  coronalBand.rotation.x = Math.PI / 2;
  coronalBand.castShadow = true;
  coreGroup.add(coronalBand);

  // Twin upper-rear angled exhaust / sensor pipes
  const pipeGeo = trackGeo(new THREE.CylinderGeometry(0.036, 0.042, 0.24, 18));
  [-1, 1].forEach((side) => {
    const pipe = new THREE.Mesh(pipeGeo, darkMetalMat);
    pipe.position.set(side * 0.21, 0.45, -0.34);
    pipe.rotation.x = -0.58;
    pipe.rotation.z = side * -0.28;
    pipe.castShadow = true;
    coreGroup.add(pipe);
  });

  registerExplodable(explodableParts, coreGroup, [0, 0.15, 0]);

  // 2. Front Cyclops Optical Housing & Lavender Core Eye
  const eyeGroup = new THREE.Group();
  eyeGroup.position.set(0, -0.03, 0.46);
  botGroup.add(eyeGroup);

  const eyeCollarGeo = trackGeo(new THREE.CylinderGeometry(0.26, 0.30, 0.14, 36));
  eyeCollarGeo.rotateX(Math.PI / 2);
  const eyeCollar = new THREE.Mesh(eyeCollarGeo, darkMetalMat);
  eyeCollar.castShadow = true;
  eyeGroup.add(eyeCollar);

  // Diagonal yellow mounting lugs around bezel perimeter
  const lugGeo = trackGeo(new THREE.BoxGeometry(0.055, 0.055, 0.075));
  [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75].forEach((ang) => {
    const lug = new THREE.Mesh(lugGeo, yellowArmorMat);
    lug.position.set(Math.cos(ang) * 0.25, Math.sin(ang) * 0.25, 0.01);
    lug.rotation.z = ang;
    eyeGroup.add(lug);
  });

  const outerBezelGeo = trackGeo(new THREE.TorusGeometry(0.215, 0.032, 16, 36));
  const outerBezel = new THREE.Mesh(outerBezelGeo, armorSphereMat);
  outerBezel.position.z = 0.068;
  eyeGroup.add(outerBezel);

  const yellowEyeRingGeo = trackGeo(new THREE.TorusGeometry(0.155, 0.014, 12, 36));
  const yellowEyeRing = new THREE.Mesh(yellowEyeRingGeo, yellowArmorMat);
  yellowEyeRing.position.z = 0.078;
  eyeGroup.add(yellowEyeRing);

  const socketDiscGeo = trackGeo(new THREE.CircleGeometry(0.145, 32));
  const socketDisc = new THREE.Mesh(socketDiscGeo, opticSocketMat);
  socketDisc.position.z = 0.072;
  eyeGroup.add(socketDisc);

  const eyeLensGeo = trackGeo(new THREE.SphereGeometry(0.095, 24, 20));
  eyeLensGeo.scale(1, 1, 0.48);
  const eyeLens = new THREE.Mesh(eyeLensGeo, lavenderGlowMat);
  eyeLens.position.z = 0.078;
  eyeGroup.add(eyeLens);

  registerExplodable(explodableParts, eyeGroup, [0, 0, 0.65]);

  // 3. Four Faceted Armor Blade Wings + Yellow Edge Trims + Struts + Emitter Nodes
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0.0, 0.88);
  wingShape.lineTo(0.42, -0.18);
  wingShape.lineTo(0.11, -0.68);
  wingShape.lineTo(-0.18, -0.52);
  wingShape.lineTo(-0.22, 0.26);
  wingShape.closePath();

  const wingGeo = trackGeo(
    new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelSegments: 1,
      bevelSize: 0.13,
      bevelThickness: 0.14,
    }),
  );
  // Rotate so 2D X becomes +Z (forward), 2D Y stays Y, and thickness lies along X centered at 0
  wingGeo.translate(0, 0, -0.02);
  wingGeo.rotateY(-Math.PI / 2);

  // Yellow angular chevron trim hugging the lower-front ridge of each wing
  const trimBarUpperGeo = trackGeo(new THREE.BoxGeometry(0.045, 0.62, 0.045));
  const trimBarLowerGeo = trackGeo(new THREE.BoxGeometry(0.045, 0.56, 0.045));
  const emitterNodeGeo = trackGeo(new THREE.SphereGeometry(0.044, 14, 12));
  emitterNodeGeo.scale(0.85, 1.0, 1.1);
  const strutGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.068, 1.0, 18));
  const socketRingGeo = trackGeo(new THREE.CylinderGeometry(0.095, 0.105, 0.09, 18));

  const wingConfigs: Array<{
    pos: [number, number, number];
    rot: [number, number, number];
    scale: number;
    side: -1 | 1;
    isFront: boolean;
    explode: [number, number, number];
  }> = [
    // Front Left & Right Wings
    {
      pos: [-0.94, -0.14, 0.34],
      rot: [0.18, 0.16, 0.18],
      scale: 1.0,
      side: -1,
      isFront: true,
      explode: [-0.85, -0.15, 0.35],
    },
    {
      pos: [0.94, -0.14, 0.34],
      rot: [0.18, -0.16, -0.18],
      scale: 1.0,
      side: 1,
      isFront: true,
      explode: [0.85, -0.15, 0.35],
    },
    // Rear Left & Right Wings (elevated slightly higher behind sphere)
    {
      pos: [-0.76, 0.24, -0.62],
      rot: [-0.14, -0.22, 0.16],
      scale: 0.92,
      side: -1,
      isFront: false,
      explode: [-0.75, 0.28, -0.55],
    },
    {
      pos: [0.76, 0.24, -0.62],
      rot: [-0.14, 0.22, -0.16],
      scale: 0.92,
      side: 1,
      isFront: false,
      explode: [0.75, 0.28, -0.55],
    },
  ];

  wingConfigs.forEach((cfg) => {
    const assembly = new THREE.Group();
    botGroup.add(assembly);

    const pod = new THREE.Group();
    pod.position.set(...cfg.pos);
    pod.rotation.set(...cfg.rot);
    pod.scale.setScalar(cfg.scale);

    const blade = new THREE.Mesh(wingGeo, wingFacetMat);
    blade.castShadow = true;
    blade.receiveShadow = true;
    pod.add(blade);

    // Outer yellow highlight edge bars tracing the faceted front knee & keel
    const outerSign = cfg.side;
    const upperTrim = new THREE.Mesh(trimBarUpperGeo, yellowArmorMat);
    upperTrim.position.set(outerSign * 0.125, 0.14, 0.35);
    upperTrim.rotation.x = -0.34;
    pod.add(upperTrim);

    const lowerTrim = new THREE.Mesh(trimBarLowerGeo, yellowArmorMat);
    lowerTrim.position.set(outerSign * 0.125, -0.44, 0.28);
    lowerTrim.rotation.x = 0.56;
    pod.add(lowerTrim);

    // Four lavender-white emitter lights lined up visibly along the lower front keel edge
    if (cfg.isFront) {
      for (let i = 0; i < 4; i++) {
        const t = i / 3;
        const em = new THREE.Mesh(emitterNodeGeo, lavenderGlowMat);
        em.position.set(
          outerSign * 0.09,
          THREE.MathUtils.lerp(-0.27, -0.60, t),
          THREE.MathUtils.lerp(0.46, 0.21, t),
        );
        pod.add(em);
      }
    }

    assembly.add(pod);

    // Yellow connecting strut arm bridging core sphere (0,0,0) to pod mount
    const startPt = new THREE.Vector3(cfg.side * 0.36, cfg.pos[1] * 0.25, cfg.pos[2] * 0.35);
    const endPt = new THREE.Vector3(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    const dir = new THREE.Vector3().subVectors(endPt, startPt);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(startPt, endPt).multiplyScalar(0.5);

    const strut = new THREE.Mesh(strutGeo, yellowArmorMat);
    strut.position.copy(mid);
    strut.scale.set(1, len, 1);
    strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    strut.castShadow = true;
    assembly.add(strut);

    const socket = new THREE.Mesh(socketRingGeo, darkMetalMat);
    socket.position.copy(startPt).lerp(endPt, 0.12);
    socket.quaternion.copy(strut.quaternion);
    assembly.add(socket);

    registerExplodable(explodableParts, assembly, cfg.explode);
  });

  // Gentle studio orbit showcase rotation
  animatedObjects.push({ object: botGroup, axis: 'y', speed: 0.26 });

  return {
    root,
    explodableParts,
    animatedObjects,
    recommendedCameraPos: [2.75, 2.25, 3.85],
    recommendedTarget: [0, 1.15, 0],
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

export function buildProceduralPreset(
  preset: Exclude<ScenePresetId, 'custom'>,
  textures: TextureBundle,
): ProceduralSceneModel {
  if (preset === 'droid') return buildDroidBotModel(textures);
  if (preset === 'iss') return buildSpaceStationModel(textures);
  if (preset === 'donut') return buildDonutCoffeeModel(textures);
  return buildStudioCoreModel(textures);
}
