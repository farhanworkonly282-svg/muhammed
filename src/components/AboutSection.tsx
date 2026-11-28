import {useState} from 'react';
import {ArrowUpRight, BookOpen, Compass, PenTool, Video} from 'lucide-react';
import {motion, useReducedMotion} from 'motion/react';
import {SITE_INFO} from '../data/siteContent';
import {ParticleTitle} from './ParticleTitle';
import {ResilientImage} from './ResilientImage';

const CREATIVE_WORLD_CARDS = [
  {
    index: '01',
    title: "QUR'AN",
    subtitle: "Memorisation & reflection from GIFT Islamic Academy, Gudalur",
  },
  {
    index: '02',
    title: 'HADITH',
    subtitle: "Learning & sharing authentic lessons at Islamic Da'wa Academy, Akode",
  },
  {
    index: '03',
    title: 'CALLIGRAPHY',
    subtitle: 'Traditional Arabic letterforms & balanced ink studies',
  },
  {
    index: '04',
    title: 'CREATIVE ART',
    subtitle: 'Hand-drawn geometric symmetry & thoughtful visual work',
  },
];

interface DisciplineItem {
  num: string;
  title: string;
  description: string;
  actionLabel: string;
  href: string;
  icon: typeof BookOpen;
  previewTag: string;
  previewCode: string;
  previewSubtitle: string;
}

const DISCIPLINES: DisciplineItem[] = [
  {
    num: '01.',
    title: "Memorisation of the Holy Qur'an",
    description:
      'Completed memorisation of the Holy Qur’an at GIFT Islamic Academy, Gudalur, continuing studies at Islamic Da’wa Academy, Akode.',
    actionLabel: 'EXPLORE',
    href: '#mission',
    icon: BookOpen,
    previewTag: 'HIFZ SPECIMEN',
    previewCode: 'القرآن',
    previewSubtitle: 'GIFT Islamic Academy · Gudalur',
  },
  {
    num: '02.',
    title: 'Islamic Content Creation',
    description:
      'Producing Qur’anic excerpts, authentic Hadith lessons, and short reminders designed to uplift hearts with clarity.',
    actionLabel: 'WATCH',
    href: '#videos',
    icon: Video,
    previewTag: 'CHANNEL @DEPTHSOFISLAM',
    previewCode: '▶ HD',
    previewSubtitle: 'Reminders · Excerpts · Shorts',
  },
  {
    num: '03.',
    title: 'Arabic Calligraphy',
    description:
      'Exploring classical letterforms, reed-pen proportions, and harmonious ink compositions inspired by timeless Islamic aesthetics.',
    actionLabel: 'INQUIRE',
    href: '#contact',
    icon: PenTool,
    previewTag: 'QALAM STUDY',
    previewCode: 'خط عربي',
    previewSubtitle: 'Traditional ink & proportion',
  },
  {
    num: '04.',
    title: 'Drawing & Creative Art',
    description:
      'Hand-drawn geometric patterns, observational sketches, and thoughtful visual storytelling crafted with patience and detail.',
    actionLabel: 'INQUIRE',
    href: '#contact',
    icon: Compass,
    previewTag: 'STUDIO SKETCH',
    previewCode: '✦ 8-FOLD',
    previewSubtitle: 'Compass & geometric craft',
  },
];

