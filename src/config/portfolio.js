/**
 * Single source of truth for customizing your 3D portfolio.
 * Edit names, bio, projects, links, and theme palette here — the 3D world,
 * billboards, plaza letters, minimap, and HUD update automatically.
 */

export const PORTFOLIO = {
  owner: {
    name: 'Kai Sato',
    /** Short uppercase text rendered as physical knockable 3D letters on the starting plaza */
    plazaText: 'KAI SATO',
    /** Displayed on the plaza subtitle strip and HUD */
    role: 'Game & 3D Graphics Developer',
    tagline: 'Real-time shaders, custom engines & playful physics.',
    location: 'Kyoto / Remote',
    availability: 'Open to graphics & gameplay engineering roles',
    email: 'hello@kaisato.dev',
    resumeUrl: '#contact',
    bio: [
      'I build real-time rendering pipelines, custom game engines, and tactile interactive worlds that feel alive at 60+ FPS.',
      'My work lives at the intersection of GPU math, stylized art direction, and responsive game feel — from raymarched SDF editors to browser-native physics sandboxes.',
      'Drive around this miniature diorama to inspect live shader demos, knock down the tech stack blocks, or launch the buggy off the stunt ramps.',
    ],
    stats: [
      { label: 'Shipped Titles & Demos', value: '14+' },
      { label: 'Favorite Shader Language', value: 'GLSL / WGSL' },
      { label: 'Frame Budget Target', value: '16.6 ms' },
    ],
  },

  socials: [
    { id: 'github', label: 'GitHub', handle: '@kaisato-dev', url: 'https://github.com/', color: '#2f3542' },
    { id: 'itch', label: 'Itch.io', handle: 'kaisato.itch.io', url: 'https://itch.io/', color: '#fa5c5c' },
    { id: 'twitter', label: 'X / Twitter', handle: '@kaisato3d', url: 'https://x.com/', color: '#e07a5f' },
    { id: 'linkedin', label: 'LinkedIn', handle: 'in/kaisato3d', url: 'https://linkedin.com/', color: '#3d7ea6' },
    { id: 'email', label: 'Email', handle: 'hello@kaisato.dev', url: 'mailto:hello@kaisato.dev', color: '#e9a93a' },
  ],

  /** Physical knockable painted wood blocks stacked on the West About overlook */
  skills: [
    { name: 'GLSL', category: 'Shaders', color: '#e07a5f' },
    { name: 'WGSL', category: 'GPU', color: '#f2a65a' },
    { name: 'Three.js', category: 'WebGL', color: '#6ba368' },
    { name: 'C++', category: 'Engine', color: '#5c80bc' },
    { name: 'Rust', category: 'Systems', color: '#c85a32' },
    { name: 'Vulkan', category: 'Graphics', color: '#9c66a5' },
    { name: 'Unity', category: 'Engine', color: '#4f6d7a' },
    { name: 'XPBD', category: 'Physics', color: '#d9912b' },
  ],

  /**
   * Projects Avenue — each entry generates a sunlit 3D billboard with an animated
   * GLSL shader screen, a unique spinning 3D centerpiece monument, a glowing trigger pad,
   * a minimap pin, and a rich inspection modal.
   */
  projects: [
    {
      id: 'prismray',
      title: 'PrismRay',
      subtitle: 'Real-time SDF Raymarching Studio',
      year: '2026',
      role: 'Solo Creator · Shader Architect',
      shaderMode: 0,
      accent: '#e07a5f',
      tags: ['GLSL', 'WebGL2', 'SDF', 'Raymarching'],
      position: { x: -13.5, z: -5 },
      rotationY: 0.42,
      summary:
        'A browser-native signed distance field renderer featuring smooth CSG booleans, soft penumbra shadows, ambient occlusion steps, and live node-based GLSL hot reload.',
      highlights: [
        'Sphere-tracing pipeline running at 120 FPS on integrated laptops via adaptive step budgeting.',
        'Analytical normals with dual-lobe subsurface scattering for clay & porcelain materials.',
        'Exports clean standalone fragment shaders and 3D baked heightmaps.',
      ],
      metrics: '0.9 ms GPU frame @ 1080p',
      demoUrl: 'https://github.com/',
      repoUrl: 'https://github.com/',
    },
    {
      id: 'terravoxel',
      title: 'TerraVoxel',
      subtitle: 'Infinite Procedural Voxel Engine',
      year: '2025',
      role: 'Engine & Graphics Developer',
      shaderMode: 1,
      accent: '#6ba368',
      tags: ['Rust', 'WGSL', 'Greedy Meshing', 'Noise'],
      position: { x: 13.5, z: -9 },
      rotationY: -0.42,
      summary:
        'A chunk-streamed voxel world generator combining multi-octave domain-warped biomes, vertex ambient occlusion, greedy meshing, and dynamic water caustics.',
      highlights: [
        'Worker-pool chunk generation keeps camera panning hitch-free during rapid terrain streaming.',
        'Greedy mesher reduces triangle counts by 74% compared to naive cube instancing.',
        'Baked per-vertex skylight and torch bounce approximation inside a single vertex buffer.',
      ],
      metrics: '180k visible blocks · 62k tris',
      demoUrl: 'https://github.com/',
      repoUrl: 'https://github.com/',
    },
    {
      id: 'rigidbox',
      title: 'RigidBox',
      subtitle: 'XPBD Physics & Cloth Playground',
      year: '2025',
      role: 'Physics Programmer',
      shaderMode: 2,
      accent: '#5c80bc',
      tags: ['C++', 'WASM', 'XPBD', 'Constraints'],
      position: { x: -13.5, z: -21 },
      rotationY: 0.36,
      summary:
        'A deterministic extended position-based dynamics solver compiled to WebAssembly, uniting rigid bodies, tearable cloth banners, rope bridges, and soft squishy props.',
      highlights: [
        'Sub-stepped constraint solver eliminates jitter in tall stacked wooden towers.',
        'Spatial hash broadphase scales smoothly to 2,500+ interacting dynamic colliders.',
        'Includes built-in contact manifold visualizer and replay scrubber for debugging.',
      ],
      metrics: '2,500 bodies @ 60 Hz substepped',
      demoUrl: 'https://github.com/',
      repoUrl: 'https://github.com/',
    },
    {
      id: 'flowgpu',
      title: 'FlowGPU',
      subtitle: 'Compute-Driven Particle Field',
      year: '2024',
      role: 'Technical Artist · GPU Engineer',
      shaderMode: 3,
      accent: '#9c66a5',
      tags: ['WebGPU', 'Compute Shaders', 'Curl Noise', 'Instancing'],
      position: { x: 13.5, z: -25 },
      rotationY: -0.36,
      summary:
        'Interactive curl-noise fluid advection running entirely in GPU compute passes, enabling swirling painterly ribbons, magnetic attractors, and audio-reactive turbulence.',
      highlights: [
        'Ping-pong storage buffers advect and sort half a million soft-lit particles per frame.',
        'Custom depth-aware soft blending avoids harsh sprite clipping on terrain meshes.',
        'Zero CPU-to-GPU readbacks once initialized.',
      ],
      metrics: '500k GPU-simulated particles',
      demoUrl: 'https://github.com/',
      repoUrl: 'https://github.com/',
    },
    {
      id: 'sunlit-toon',
      title: 'Sunlit Toon',
      subtitle: 'Stylized Cel-Shader Render Pipeline',
      year: '2024',
      role: 'Graphics Programmer · Lookdev',
      shaderMode: 4,
      accent: '#e9a93a',
      tags: ['HLSL', 'Unity URP', 'Toon', 'Outlines'],
      position: { x: 0, z: -36 },
      rotationY: 0,
      summary:
        'A warm diorama lookdev toolkit pairing stepped chromatic shadows, screen-space crease outlines, wind-swept grass cards, and hand-painted palette LUT grading.',
      highlights: [
        'Dual-tone shadow ramp swaps cool dusty blues into warm sunlit terracotta automatically.',
        'Depth-normal outline pass preserves crisp silhouette edges across camera zoom levels.',
        'Adopted by three indie game jams for cozy stylized 3D adventure prototypes.',
      ],
      metrics: 'Single extra fullscreen pass (<0.6 ms)',
      demoUrl: 'https://github.com/',
      repoUrl: 'https://github.com/',
    },
  ],

  /** World zone anchors used by navigation pills, minimap, and fast-travel */
  zones: {
    start: { label: 'Plaza', x: 0, z: 22, rotY: 0, color: '#e07a5f' },
    projects: { label: 'Projects', x: 0, z: -4, rotY: 0, color: '#6ba368' },
    about: { label: 'About', x: -24, z: 12, rotY: Math.PI / 2, color: '#5c80bc' },
    playground: { label: 'Playground', x: 24, z: 8, rotY: -Math.PI / 2, color: '#e9a93a' },
    contact: { label: 'Contact', x: 0, z: 33, rotY: Math.PI, color: '#c85a32' },
  },

  /** Warm sunlit miniature diorama palette */
  palette: {
    grassBase: '#97b778',
    grassGrid: '#86a667',
    road: '#e2cba5',
    roadBorder: '#c9ab7e',
    roadStripe: '#fff5e4',
    terracotta: '#d96b43',
    terracottaDark: '#a84729',
    cream: '#fff4e3',
    wood: '#c18c5d',
    woodDark: '#8c5d37',
    skyHorizon: '#ffe7c4',
    skyMid: '#ffd6a5',
    skyZenith: '#82b8d9',
    sunColor: '#fff2d1',
    shadowFog: '#f3d9b5',
    buggyBody: '#e05f3d',
    buggyAccent: '#fff0d4',
    buggyFrame: '#3a3433',
  },
};
