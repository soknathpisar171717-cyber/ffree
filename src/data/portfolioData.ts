export type ProjectCategory =
  | 'All'
  | 'Product Design'
  | 'Frontend Engineering'
  | 'Design Systems'
  | 'Interactive';

export interface CaseStudyMetric {
  label: string;
  value: string;
  context: string;
}

export interface CaseStudy {
  id: string;
  title: string;
  subtitle: string;
  year: string;
  client: string;
  role: string;
  duration: string;
  category: Exclude<ProjectCategory, 'All'>;
  skills: string[];
  summary: string;
  headlineMetric: string;
  image?: string;
  imageAlt: string;
  visualType?: 'image' | 'svg-vektor';
  featured?: boolean;
  isInteractiveGame?: boolean;
  challenge: string;
  architecture: string;
  outcomes: CaseStudyMetric[];
  codeTitle: string;
  codeSnippet: string;
  liveUrl?: string;
}

export interface CareerEntry {
  id: string;
  period: string;
  yearLabel: string;
  role: string;
  company: string;
  location: string;
  focus: string;
  summary: string;
  highlights: string[];
  artifacts: string[];
}

export interface SkillGroup {
  id: string;
  title: string;
  description: string;
  items: {
    name: string;
    detail: string;
    proficiency: string;
  }[];
}

export const HERO_IMAGE = '/src/assets/images/hero_studio_workspace_1796112013509.jpg';

