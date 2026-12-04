export type PageId = 'home' | 'blender' | 'projects' | 'team';
export type ScenePresetId = 'droid' | 'workshop' | 'iss' | 'donut' | 'custom';
export type ShadingMode = 'lit' | 'clay' | 'wireframe';

export interface ProjectItem {
  id: 'iss' | 'donut' | 'droid';
  number: string;
  category: string;
  title: string;
  titleEmphasis: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  stageTone: 'dark' | 'warm';
  lead: string;
  paragraphs: string[];
  details: string[];
  scenePreset: ScenePresetId;
}

export interface TeamMember {
  number: string;
  initial: string;
  name: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface UseCaseItem {
  number: string;
  domain: string;
  title: string;
  description: string;
}

export interface ModelValidationResult {
  valid: boolean;
  extension: string | null;
  message: string;
}

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface NormalizedTransform {
  scale: number;
  offset: Vec3Tuple;
}

export interface RouteState {
  page: PageId;
  autostartStudio: boolean;
  initialScene: ScenePresetId;
  sectionAnchor: string | null;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'iss',
    number: '01',
    category: 'Space & Structure',
    title: 'International',
    titleEmphasis: 'Space Station.',
    subtitle: 'A study in structure, scale and detail.',
    imageSrc: '/assets/aistudio/iss-space-station_7a8d2ded.png',
    imageAlt: 'Collaborative Blender 3D render of the International Space Station with solar arrays and modular fuselage',
    stageTone: 'dark',
    lead: 'Recreating a remarkable piece of human engineering in a digital 3D scene.',
    paragraphs: [
      'The International Space Station is made up of connected modules, long structural elements and broad solar arrays. Our model explores how these different parts come together to form one recognisable structure.',
      'Building a scene like this invites us to think about proportion, arrangement and detail. It also shows how a complex subject can be approached by creating and positioning many individual forms.',
    ],
    details: ['3D Modelling', 'Structure', 'Detail', 'Composition'],
    scenePreset: 'iss',
  },
  {
    id: 'donut',
    number: '02',
    category: 'Product Visualisation',
    title: 'Donut',
    titleEmphasis: '& Coffee.',
    subtitle: 'A familiar moment, recreated as a 3D scene.',
    imageSrc: '/assets/aistudio/donut-coffee_994be9f7.jpg',
    imageAlt: 'Collaborative Blender 3D render of a pink frosted sprinkled donut on a ceramic plate beside a stoneware coffee mug',
    stageTone: 'warm',
    lead: 'Turning everyday objects into a carefully styled product image.',
    paragraphs: [
      'This scene brings together a pink-frosted donut with colourful sprinkles, a plate and a cup of coffee. The objects are familiar, but presenting them convincingly in 3D takes attention to shape, surface and the way light falls across each material.',
      'The warm lighting and shadows help give the scene depth and atmosphere. It is a reminder that even a simple subject can become an engaging visual when the details are considered.',
    ],
    details: ['Modelling', 'Materials', 'Colour', 'Lighting', 'Rendering'],
    scenePreset: 'donut',
  },
  {
    id: 'droid',
    number: '03',
    category: 'Hard-Surface Character',
    title: 'Droid',
    titleEmphasis: 'Bot.',
    subtitle: 'A spherical quad-wing machine built with sharp facets and contrast.',
    imageSrc: '/assets/aistudio/BOT_bfa01647.jpeg',
    imageAlt: 'Collaborative Blender 3D render of an armored black-and-yellow spherical Droid Bot with four faceted blade wings and glowing lavender optic',
    stageTone: 'dark',
    lead: 'Combining sleek hard-surface armor blades with an expressive central core.',
    paragraphs: [
      'Our Droid Bot explores hard-surface modelling in Blender: a matte charcoal sphere wrapped in yellow hull bands, a stepped optical bezel, and four angled faceted wing pods mounted on articulated struts.',
      'High-contrast lighting picks out every chamfered plane along the blades while subtle emissive lavender accents draw focus to the central optic eye and underside emitter nodes.',
    ],
    details: ['Hard-Surface', 'Bevels', 'Contrast', 'Lighting'],
    scenePreset: 'droid',
  },
];

export const WHY_3D_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Imagine',
    description: 'Start with an idea, a reference or a problem to solve.',
  },
  {
    number: '02',
    title: 'Build',
    description: 'Shape objects and arrange them into a complete scene.',
  },
  {
    number: '03',
    title: 'Bring it to life',
    description: 'Add colour, materials, lighting and a camera view.',
  },
  {
    number: '04',
    title: 'Share',
    description: 'Render the scene as an image that others can experience.',
  },
];

export const BLENDER_PROCESS: ProcessStep[] = [
  {
    number: '01',
    title: 'Model',
    description: 'Create the shape and structure of an object using 3D forms.',
  },
  {
    number: '02',
    title: 'Style',
    description: 'Choose colours, materials and surface details to set its character.',
  },
  {
    number: '03',
    title: 'Light',
    description: 'Place lights to guide attention, create atmosphere and reveal form.',
  },
  {
    number: '04',
    title: 'Render',
    description: 'Use a camera and rendering process to produce the final image.',
  },
];