export function AboutSection({aboutParagraphs}: {aboutParagraphs: string[]}) {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredNum, setHoveredNum] = useState<string | null>(null);

  return (
    <section
      id="about"
      className="relative py-20 sm:py-28 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 space-y-20">
        {/* Top Editorial Biography & Portrait Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Biography */}
          <motion.div
            initial={prefersReducedMotion ? false : {opacity: 0, y: 18}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, margin: '-80px'}}
            transition={{duration: 0.55, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-7"
          >
            <ParticleTitle text="ABOUT ME" maxWidth={440} />

            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F5F2EA] [text-wrap:balance]">
              {SITE_INFO.aboutHeading}
            </h2>

            <div className="mt-6 space-y-4 text-base leading-relaxed text-zinc-400">
              {aboutParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            {/* 3-Column Factual Milestones Row matching frames 00:08-00:10 */}
            <div className="mt-10 pt-8 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="luxury-surface rounded-2xl p-5">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                  Based In
                </div>
                <div className="mt-2 font-display text-lg font-bold text-[#F5F2EA]">
                  Gudalur
                </div>
                <div className="mt-1 text-xs text-zinc-400">
                  The Nilgiris, Tamil Nadu, India
                </div>
              </div>

              <div className="luxury-surface rounded-2xl p-5">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D4AF37]">
                  Qur&apos;an Memorisation
                </div>
                <div className="mt-2 font-display text-base font-bold text-[#F5F2EA]">
                  {SITE_INFO.education.memorisedAt}
                </div>
                <div className="mt-1 text-xs text-zinc-400">
                  Memorised the entire Holy Qur&apos;an
                </div>
              </div>

              <div className="luxury-surface rounded-2xl p-5">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D4AF37]">
                  Currently Learning
                </div>
                <div className="mt-2 font-display text-base font-bold text-[#F5F2EA]">
                  {SITE_INFO.education.studyingAt}
                </div>
                <div className="mt-1 text-xs text-zinc-400">
                  Islamic studies &amp; Da&apos;wah
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Editorial Art Frame */}
          <motion.div
            initial={prefersReducedMotion ? false : {opacity: 0, y: 18}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, margin: '-80px'}}
            transition={{duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-5"
          >
            <div className="luxury-surface rounded-2xl p-2.5">
              <div className="aspect-[4/4.3] w-full rounded-xl overflow-hidden border border-white/10">
                <ResilientImage
                  src={SITE_INFO.images.aboutArt}
                  alt="Hand-drawn geometric artwork and reed pen calligraphy study on dark stone"
                  title="Arabic Calligraphy & Creative Art"
                  containerClassName="w-full h-full"
                  className="object-cover"
                />
              </div>
            </div>
          </motion.div>
        </div>

        {/* 4-Column "MY CREATIVE WORLD" Grid matching frame 00:11 */}
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-500 mb-5">
            My Creative World
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CREATIVE_WORLD_CARDS.map((card, idx) => (
              <motion.div
                key={card.index}
                initial={prefersReducedMotion ? false : {opacity: 0, y: 14}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, margin: '-50px'}}
                transition={{duration: 0.4, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1]}}
                className="luxury-surface rounded-2xl p-6 hover:border-[#D4AF37]/40 transition-colors"
              >
                <div className="font-mono text-xs text-zinc-500 tabular-nums">
                  {card.index}
                </div>
                <h3 className="mt-4 font-display text-lg font-bold tracking-wide text-[#F5F2EA]">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  {card.subtitle}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* "WHAT I DO" Numbered Hairline Rows with Floating Specimen Hover Preview (frames 00:19–00:26) */}
        <div>
          <div className="pb-8 border-b border-white/10">
            <ParticleTitle text="WHAT I DO" maxWidth={440} />
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F2EA]">
              What I Do
            </h3>
            <p className="mt-2 text-sm sm:text-base text-zinc-400 max-w-xl">
              From Qur&apos;anic reflection and Islamic reminders to Arabic calligraphy and hand-drawn creative expression.
            </p>
          </div>

          <div className="divide-y divide-white/10 border-b border-white/10">
            {DISCIPLINES.map((item, idx) => {
              const Icon = item.icon;
              const isHovered = hoveredNum === item.num;

              return (
                <motion.a
                  key={item.num}
                  href={item.href}
                  onMouseEnter={() => setHoveredNum(item.num)}
                  onMouseLeave={() => setHoveredNum(null)}
                  onFocus={() => setHoveredNum(item.num)}
                  onBlur={() => setHoveredNum(null)}
                  initial={prefersReducedMotion ? false : {opacity: 0, y: 14}}
                  whileInView={{opacity: 1, y: 0}}
                  viewport={{once: true, margin: '-60px'}}
                  transition={{duration: 0.4, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1]}}
                  className="group relative py-7 sm:py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 transition-colors hover:bg-white/[0.015] px-3 -mx-3 rounded-xl"
                >
                  <div className="flex items-start sm:items-center gap-5 sm:gap-7">
                    <span className="font-mono text-xs text-zinc-500 tabular-nums pt-1 sm:pt-0 shrink-0">
                      {item.num}
                    </span>

                    <div className="w-11 h-11 rounded-xl bg-white/[0.03] border border-white/10 group-hover:border-[#D4AF37]/50 flex items-center justify-center text-zinc-300 group-hover:text-[#D4AF37] transition-colors shrink-0">
                      <Icon className="w-5 h-5" strokeWidth={1.6} />
                    </div>

                    <div>
                      <h4 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#F5F2EA] group-hover:text-[#D4AF37] transition-colors">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-sm text-zinc-400 max-w-2xl leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  {/* Floating Desktop Specimen Preview Card matching frames 00:20–00:26 */}
                  {isHovered && !prefersReducedMotion && (
                    <motion.div
                      initial={{opacity: 0, scale: 0.94, y: 6}}
                      animate={{opacity: 1, scale: 1, y: 0}}
                      transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
                      aria-hidden="true"
                      className="hidden lg:flex pointer-events-none absolute right-44 top-1/2 -translate-y-1/2 z-20 items-center gap-4 w-64 rounded-2xl bg-[#0D0D0D]/95 backdrop-blur-xl border border-white/15 p-4 shadow-2xl"
                    >
                      <div className="w-10 h-10 rounded-full bg-[#F5F2EA] text-[#050505] font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                        VIEW
                      </div>
                      <div className="min-w-0">
                        <div className="font-mono text-[9px] tracking-[0.18em] text-[#D4AF37]">
                          {item.previewTag}
                        </div>
                        <div className="mt-0.5 font-display text-lg font-bold text-[#F5F2EA] truncate">
                          {item.previewCode}
                        </div>
                        <div className="text-[11px] text-zinc-400 truncate">
                          {item.previewSubtitle}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  <div className="flex items-center gap-4 self-end sm:self-center shrink-0">
                    <span className="font-mono text-[11px] tracking-[0.2em] text-zinc-400 group-hover:text-[#D4AF37] transition-colors">
                      {item.actionLabel}
                    </span>
                    <span className="w-9 h-9 rounded-full border border-white/15 group-hover:border-[#D4AF37] group-hover:bg-[#D4AF37] text-zinc-300 group-hover:text-[#050505] flex items-center justify-center transition-colors">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </motion.a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
