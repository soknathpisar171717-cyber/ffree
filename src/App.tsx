import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Moon,
  Play,
  Send,
  Sun,
  X,
} from 'lucide-react';
import {
  CAREER_TIMELINE,
  CASE_STUDIES,
  HERO_IMAGE,
  PROOF_METRICS,
  SKILL_GROUPS,
  type CaseStudy,
  type ProjectCategory,
} from './data/portfolioData';
import { PortfolioImage } from './components/PortfolioImage';
import { CaseStudyModal } from './components/CaseStudyModal';
import { LatticeGameModal } from './components/LatticeGameModal';

const CATEGORIES: ProjectCategory[] = [
  'All',
  'Product Design',
  'Frontend Engineering',
  'Design Systems',
  'Interactive',
];

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });

  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All');
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [activeProject, setActiveProject] = useState<CaseStudy | null>(null);
  const [activeTimelineId, setActiveTimelineId] = useState<string>(CAREER_TIMELINE[0].id);
  const [isGameOpen, setIsGameOpen] = useState(false);

  // Contact state
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formTopic, setFormTopic] = useState('Product Design & Frontend Advisory');
  const [formMessage, setFormMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSubmitted, setFormSubmitted] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      try {
        localStorage.setItem('ml-theme', 'dark');
      } catch {
        // Ignore storage errors
      }
    } else {
      root.classList.remove('dark');
      try {
        localStorage.setItem('ml-theme', 'light');
      } catch {
        // Ignore storage errors
      }
    }
  }, [isDark]);

  const filteredProjects = useMemo(() => {
    return CASE_STUDIES.filter((project) => {
      const matchesCategory =
        selectedCategory === 'All' || project.category === selectedCategory;
      const matchesSkill =
        !selectedSkill || project.skills.includes(selectedSkill);
      return matchesCategory && matchesSkill;
    });
  }, [selectedCategory, selectedSkill]);

  const activeTimelineEntry = useMemo(() => {
    return (
      CAREER_TIMELINE.find((entry) => entry.id === activeTimelineId) ??
      CAREER_TIMELINE[0]
    );
  }, [activeTimelineId]);

  const handleNavigateProject = useCallback(
    (direction: 'prev' | 'next') => {
      if (!activeProject) return;
      const pool = filteredProjects.length > 0 ? filteredProjects : CASE_STUDIES;
      const idx = pool.findIndex((p) => p.id === activeProject.id);
      if (idx === -1) {
        setActiveProject(pool[0] ?? null);
        return;
      }
      const nextIdx =
        direction === 'next'
          ? (idx + 1) % pool.length
          : (idx - 1 + pool.length) % pool.length;
      setActiveProject(pool[nextIdx]);
    },
    [activeProject, filteredProjects]
  );

  const handleSkillFilter = useCallback((skillName: string) => {
    setSelectedCategory('All');
    setSelectedSkill((prev) => (prev === skillName ? null : skillName));
    const workEl = document.getElementById('work');
    if (workEl) {
      workEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleCopyEmail = async () => {
    const email = 'hello@marenlindholm.design';
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // Clipboard fallback ignored gracefully
    }
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formEmail.trim() || !formMessage.trim()) {
      setFormError('Please enter your name, email address, and a brief note.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formEmail.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    setFormError(null);
    setFormSubmitted(true);
  };

  const resetForm = () => {
    setFormName('');
    setFormEmail('');
    setFormMessage('');
    setFormError(null);
    setFormSubmitted(false);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141413] dark:bg-[#0A0A0B] dark:text-[#F4F3EF] transition-colors duration-200">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-[#E4E1DA] dark:border-[#27272C] bg-[#FAF9F6]/92 dark:bg-[#0A0A0B]/92 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="font-display text-lg font-semibold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
          >
            Maren Lindholm
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C5A55] dark:text-[#9A9892]"
          >
            <a
              href="#work"
              className="hover:text-[#141413] dark:hover:text-[#F4F3EF] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Work
            </a>
            <a
              href="#timeline"
              className="hover:text-[#141413] dark:hover:text-[#F4F3EF] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Timeline
            </a>
            <a
              href="#skills"
              className="hover:text-[#141413] dark:hover:text-[#F4F3EF] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Skills
            </a>
            <a
              href="#craft-lab"
              className="hover:text-[#141413] dark:hover:text-[#F4F3EF] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Craft Lab
            </a>
          </nav>

          {/* Zone 3: Theme toggle + 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="w-10 h-10 flex items-center justify-center rounded-lg border border-[#E4E1DA] dark:border-[#27272C] text-[#141413] dark:text-[#F4F3EF] hover:bg-[#EFECE4] dark:hover:bg-[#17171C] transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <a
              href="#contact"
              className="px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-[#141413] text-[#FAF9F6] dark:bg-[#F4F3EF] dark:text-[#141413] hover:opacity-88 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              Get in Touch
            </a>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Split-Screen Hero */}
        <section className="max-w-6xl mx-auto px-6 pt-12 sm:pt-16 pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Left Typographic Column */}
            <div className="lg:col-span-6 flex flex-col justify-between py-2 space-y-8">
              <div className="space-y-5">
                <p className="text-xs sm:text-sm font-mono-tabular text-[#5C5A55] dark:text-[#9A9892]">
                  Product Designer &amp; Frontend Engineer · San Francisco
                </p>

                <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-semibold tracking-tight leading-[1.06] text-balance">
                  Designing calm systems and resilient interfaces.
                </h1>

                <p className="text-base sm:text-lg text-[#5C5A55] dark:text-[#A8A6A0] max-w-xl leading-relaxed">
                  I bridge industrial typographic restraint with sub-frame frontend engineering—building design systems, audio tools, and institutional data workspaces that feel effortless under pressure.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#work"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#1D4ED8] text-white hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                >
                  Explore Case Studies
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => setIsGameOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg border border-[#E4E1DA] dark:border-[#27272C] hover:bg-[#EFECE4] dark:hover:bg-[#17171C] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                >
                  <Play className="w-3.5 h-3.5" />
                  Launch Craft Lab
                </button>
              </div>
            </div>

            {/* Right Matching-Height Visual Column */}
            <div className="lg:col-span-6 min-h-[300px] sm:min-h-[380px] lg:min-h-[440px]">
              <div className="w-full h-full overflow-hidden rounded-2xl border border-[#E4E1DA] dark:border-[#27272C] bg-[#EFECE4] dark:bg-[#141418]">
                <PortfolioImage
                  src={HERO_IMAGE}
                  alt="Maren Lindholm architectural design engineering studio desk with custom keyboard and rotary controller"
                  title="Studio Workspace"
                  className="lg:h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Full-Width 4-Column Quantitative Proof Row Below Hero Split */}
          <div className="mt-12 pt-8 border-t border-[#E4E1DA] dark:border-[#27272C] grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {PROOF_METRICS.map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="text-2xl sm:text-3xl font-semibold font-mono-tabular tracking-tight">
                  {item.value}
                </div>
                <div className="text-xs sm:text-sm text-[#5C5A55] dark:text-[#9A9892] leading-snug">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Filterable Case-Study Grid */}
        <section
          id="work"
          className="max-w-6xl mx-auto px-6 py-16 sm:py-20 border-t border-[#E4E1DA] dark:border-[#27272C]"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-balance">
                Selected Case Studies
              </h2>
              <p className="text-sm sm:text-base text-[#5C5A55] dark:text-[#9A9892]">
                Select any project to expand its full architectural write-up, measurable outcomes, and code artifacts.
              </p>
            </div>

            {/* Interactive Segmented Filter Controls */}
            <div
              role="tablist"
              aria-label="Filter case studies by discipline"
              className="flex items-center flex-wrap gap-1 p-1 rounded-xl bg-[#EFECE4] dark:bg-[#141418] border border-[#E4E1DA] dark:border-[#27272C] self-start md:self-auto"
            >
              {CATEGORIES.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1D4ED8] ${
                      isActive
                        ? 'bg-[#FFFFFF] dark:bg-[#232329] text-[#141413] dark:text-[#F4F3EF] shadow-xs'
                        : 'text-[#5C5A55] dark:text-[#9A9892] hover:text-[#141413] dark:hover:text-[#F4F3EF]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Skill Filter Notice (only shown when a skill tag is active) */}
          {selectedSkill && (
            <div className="mb-8 flex items-center justify-between gap-4 px-4 py-3 rounded-xl bg-[#EFECE4] dark:bg-[#141418] border border-[#E4E1DA] dark:border-[#27272C]">
              <p className="text-xs sm:text-sm text-[#5C5A55] dark:text-[#A8A6A0]">
                Filtering projects applying{' '}
                <span className="font-semibold text-[#141413] dark:text-[#F4F3EF]">
                  {selectedSkill}
                </span>{' '}
                <span className="font-mono-tabular">({filteredProjects.length})</span>
              </p>
              <button
                type="button"
                onClick={() => setSelectedSkill(null)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:underline whitespace-nowrap shrink-0"
              >
                <X className="w-3.5 h-3.5" />
                Clear filter
              </button>
            </div>
          )}

          {/* Grid */}
          {filteredProjects.length === 0 ? (
            <div className="py-16 text-center rounded-2xl border border-[#E4E1DA] dark:border-[#27272C] bg-[#FFFFFF] dark:bg-[#121215] space-y-3">
              <p className="text-base font-medium">No case studies match this combination.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedSkill(null);
                }}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#141413] text-[#FAF9F6] dark:bg-[#F4F3EF] dark:text-[#141413]"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              {filteredProjects.map((project, index) => {
                const isWideFeature =
                  selectedCategory === 'All' && !selectedSkill && index === 0;
                return (
                  <article
                    key={project.id}
                    className={`group flex flex-col rounded-2xl border border-[#E4E1DA] dark:border-[#27272C] bg-[#FFFFFF] dark:bg-[#121215] overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 ${
                      isWideFeature ? 'md:col-span-2 md:grid md:grid-cols-12' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveProject(project)}
                      className={`text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1D4ED8] ${
                        isWideFeature
                          ? 'md:col-span-7 aspect-[4/3] md:aspect-auto md:h-full'
                          : 'w-full aspect-[4/3]'
                      } overflow-hidden bg-[#EFECE4] dark:bg-[#17171C] block`}
                    >
                      <PortfolioImage
                        src={project.image}
                        alt={project.imageAlt}
                        title={project.title}
                        visualType={project.visualType}
                        className="transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    </button>

                    <div
                      className={`p-6 sm:p-7 flex flex-col justify-between gap-5 ${
                        isWideFeature ? 'md:col-span-5' : 'flex-1'
                      }`}
                    >
                      <div className="space-y-3">
                        {/* Unboxed metadata line */}
                        <div className="flex items-center flex-wrap gap-2 text-xs font-mono-tabular text-[#5C5A55] dark:text-[#9A9892]">
                          <span>{project.year}</span>
                          <span aria-hidden="true">·</span>
                          <span>{project.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{project.client}</span>
                        </div>

                        <h3 className="text-xl sm:text-2xl font-semibold tracking-tight">
                          <button
                            type="button"
                            onClick={() => setActiveProject(project)}
                            className="text-left hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                          >
                            {project.title}
                          </button>
                        </h3>

                        <p className="text-sm text-[#5C5A55] dark:text-[#A8A6A0] leading-relaxed">
                          {project.summary}
                        </p>
                      </div>

                      <div className="space-y-4 pt-3 border-t border-[#E4E1DA] dark:border-[#27272C]">
                        {/* Unboxed skill tags */}
                        <div className="text-xs text-[#5C5A55] dark:text-[#9A9892] flex flex-wrap items-center gap-x-2 gap-y-1">
                          {project.skills.map((skill, sIdx) => (
                            <span key={skill} className="inline-flex items-center gap-2">
                              <span>{skill}</span>
                              {sIdx < project.skills.length - 1 && (
                                <span aria-hidden="true">·</span>
                              )}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center justify-between gap-4">
                          <span className="text-xs font-medium font-mono-tabular text-[#1D4ED8] dark:text-[#60A5FA]">
                            {project.headlineMetric}
                          </span>

                          <div className="flex items-center gap-3 shrink-0">
                            {project.isInteractiveGame && (
                              <button
                                type="button"
                                onClick={() => setIsGameOpen(true)}
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:underline whitespace-nowrap shrink-0"
                              >
                                <Play className="w-3 h-3" />
                                Play
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setActiveProject(project)}
                              className="inline-flex items-center gap-1 text-xs font-semibold hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors whitespace-nowrap shrink-0"
                            >
                              Read Write-Up
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Interactive Career Timeline */}
        <section
          id="timeline"
          className="max-w-6xl mx-auto px-6 py-16 sm:py-20 border-t border-[#E4E1DA] dark:border-[#27272C]"
        >
          <div className="space-y-2 max-w-xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-balance">
              Career Timeline
            </h2>
            <p className="text-sm sm:text-base text-[#5C5A55] dark:text-[#9A9892]">
              Eight years across developer tooling, spatial audio hardware, institutional finance, and editorial publishing.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Interactive Timeline Selector Rail */}
            <div
              role="tablist"
              aria-label="Career milestones"
              className="lg:col-span-5 flex flex-col divide-y divide-[#E4E1DA] dark:divide-[#27272C] border-y border-[#E4E1DA] dark:border-[#27272C]"
            >
              {CAREER_TIMELINE.map((entry) => {
                const isActive = entry.id === activeTimelineEntry.id;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTimelineId(entry.id)}
                    className={`w-full text-left px-4 py-4 flex items-center justify-between gap-4 transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1D4ED8] ${
                      isActive
                        ? 'bg-[#FFFFFF] dark:bg-[#141418] text-[#141413] dark:text-[#F4F3EF]'
                        : 'text-[#5C5A55] dark:text-[#9A9892] hover:bg-[#EFECE4]/60 dark:hover:bg-[#121215]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate text-[#141413] dark:text-[#F4F3EF]">
                        {entry.company}
                      </div>
                      <div className="text-xs truncate mt-0.5">{entry.role}</div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`text-xs font-mono-tabular ${
                          isActive
                            ? 'text-[#1D4ED8] dark:text-[#60A5FA] font-medium'
                            : 'text-[#5C5A55] dark:text-[#9A9892]'
                        }`}
                      >
                        {entry.yearLabel}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Milestone Detail Panel */}
            <div
              role="tabpanel"
              className="lg:col-span-7 rounded-2xl border border-[#E4E1DA] dark:border-[#27272C] bg-[#FFFFFF] dark:bg-[#121215] p-6 sm:p-8 space-y-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 border-b border-[#E4E1DA] dark:border-[#27272C]">
                <div className="space-y-1">
                  <div className="text-xs font-mono-tabular text-[#1D4ED8] dark:text-[#60A5FA]">
                    {activeTimelineEntry.period} · {activeTimelineEntry.location}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-semibold tracking-tight">
                    {activeTimelineEntry.role} — {activeTimelineEntry.company}
                  </h3>
                </div>
                <span className="text-xs text-[#5C5A55] dark:text-[#9A9892]">
                  {activeTimelineEntry.focus}
                </span>
              </div>

              <p className="text-sm sm:text-[15px] leading-relaxed text-[#45433E] dark:text-[#C5C3BC]">
                {activeTimelineEntry.summary}
              </p>

              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#5C5A55] dark:text-[#9A9892]">
                  Key Contributions
                </h4>
                <ul className="space-y-2.5 text-sm text-[#141413] dark:text-[#E5E3DD]">
                  {activeTimelineEntry.highlights.map((item, idx) => (
                    <li key={item} className="flex items-baseline gap-3">
                      <span className="text-xs font-mono-tabular text-[#5C5A55] dark:text-[#9A9892] shrink-0">
                        0{idx + 1}.
                      </span>
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#E4E1DA] dark:border-[#27272C] flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5C5A55] dark:text-[#9A9892]">
                <span className="font-medium text-[#141413] dark:text-[#F4F3EF]">
                  Shipped Artifacts:
                </span>
                {activeTimelineEntry.artifacts.map((art, idx) => (
                  <span key={art} className="inline-flex items-center gap-3">
                    <span>{art}</span>
                    {idx < activeTimelineEntry.artifacts.length - 1 && (
                      <span aria-hidden="true">·</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Skill Matrix (Zero-Pill Architectural Index) */}
        <section
          id="skills"
          className="max-w-6xl mx-auto px-6 py-16 sm:py-20 border-t border-[#E4E1DA] dark:border-[#27272C]"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-balance">
                Skill Architecture
              </h2>
              <p className="text-sm sm:text-base text-[#5C5A55] dark:text-[#9A9892]">
                Click any discipline tag below to filter matching case studies above.
              </p>
            </div>
            {selectedSkill && (
              <button
                type="button"
                onClick={() => setSelectedSkill(null)}
                className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:underline self-start sm:self-auto whitespace-nowrap shrink-0"
              >
                Reset active skill ({selectedSkill})
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {SKILL_GROUPS.map((group) => (
              <div key={group.id} className="space-y-4">
                <div className="pb-3 border-b border-[#E4E1DA] dark:border-[#27272C] space-y-1">
                  <h3 className="text-base font-semibold tracking-tight">{group.title}</h3>
                  <p className="text-xs text-[#5C5A55] dark:text-[#9A9892] leading-relaxed">
                    {group.description}
                  </p>
                </div>

                <div className="flex flex-col divide-y divide-[#E4E1DA]/70 dark:divide-[#27272C]/70">
                  {group.items.map((skill) => {
                    const isSelected = selectedSkill === skill.name;
                    return (
                      <button
                        key={skill.name}
                        type="button"
                        onClick={() => handleSkillFilter(skill.name)}
                        className={`py-3 text-left group flex flex-col gap-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                          isSelected
                            ? 'text-[#1D4ED8] dark:text-[#60A5FA]'
                            : 'hover:text-[#1D4ED8] dark:hover:text-[#60A5FA]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 w-full">
                          <span className="text-sm font-medium underline decoration-transparent group-hover:decoration-current underline-offset-4 transition-colors">
                            {skill.name}
                          </span>
                          <span className="text-[11px] font-mono-tabular text-[#5C5A55] dark:text-[#9A9892]">
                            {skill.proficiency}
                          </span>
                        </div>
                        <span className="text-xs text-[#5C5A55] dark:text-[#9A9892] leading-snug">
                          {skill.detail}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Craft Lab / Playable 2D Game Showcase */}
        <section
          id="craft-lab"
          className="max-w-6xl mx-auto px-6 py-16 sm:py-20 border-t border-[#E4E1DA] dark:border-[#27272C]"
        >
          <div className="rounded-2xl border border-[#E4E1DA] dark:border-[#27272C] bg-[#FFFFFF] dark:bg-[#121215] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="text-xs font-mono-tabular text-[#1D4ED8] dark:text-[#60A5FA]">
                Interactive Craft Lab · 2026
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-balance">
                Lattice: A study in tactile grid physics and procedural sound.
              </h2>
              <p className="text-sm sm:text-base text-[#5C5A55] dark:text-[#A8A6A0] leading-relaxed max-w-xl">
                Beyond client products, I build small interactive experiments to stress-test compositor motion budgets, keyboard ergonomics, and Web Audio synthesis. Rotate the conduits to complete the circuit across 4×4 to 6×6 boards.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setIsGameOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#1D4ED8] text-white hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                >
                  <Play className="w-4 h-4" />
                  Play Lattice
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const latticeCase = CASE_STUDIES.find(
                      (c) => c.id === 'lattice-spatial-game'
                    );
                    if (latticeCase) setActiveProject(latticeCase);
                  }}
                  className="text-sm font-medium text-[#5C5A55] dark:text-[#9A9892] hover:text-[#141413] dark:hover:text-[#F4F3EF] transition-colors whitespace-nowrap shrink-0"
                >
                  Read Engineering Notes
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 aspect-[4/3] overflow-hidden rounded-xl border border-[#E4E1DA] dark:border-[#27272C]">
              <PortfolioImage
                src="/src/assets/images/case_lattice_puzzle_1796112015628.jpg"
                alt="Lattice Bauhaus-inspired geometric puzzle tiles"
                title="Lattice Craft Lab"
              />
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section
          id="contact"
          className="max-w-6xl mx-auto px-6 py-16 sm:py-24 border-t border-[#E4E1DA] dark:border-[#27272C]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            {/* Left Info Column */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-balance">
                  Start a Conversation
                </h2>
                <p className="text-sm sm:text-base text-[#5C5A55] dark:text-[#A8A6A0] leading-relaxed">
                  Available for principal design engineering roles, design system architecture reviews, and select Q1/Q2 product advisory engagements.
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <div className="text-xs text-[#5C5A55] dark:text-[#9A9892]">Direct Email</div>
                <div className="flex items-center gap-3 flex-wrap">
                  <a
                    href="mailto:hello@marenlindholm.design"
                    className="text-base font-medium hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors"
                  >
                    hello@marenlindholm.design
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E4E1DA] dark:border-[#27272C] hover:bg-[#EFECE4] dark:hover:bg-[#17171C] transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E4E1DA] dark:border-[#27272C] flex flex-wrap items-center gap-5 text-sm font-medium">
                <a
                  href="#work"
                  onClick={(e) => {
                    e.preventDefault();
                    handleCopyEmail();
                  }}
                  className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] hover:underline underline-offset-4 transition-colors"
                >
                  GitHub
                </a>
                <a
                  href="#timeline"
                  className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] hover:underline underline-offset-4 transition-colors"
                >
                  Experience Index
                </a>
                <a
                  href="#skills"
                  className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] hover:underline underline-offset-4 transition-colors"
                >
                  Skill Matrix
                </a>
              </div>
            </div>

            {/* Right Interactive Contact Form */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-[#E4E1DA] dark:border-[#27272C] bg-[#FFFFFF] dark:bg-[#121215] p-6 sm:p-8">
                {formSubmitted ? (
                  <div className="py-10 text-center space-y-4">
                    <div className="w-10 h-10 mx-auto rounded-full bg-[#1D4ED8]/10 text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center">
                      <Check className="w-5 h-5" />
                    </div>
                    <h3 className="text-xl font-semibold tracking-tight">
                      Message Received
                    </h3>
                    <p className="text-sm text-[#5C5A55] dark:text-[#A8A6A0] max-w-md mx-auto">
                      Thank you, {formName}. Your note regarding {formTopic} has been logged and I will reply to {formEmail} within two business days.
                    </p>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-4 py-2 text-xs font-medium rounded-lg border border-[#E4E1DA] dark:border-[#27272C] hover:bg-[#EFECE4] dark:hover:bg-[#17171C] transition-colors"
                    >
                      Send Another Note
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleFormSubmit} noValidate className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-medium text-[#5C5A55] dark:text-[#9A9892]"
                        >
                          Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={formName}
                          onChange={(e) => setFormName(e.target.value)}
                          placeholder="Ada Lovelace"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E4E1DA] dark:border-[#27272C] bg-[#FAF9F6] dark:bg-[#0A0A0B] text-[#141413] dark:text-[#F4F3EF] placeholder:text-[#9A9892] focus:outline-2 focus:outline-[#1D4ED8]"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-medium text-[#5C5A55] dark:text-[#9A9892]"
                        >
                          Email
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={formEmail}
                          onChange={(e) => setFormEmail(e.target.value)}
                          placeholder="ada@analytical.org"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E4E1DA] dark:border-[#27272C] bg-[#FAF9F6] dark:bg-[#0A0A0B] text-[#141413] dark:text-[#F4F3EF] placeholder:text-[#9A9892] focus:outline-2 focus:outline-[#1D4ED8]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-topic"
                        className="block text-xs font-medium text-[#5C5A55] dark:text-[#9A9892]"
                      >
                        Inquiry Topic
                      </label>
                      <select
                        id="contact-topic"
                        value={formTopic}
                        onChange={(e) => setFormTopic(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E4E1DA] dark:border-[#27272C] bg-[#FAF9F6] dark:bg-[#0A0A0B] text-[#141413] dark:text-[#F4F3EF] focus:outline-2 focus:outline-[#1D4ED8]"
                      >
                        <option>Product Design &amp; Frontend Advisory</option>
                        <option>Design System Architecture</option>
                        <option>Principal / Staff Role Opportunity</option>
                        <option>Speaking or Writing Collaboration</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-medium text-[#5C5A55] dark:text-[#9A9892]"
                      >
                        Project Context
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        value={formMessage}
                        onChange={(e) => setFormMessage(e.target.value)}
                        placeholder="Share timeline, scope, or engineering constraints..."
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E4E1DA] dark:border-[#27272C] bg-[#FAF9F6] dark:bg-[#0A0A0B] text-[#141413] dark:text-[#F4F3EF] placeholder:text-[#9A9892] focus:outline-2 focus:outline-[#1D4ED8]"
                      />
                    </div>

                    {formError && (
                      <p role="alert" className="text-xs font-medium text-[#DC2626] dark:text-[#F87171]">
                        {formError}
                      </p>
                    )}

                    <div className="flex items-center justify-between gap-4 pt-1">
                      <span className="text-xs text-[#5C5A55] dark:text-[#9A9892]">
                        Typical response within 48 hours
                      </span>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#1D4ED8] text-white hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Send Message
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E4E1DA] dark:border-[#27272C]">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5C5A55] dark:text-[#9A9892]">
          <div>© 2026 Maren Lindholm · San Francisco &amp; Zurich</div>
          <div className="flex items-center gap-6">
            <a href="#work" className="hover:text-[#141413] dark:hover:text-[#F4F3EF] transition-colors">
              Work
            </a>
            <a href="#timeline" className="hover:text-[#141413] dark:hover:text-[#F4F3EF] transition-colors">
              Timeline
            </a>
            <a href="#skills" className="hover:text-[#141413] dark:hover:text-[#F4F3EF] transition-colors">
              Skills
            </a>
            <a href="#top" className="hover:text-[#141413] dark:hover:text-[#F4F3EF] transition-colors">
              Back to Top
            </a>
          </div>
        </div>
      </footer>

      {/* Expandable Case Study Modal */}
      <CaseStudyModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
        onNavigate={handleNavigateProject}
        onSelectSkill={handleSkillFilter}
        onLaunchGame={() => setIsGameOpen(true)}
      />

      {/* Full-Viewport Lattice Craft Lab Game Shell */}
      <LatticeGameModal isOpen={isGameOpen} onClose={() => setIsGameOpen(false)} />
    </div>
  );
}
