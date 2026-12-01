import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, Play, X } from 'lucide-react';
import type { CaseStudy } from '../data/portfolioData';
import { PortfolioImage } from './PortfolioImage';

interface CaseStudyModalProps {
  project: CaseStudy | null;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
  onSelectSkill: (skill: string) => void;
  onLaunchGame: () => void;
}

export function CaseStudyModal({
  project,
  onClose,
  onNavigate,
  onSelectSkill,
  onLaunchGame,
}: CaseStudyModalProps) {
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onNavigate('prev');
      if (e.key === 'ArrowRight') onNavigate('next');
    };
    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [project, onClose, onNavigate]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 dark:bg-black/75 p-4 sm:p-6 md:p-10"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-modal-title"
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FAF9F6] dark:bg-[#121215] text-[#141413] dark:text-[#F4F3EF] border border-[#E4E1DA] dark:border-[#27272C] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky modal header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 sm:px-8 py-4 bg-[#FAF9F6]/95 dark:bg-[#121215]/95 backdrop-blur-sm border-b border-[#E4E1DA] dark:border-[#27272C]">
          <div className="flex items-center gap-2 text-xs font-mono-tabular text-[#5C5A55] dark:text-[#9A9892] truncate">
            <span>{project.year}</span>
            <span aria-hidden="true">·</span>
            <span>{project.client}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{project.category}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('prev')}
              aria-label="Previous case study"
              className="w-10 h-10 flex items-center justify-center rounded-lg border border-[#E4E1DA] dark:border-[#27272C] text-[#141413] dark:text-[#F4F3EF] hover:bg-[#EFECE4] dark:hover:bg-[#1E1E24] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('next')}
              aria-label="Next case study"
              className="w-10 h-10 flex items-center justify-center rounded-lg border border-[#E4E1DA] dark:border-[#27272C] text-[#141413] dark:text-[#F4F3EF] hover:bg-[#EFECE4] dark:hover:bg-[#1E1E24] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close case study"
              className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#141413] text-[#FAF9F6] dark:bg-[#F4F3EF] dark:text-[#141413] hover:opacity-85 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 md:p-10 space-y-8">
          <div className="space-y-4">
            <h2
              id="case-study-modal-title"
              className="text-3xl sm:text-4xl font-semibold tracking-tight text-balance"
            >
              {project.title}
            </h2>
            <p className="text-base sm:text-lg text-[#5C5A55] dark:text-[#A8A6A0] max-w-2xl leading-relaxed">
              {project.subtitle}
            </p>

            {/* Unboxed structured metadata row */}
            <div className="pt-2 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-[#E4E1DA] dark:border-[#27272C]">
              <div>
                <div className="text-xs text-[#5C5A55] dark:text-[#9A9892]">Role</div>
                <div className="text-sm font-medium mt-0.5">{project.role}</div>
              </div>
              <div>
                <div className="text-xs text-[#5C5A55] dark:text-[#9A9892]">Client</div>
                <div className="text-sm font-medium mt-0.5">{project.client}</div>
              </div>
              <div>
                <div className="text-xs text-[#5C5A55] dark:text-[#9A9892]">Duration</div>
                <div className="text-sm font-medium font-mono-tabular mt-0.5">{project.duration}</div>
              </div>
              <div>
                <div className="text-xs text-[#5C5A55] dark:text-[#9A9892]">Headline Impact</div>
                <div className="text-sm font-medium text-[#1D4ED8] dark:text-[#60A5FA] mt-0.5">
                  {project.headlineMetric}
                </div>
              </div>
            </div>

            {project.isInteractiveGame && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onLaunchGame();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#1D4ED8] text-white hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                >
                  <Play className="w-4 h-4" />
                  Launch Playable Demo
                </button>
              </div>
            )}
          </div>

          {/* Media */}
          <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#E4E1DA] dark:border-[#27272C] bg-[#EFECE4] dark:bg-[#17171C]">
            <PortfolioImage
              src={project.image}
              alt={project.imageAlt}
              title={project.title}
              visualType={project.visualType}
            />
          </div>

          {/* Outcomes strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 border-y border-[#E4E1DA] dark:border-[#27272C]">
            {project.outcomes.map((outcome) => (
              <div key={outcome.label} className="space-y-1">
                <div className="text-2xl sm:text-3xl font-semibold font-mono-tabular tracking-tight text-[#141413] dark:text-[#F4F3EF]">
                  {outcome.value}
                </div>
                <div className="text-sm font-medium">{outcome.label}</div>
                <p className="text-xs text-[#5C5A55] dark:text-[#9A9892] leading-relaxed">
                  {outcome.context}
                </p>
              </div>
            ))}
          </div>

          {/* Write-up sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <section className="space-y-2.5">
              <h3 className="text-base font-semibold tracking-tight">01. The Challenge</h3>
              <p className="text-sm sm:text-[15px] leading-relaxed text-[#45433E] dark:text-[#C5C3BC]">
                {project.challenge}
              </p>
            </section>
            <section className="space-y-2.5">
              <h3 className="text-base font-semibold tracking-tight">
                02. Design &amp; Engineering Architecture
              </h3>
              <p className="text-sm sm:text-[15px] leading-relaxed text-[#45433E] dark:text-[#C5C3BC]">
                {project.architecture}
              </p>
            </section>
          </div>

          {/* Implementation snippet */}
          <section className="space-y-3">
            <h3 className="text-base font-semibold tracking-tight">
              03. {project.codeTitle}
            </h3>
            <pre className="overflow-x-auto rounded-xl bg-[#141413] dark:bg-[#09090B] text-[#F4F3EF] p-5 text-xs sm:text-[13px] leading-relaxed font-mono border border-[#27272C]">
              <code>{project.codeSnippet}</code>
            </pre>
          </section>

          {/* Clickable unboxed disciplines */}
          <div className="pt-4 border-t border-[#E4E1DA] dark:border-[#27272C] flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#5C5A55] dark:text-[#9A9892]">
              <span className="font-medium text-[#141413] dark:text-[#F4F3EF]">Applied Craft:</span>
              {project.skills.map((skill, idx) => (
                <span key={skill} className="inline-flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSkill(skill);
                      onClose();
                    }}
                    className="hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] underline decoration-[#E4E1DA] dark:decoration-[#27272C] underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                  >
                    {skill}
                  </button>
                  {idx < project.skills.length - 1 && <span aria-hidden="true">·</span>}
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="text-xs font-medium text-[#5C5A55] dark:text-[#9A9892] hover:text-[#141413] dark:hover:text-[#F4F3EF] transition-colors whitespace-nowrap shrink-0"
            >
              Close Write-Up (Esc)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