export const BLENDER_USES: UseCaseItem[] = [
  {
    number: '01',
    domain: 'Storytelling',
    title: 'Films & animation',
    description: 'Build characters, environments and visual effects for stories on screen.',
  },
  {
    number: '02',
    domain: 'Interactive Worlds',
    title: 'Games',
    description: 'Create objects, spaces and assets that become part of a game world.',
  },
  {
    number: '03',
    domain: 'Spaces',
    title: 'Architecture',
    description: 'Visualise buildings and interiors before they are physically made.',
  },
  {
    number: '04',
    domain: 'Everyday Objects',
    title: 'Product design',
    description: 'Present an idea for a product with shape, colour, materials and lighting.',
  },
];

export const TEAM_MEMBERS: TeamMember[] = [
  { number: '01', initial: 'A', name: 'Aarnav Singh' },
  { number: '02', initial: 'V', name: 'Viraaj Diwakar' },
  { number: '03', initial: 'S', name: 'Sparsh Sharma' },
  { number: '04', initial: 'P', name: 'Parth Varshney' },
];

export const SCENE_PRESETS: Array<{
  id: Exclude<ScenePresetId, 'custom'>;
  label: string;
  subtitle: string;
}> = [
  { id: 'droid', label: 'Droid Bot', subtitle: 'Quad-wing spherical bot from Blender render' },
  { id: 'iss', label: 'Space Station', subtitle: 'Procedural orbital truss & solar arrays' },
  { id: 'donut', label: 'Donut & Coffee', subtitle: 'Procedural plate, frosted donut & mug' },
  { id: 'workshop', label: 'Studio Core', subtitle: 'Procedural workshop gimbal & faceted core' },
];

export const MAX_MODEL_BYTES = 50 * 1024 * 1024;

export function validateModelFile(
  fileName: string,
  fileSizeBytes?: number,
): ModelValidationResult {
  const trimmed = fileName.trim();
  if (!trimmed) {
    return {
      valid: false,
      extension: null,
      message: 'Select a .glb or .gltf file exported from Blender.',
    };
  }

  const match = /\.(glb|gltf)$/i.exec(trimmed);
  if (!match) {
    return {
      valid: false,
      extension: null,
      message: 'Unsupported format. Export your Blender scene as a .glb or .gltf file.',
    };
  }

  if (typeof fileSizeBytes === 'number') {
    if (fileSizeBytes <= 0) {
      return {
        valid: false,
        extension: match[1].toLowerCase(),
        message: 'The selected file is empty. Choose a valid .glb or .gltf export.',
      };
    }
    if (fileSizeBytes > MAX_MODEL_BYTES) {
      return {
        valid: false,
        extension: match[1].toLowerCase(),
        message: 'File exceeds the 50 MB browser preview limit.',
      };
    }
  }

  return {
    valid: true,
    extension: match[1].toLowerCase(),
    message: `${trimmed} ready · Drag to orbit, scroll to zoom. Loaded locally in your browser.`,
  };
}

export function computeNormalizedModelTransform(
  boundsSize: Vec3Tuple,
  boundsCenter: Vec3Tuple,
  targetSize = 2.6,
): NormalizedTransform {
  const maxDim = Math.max(boundsSize.x, boundsSize.y, boundsSize.z);
  if (!Number.isFinite(maxDim) || maxDim <= 0.0001) {
    return {
      scale: 1,
      offset: { x: 0, y: 0, z: 0 },
    };
  }

  const scale = targetSize / maxDim;
  // Center X/Z at origin and sit the bottom of the bounding box at Y = 0
  const bottomY = boundsCenter.y - boundsSize.y * 0.5;
  return {
    scale,
    offset: {
      x: -boundsCenter.x * scale,
      y: -bottomY * scale,
      z: -boundsCenter.z * scale,
    },
  };
}

export function clampExplodeFactor(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function computePartOffset(
  basePos: readonly [number, number, number],
  explodeDir: readonly [number, number, number],
  explodeAmount: number,
): [number, number, number] {
  const t = clampExplodeFactor(explodeAmount);
  return [
    basePos[0] + explodeDir[0] * t,
    basePos[1] + explodeDir[1] * t,
    basePos[2] + explodeDir[2] * t,
  ];
}

export function resolveInitialRoute(search: string, hash: string): RouteState {
  const params = new URLSearchParams(search);
  const autostartStudio = params.get('autostart') === '1';
  const cleanHash = hash.replace(/^#/, '').toLowerCase();

  if (autostartStudio) {
    return {
      page: 'projects',
      autostartStudio: true,
      initialScene: 'iss',
      sectionAnchor: 'studio-lab',
    };
  }

  if (cleanHash === 'blender') {
    return { page: 'blender', autostartStudio: false, initialScene: 'droid', sectionAnchor: null };
  }
  if (cleanHash === 'team') {
    return { page: 'team', autostartStudio: false, initialScene: 'droid', sectionAnchor: null };
  }
  if (cleanHash === 'iss') {
    return { page: 'projects', autostartStudio: false, initialScene: 'iss', sectionAnchor: 'iss' };
  }
  if (cleanHash === 'donut') {
    return { page: 'projects', autostartStudio: false, initialScene: 'donut', sectionAnchor: 'donut' };
  }
  if (cleanHash === 'droid') {
    return { page: 'projects', autostartStudio: false, initialScene: 'droid', sectionAnchor: 'studio-lab' };
  }
  if (cleanHash === 'projects' || cleanHash === 'studio-lab') {
    return {
      page: 'projects',
      autostartStudio: false,
      initialScene: 'droid',
      sectionAnchor: cleanHash === 'studio-lab' ? 'studio-lab' : null,
    };
  }

  return { page: 'home', autostartStudio: false, initialScene: 'droid', sectionAnchor: null };
}