export const PROOF_METRICS = [
  { value: '8+ Years', label: 'Product Design & Frontend Architecture' },
  { value: '14', label: 'Production Web & Hardware Interfaces Shipped' },
  { value: '42ms', label: 'Median Interaction-to-Next-Paint Budget' },
  { value: '3', label: 'Multi-Platform Design Systems Scaled' },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'monolith-design-system',
    title: 'Monolith Design System',
    subtitle: 'Unified token pipeline and accessible React primitives for 18 product squads',
    year: '2025',
    client: 'Vektor Labs',
    role: 'Staff Design Engineer',
    duration: '7 Months',
    category: 'Design Systems',
    skills: ['Design Tokens', 'React & TypeScript', 'WCAG Accessibility', 'CSS Architecture'],
    summary:
      'Consolidated four fragmented component libraries into a single token-driven React system with zero-runtime CSS variables and automated contrast verification.',
    headlineMetric: '-38% UI bundle weight in production',
    image: '/src/assets/images/case_monolith_system_1796112013915.jpg',
    imageAlt: 'Monolith UI design system specimen book and modular typography grid sheets',
    visualType: 'image',
    featured: true,
    challenge:
      'Four acquiring teams shipped conflicting modals, keyboard traps, and inconsistent typography across a unified developer platform. Adopting changes required manual Figma-to-CSS translation that drifted every sprint.',
    architecture:
      'Built a deterministic W3C Design Token compiler outputting CSS custom properties paired with headless WAI-ARIA React primitives. Replaced runtime CSS-in-JS with static cascade layers and strict focus-ring contracts.',
    outcomes: [
      { label: 'Bundle Reduction', value: '-38%', context: 'Eliminated runtime CSS-in-JS overhead across 4 apps' },
      { label: 'Audit Compliance', value: '100%', context: 'WCAG AA automated axe-core checks on every PR' },
      { label: 'Adoption Velocity', value: '18 Squads', context: 'Migrated in 14 weeks with codemod tooling' },
    ],
    codeTitle: 'Deterministic semantic token contract',
    codeSnippet: `export const surfaceTokens = {
  canvas: 'var(--ml-surface-canvas)',
  elevated: 'var(--ml-surface-elevated)',
  hairline: 'var(--ml-border-hairline)',
  accent: 'var(--ml-action-primary)',
} as const;`,
  },
  {
    id: 'forma-spatial-audio',
    title: 'Forma Spatial Workstation',
    subtitle: 'Low-latency browser DAW and tactile hardware companion for spatial sound',
    year: '2024',
    client: 'Atelier Forma',
    role: 'Lead Product Designer & UI Engineer',
    duration: '9 Months',
    category: 'Product Design',
    skills: ['Web Audio API', 'Canvas 2D', 'Interaction Design', 'React & TypeScript'],
    summary:
      'Designed the physical rotary control grammar and engineered a 60fps Web Audio waveform canvas supporting real-time MIDI hardware synchronization.',
    headlineMetric: '< 8ms visual-to-audio feedback loop',
    image: '/src/assets/images/case_forma_audio_1796112014429.jpg',
    imageAlt: 'Forma desktop spatial audio synthesizer controller with tactile faders and OLED waveform',
    visualType: 'image',
    featured: true,
    challenge:
      'Sound designers working between physical MIDI hardware and desktop interfaces suffered jarring visual latency and cluttered floating plugin windows that obscured stereo field meters.',
    architecture:
      'Engineered an off-DOM Canvas 2D spectrogram renderer synchronized to Web AudioWorklet buffers via SharedArrayBuffer-safe ring queues, leaving React strictly for transport controls and preset drawers.',
    outcomes: [
      { label: 'Frame Stability', value: '60 fps', context: 'Continuous multichannel meter rendering under load' },
      { label: 'Task Completion', value: '-44%', context: 'Faster spatial routing setup in user testing (n=28)' },
      { label: 'Hardware Sync', value: 'WebMIDI', context: 'Bidirectional encoder detents and OLED telemetry' },
    ],
    codeTitle: 'Decoupled audio-frame meter loop',
    codeSnippet: `function renderMeterFrame(ctx: CanvasRenderingContext2D, analyser: AnalyserNode) {
  analyser.getFloatTimeDomainData(buffer);
  const rms = Math.sqrt(buffer.reduce((acc, v) => acc + v * v, 0) / buffer.length);
  drawCalibratedScale(ctx, Math.min(1, rms * 2.4));
}`,
  },
  {
    id: 'kinetix-curve-engine',
    title: 'Kinetix Treasury Ledger',
    subtitle: 'High-density institutional portfolio canvas with sub-frame scrub inspection',
    year: '2024',
    client: 'Kinetix Financial',
    role: 'Principal Frontend Architect',
    duration: '6 Months',
    category: 'Frontend Engineering',
    skills: ['Canvas 2D', 'TypeScript Architecture', 'Tabular Typography', 'Performance Tuning'],
    summary:
      'Re-architected a sluggish multi-million-row treasury dashboard into a deterministic canvas chart and virtualized tabular ledger running at 120Hz.',
    headlineMetric: '19ms p95 filter latency across 250k rows',
    image: '/src/assets/images/case_kinetix_analytics_1796112014443.jpg',
    imageAlt: 'Frameless reference monitor displaying Kinetix financial curves and tabular allocation ledger',
    visualType: 'image',
    challenge:
      'SVG DOM charts froze for 600ms whenever portfolio managers scrubbed across 5-year yield curves alongside multi-currency allocation tables.',
    architecture:
      'Moved time-series decimation (Largest-Triangle-Three-Buckets) into a Web Worker and rendered crisp hairline gridlines on DPR-aware Canvas layers paired with tabular-numeral CSS Grid tables.',
    outcomes: [
      { label: 'Filter Latency', value: '19ms p95', context: 'Down from 640ms across 250,000 ledger entries' },
      { label: 'Memory Footprint', value: '-61%', context: 'Replaced heavy SVG nodes with virtualized rows' },
      { label: 'Analyst Error Rate', value: '-31%', context: 'Improved numeral legibility via tabular alignment' },
    ],
    codeTitle: 'DPR-calibrated canvas crisp hairline draw',
    codeSnippet: `const dpr = window.devicePixelRatio || 1;
canvas.width = Math.floor(rect.width * dpr);
canvas.height = Math.floor(rect.height * dpr);
ctx.scale(dpr, dpr);
ctx.translate(0.5, 0.5); // Crisp 1px architectural rules`,
  },
  {
    id: 'chronicle-monograph-editor',
    title: 'Chronicle Monograph Editor',
    subtitle: 'Calm long-form editorial workspace for independent design publishers',
    year: '2023',
    client: 'Nordic Press Collective',
    role: 'Product Designer & Engineer',
    duration: '5 Months',
    category: 'Product Design',
    skills: ['Typography Systems', 'Editorial Layout', 'React & TypeScript', 'WCAG Accessibility'],
    summary:
      'Crafted an optical-measure writing tool pairing live print-proof previewing with distraction-free keyboard outline navigation.',
    headlineMetric: '94% writer retention at 90 days',
    image: '/src/assets/images/case_chronicle_editor_1796112014831.jpg',
    imageAlt: 'Minimalist linen-bound monograph notebook and serif typography print proof',
    visualType: 'image',
    challenge:
      'Independent essayists and design researchers bounced between rigid markdown editors and heavy desktop publishing suites just to verify line breaks and footnote rhythm.',
    architecture:
      'Designed an editorial split-pane engine with real-time 68ch optical column constraints, zero-chrome focus mode, and lossless AST-to-print CSS Paged Media exports.',
    outcomes: [
      { label: '90-Day Retention', value: '94%', context: 'Across 420 active monograph authors' },
      { label: 'Export Fidelity', value: 'CSS Print', context: 'Single-click PDF proofs with bleed & crop marks' },
      { label: 'Keyboard Coverage', value: '100%', context: 'Every outline and footnote action reachable without mouse' },
    ],
    codeTitle: 'Optical measure & editorial rhythm token',
    codeSnippet: `.monograph-column {
  max-inline-size: 66ch;
  font-variant-numeric: oldstyle-nums proportional-nums;
  text-wrap: pretty;
  hyphens: manual;
}`,
  },
  {
    id: 'lattice-spatial-game',
    title: 'Lattice — Spatial Conduit Game',
    subtitle: 'Playable Bauhaus grid-alignment puzzle exploring tactile UI physics',
    year: '2026',
    client: 'Personal Craft Lab',
    role: 'Designer & Solo Engineer',
    duration: '4 Weeks',
    category: 'Interactive',
    skills: ['Game State Machines', 'Web Audio API', 'Motion Choreography', 'React & TypeScript'],
    summary:
      'Built an interactive 2D spatial logic puzzle to test compositor-only 140ms tile rotations, BFS circuit propagation, and procedural Web Audio synth feedback.',
    headlineMetric: 'Playable live in Craft Lab (4×4 to 6×6 grids)',
    image: '/src/assets/images/case_lattice_puzzle_1796112015628.jpg',
    imageAlt: 'Bauhaus-inspired charcoal slate, off-white ceramic, and cobalt inlaid brass puzzle tiles',
    visualType: 'image',
    isInteractiveGame: true,
    challenge:
      'Browser puzzle games often suffer from sluggish layout thrashing, unsolvable random boards, and harsh jarring audio cues that break concentration.',
    architecture:
      'Generated guaranteed-solvable rotational grids by scrambling valid spanning paths, verifying live power propagation with breadth-first search under 0.2ms, and synthesizing gentle mechanical clicks via Web Audio.',
    outcomes: [
      { label: 'Transition Budget', value: '140ms', context: 'Compositor-only transform rotations with zero reflow' },
      { label: 'Grid Accessibility', value: '≥ 56px', context: 'Touch-safe targets with full keyboard R / H / Esc bindings' },
      { label: 'Audio Engine', value: '0 KB', context: 'Pure procedural Web Audio oscillator synthesis' },
    ],
    codeTitle: 'BFS conduit energization solver',
    codeSnippet: `while (queue.length > 0) {
  const [r, c] = queue.shift()!;
  for (const dir of getOpenPorts(grid[r][c])) {
    const [nr, nc] = step(r, c, dir);
    if (connectsBack(grid[nr]?.[nc], opposite(dir)) && !visited.has(key(nr, nc))) {
      visited.add(key(nr, nc));
      queue.push([nr, nc]);
    }
  }
}`,
  },
  {
    id: 'vektor-command-palette',
    title: 'Vektor Command Architecture',
    subtitle: 'Sub-millisecond fuzzy command navigation for dense engineering workflows',
    year: '2023',
    client: 'Vektor Labs',
    role: 'Senior Frontend Engineer',
    duration: '4 Months',
    category: 'Frontend Engineering',
    skills: ['TypeScript Architecture', 'Performance Tuning', 'Motion Choreography', 'Interaction Design'],
    summary:
      'Engineered an accessible keyboard-first command palette indexing 12,000 workspace entities with deterministic ranking and zero main-thread stutter.',
    headlineMetric: '3.2ms query rank across 12,000 items',
    imageAlt: 'Vector schematic of Vektor keyboard-first command architecture and fuzzy ranking tree',
    visualType: 'svg-vektor',
    challenge:
      'Power users navigating multi-repo incident timelines waited up to 180ms per keystroke while naive regex filters blocked typing feedback.',
    architecture:
      'Implemented a pre-tokenized prefix/subsequence scorer with incremental result windowing, aria-activedescendant focus management, and keyboard chord hints.',
    outcomes: [
      { label: 'Search Latency', value: '3.2ms', context: 'Scored 12,000 entities synchronously per keystroke' },
      { label: 'Keyboard Adoption', value: '78%', context: 'Daily active engineers navigating primarily via Cmd+K' },
      { label: 'Input Drop Rate', value: '0%', context: 'Non-blocking render scheduling during rapid typing' },
    ],
    codeTitle: 'Subsequence score with boundary bonus',
    codeSnippet: `export function scoreMatch(query: string, target: string): number {
  let qi = 0, score = 0, streak = 0;
  for (let ti = 0; ti < target.length && qi < query.length; ti++) {
    if (target[ti] === query[qi]) {
      score += 10 + streak * 6 + (ti === 0 || target[ti - 1] === ' ' ? 12 : 0);
      streak++; qi++;
    } else streak = 0;
  }
  return qi === query.length ? score : -1;
}`,
  },
];

export const CAREER_TIMELINE: CareerEntry[] = [
  {
    id: 'vektor-staff',
    period: '2024 — Present',
    yearLabel: '2024–26',
    role: 'Staff Design Engineer',
    company: 'Vektor Labs',
    location: 'San Francisco, CA',
    focus: 'Design Systems & Core UI Architecture',
    summary:
      'Leading architectural convergence between product design and frontend platform engineering across Vektor’s developer observability suite.',
    highlights: [
      'Architected the Monolith Design System serving 18 product squads with zero-runtime CSS token layers.',
      'Reduced median Interaction-to-Next-Paint from 118ms to 42ms across core issue triage views.',
      'Mentored 9 design engineers through weekly architecture critiques and accessibility pairing sessions.',
    ],
    artifacts: ['Monolith Token Compiler', 'WAI-ARIA Primitive Suite', 'Keyboard Navigation Spec'],
  },
  {
    id: 'forma-lead',
    period: '2022 — 2024',
    yearLabel: '2022–24',
    role: 'Lead Product Designer & UI Engineer',
    company: 'Atelier Forma',
    location: 'Zurich, Switzerland',
    focus: 'Hardware-Software Interfaces & Audio Tools',
    summary:
      'Owned end-to-end interaction design and Web Audio frontend engineering for Forma’s spatial sound workstation and tactile desktop controllers.',
    highlights: [
      'Co-designed anodized rotary control affordances alongside industrial designers to unify physical and screen states.',
      'Engineered 60fps Canvas 2D acoustic metering synchronized with WebMIDI hardware encoders.',
      'Established studio usability testing protocols with mastering engineers across Europe.',
    ],
    artifacts: ['Forma Spatial DAW', 'WebMIDI Sync Protocol', 'Tactile Rotary Grammar'],
  },
  {
    id: 'kinetix-arch',
    period: '2020 — 2022',
    yearLabel: '2020–22',
    role: 'Principal Frontend Architect',
    company: 'Kinetix Financial',
    location: 'London / Remote',
    focus: 'High-Density Data Visualization & Ledgers',
    summary:
      'Redesigned institutional portfolio analytics and engineered high-throughput canvas data visualizations for fixed-income desks.',
    highlights: [
      'Built custom DPR-calibrated financial curve renderers and virtualized multi-currency tables.',
      'Cut p95 ledger filter latency from 640ms to 19ms using Web Worker LTTB decimation.',
      'Standardized tabular numeral typography and monochrome contrast scales across 6 trading tools.',
    ],
    artifacts: ['Canvas Curve Engine', 'Virtualized Treasury Grid', 'Worker Decimation Pipeline'],
  },
  {
    id: 'nord-designer',
    period: '2019 — 2020',
    yearLabel: '2019–20',
    role: 'Product Designer',
    company: 'Studio Nord',
    location: 'Copenhagen, Denmark',
    focus: 'Editorial Publishing Tools & Typography',
    summary:
      'Crafted calm digital publishing systems, interactive brand monographs, and custom typographic layout tools for cultural institutions.',
    highlights: [
      'Designed the Chronicle writing workspace used by over 400 independent researchers and essayists.',
      'Translated Swiss print grid proportions into fluid CSS Grid layouts with balanced optical measure.',
    ],
    artifacts: ['Chronicle Monograph Editor', 'CSS Paged Print Pipeline', 'Museum Archive System'],
  },
  {
    id: 'eth-technologist',
    period: '2018 — 2019',
    yearLabel: '2018–19',
    role: 'Design Technologist',
    company: 'ETH Interaction Lab',
    location: 'Zurich, Switzerland',
    focus: 'Spatial Computing & Tactile Prototyping',
    summary:
      'Prototyped experimental direct-manipulation interfaces, physical-digital spatial grids, and low-latency micro-interaction studies.',
    highlights: [
      'Published open-source interaction studies on spring physics, pointer prediction, and grid snapping.',
      'Developed interactive exhibition installations combining capacitive sensors with WebGL shaders.',
    ],
    artifacts: ['Spatial Grid Prototypes', 'Pointer Prediction Study', 'Capacitive Audio Table'],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'interface-design',
    title: 'Interface Design',
    description: 'Systematic visual craft grounded in Swiss grid discipline and accessibility.',
    items: [
      { name: 'Interaction Design', detail: 'Direct manipulation, tactile flows, state clarity', proficiency: 'Core' },
      { name: 'Design Tokens', detail: 'W3C multi-brand semantic scales & theme pairing', proficiency: 'Core' },
      { name: 'Typography Systems', detail: 'Optical measure, tabular numerals, fluid scales', proficiency: 'Core' },
      { name: 'Editorial Layout', detail: 'Asymmetric grids, hierarchy, print-to-web craft', proficiency: 'Advanced' },
    ],
  },
  {
    id: 'frontend-engineering',
    title: 'Frontend Engineering',
    description: 'Production TypeScript architectures engineered for sub-50ms interaction budgets.',
    items: [
      { name: 'React & TypeScript', detail: 'Headless primitives, strict state machines, hooks', proficiency: 'Core' },
      { name: 'CSS Architecture', detail: 'Tailwind v4, cascade layers, compositor motion', proficiency: 'Core' },
      { name: 'WCAG Accessibility', detail: 'Keyboard parity, focus management, ARIA contracts', proficiency: 'Core' },
      { name: 'Performance Tuning', detail: 'Web Workers, virtualization, bundle profiling', proficiency: 'Advanced' },
    ],
  },
  {
    id: 'motion-graphics',
    title: 'Motion & Graphics',
    description: 'Hardware-accelerated 60fps visual feedback without main-thread contention.',
    items: [
      { name: 'Canvas 2D', detail: 'DPR-aware charts, spectrograms, spatial grids', proficiency: 'Core' },
      { name: 'Motion Choreography', detail: 'Settling curves, transform/opacity discipline', proficiency: 'Core' },
      { name: 'Web Audio API', detail: 'Procedural synth feedback & low-latency meters', proficiency: 'Advanced' },
      { name: 'Game State Machines', detail: 'Deterministic loops, BFS solvers, input buffers', proficiency: 'Advanced' },
    ],
  },
  {
    id: 'systems-architecture',
    title: 'Systems & Tooling',
    description: 'Bridging design tooling and CI pipelines so teams ship with confidence.',
    items: [
      { name: 'TypeScript Architecture', detail: 'Strict type contracts, AST codemods, SDKs', proficiency: 'Core' },
      { name: 'Tabular Typography', detail: 'High-density financial & telemetry legibility', proficiency: 'Advanced' },
      { name: 'Figma Plugin API', detail: 'Automated token sync & contrast linting', proficiency: 'Advanced' },
      { name: 'Visual Regression', detail: 'Deterministic snapshot & Playwright verification', proficiency: 'Applied' },
    ],
  },
];
