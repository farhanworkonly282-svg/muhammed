import {useState} from 'react';
import {motion, useReducedMotion} from 'motion/react';
import {SITE_INFO} from '../data/siteContent';
import {IslamicPattern, KhatamMedallion} from './IslamicPattern';
import {ParticleTitle} from './ParticleTitle';
import {ResilientImage} from './ResilientImage';

interface FocusNode {
  id: string;
  label: string;
  description: string;
  positionClass: string;
}

const FOCUS_NODES: FocusNode[] = [
  {
    id: 'quran',
    label: "Qur'anic Excerpts",
    description: 'Sharing verses, reflections, and lessons from the Book of Allah.',
    positionClass: 'top-8 left-6 sm:left-16',
  },
  {
    id: 'hadith',
    label: 'Authentic Hadith',
    description: 'Communicating verified Prophetic traditions accurately and sincerely.',
    positionClass: 'top-8 right-6 sm:right-16',
  },
  {
    id: 'reminders',
    label: 'Islamic Reminders',
    description: 'Short, calming reminders encouraging steadfastness in daily life.',
    positionClass: 'top-1/2 -translate-y-1/2 left-4 sm:left-10',
  },
  {
    id: 'calligraphy',
    label: 'Arabic Calligraphy',
    description: 'Expressing reverence through balanced script and sacred visual craft.',
    positionClass: 'top-1/2 -translate-y-1/2 right-4 sm:right-10',
  },
  {
    id: 'shorts',
    label: 'YouTube Shorts',
    description: 'Accessible vertical lessons crafted for @depthsofislam.',
    positionClass: 'bottom-8 left-6 sm:left-20',
  },
  {
    id: 'art',
    label: 'Creative Art',
    description: 'Visual storytelling and geometry rooted in peaceful contemplation.',
    positionClass: 'bottom-8 right-6 sm:right-20',
  },
];

export function MissionSection({missionStatement}: {missionStatement: string}) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const activeNode = FOCUS_NODES.find((node) => node.id === selectedNodeId) || null;

  return (
    <section
      id="mission"
      className="relative overflow-hidden py-20 sm:py-28 border-b border-white/10"
    >
      <IslamicPattern className="absolute inset-0" opacity={0.03} />

      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 space-y-10">
        {/* Prominent Mission Split Card */}
        <motion.div
          initial={prefersReducedMotion ? false : {opacity: 0, y: 20}}
          whileInView={{opacity: 1, y: 0}}
          viewport={{once: true, margin: '-80px'}}
          transition={{duration: 0.55, ease: [0.16, 1, 0.3, 1]}}
          className="luxury-surface rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
        >
          {/* Left Column: Mission Statement */}
          <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-between">
            <div>
              <ParticleTitle text="MY MISSION" maxWidth={440} />

              <div className="flex items-center gap-2.5 text-xs font-medium text-[#D4AF37]">
                <KhatamMedallion className="w-4 h-4 shrink-0 animate-gold-pulse" />
                <span>Purpose &amp; Calling</span>
              </div>

              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F5F2EA]">
                {SITE_INFO.missionHeading}
              </h2>

              <blockquote className="mt-7 font-display text-xl sm:text-2xl lg:text-[1.7rem] leading-[1.42] font-medium text-[#F5F2EA] [text-wrap:balance]">
                &ldquo;{missionStatement}&rdquo;
              </blockquote>
            </div>

            <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-zinc-400">
              <span>Guided by the Qur&apos;an and authentic Hadith</span>
              <span className="text-[#D4AF37] font-medium">{SITE_INFO.publicName}</span>
            </div>
          </div>

          {/* Right Column: Qur'an Visual Atmosphere */}
          <div className="lg:col-span-5 min-h-[280px] lg:min-h-0 border-t lg:border-t-0 lg:border-l border-white/10">
            <div className="relative h-full w-full">
              <ResilientImage
                src={SITE_INFO.images.missionQuran}
                alt="Open Holy Quran resting on a carved wooden stand in warm golden light"
                title={SITE_INFO.missionHeading}
                containerClassName="w-full h-full lg:h-full"
                className="lg:h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505]/70 via-transparent to-transparent"
              />
            </div>
          </div>
        </motion.div>

        {/* Orbital Focus Map matching frames 00:13–00:15 */}
        <motion.div
          initial={prefersReducedMotion ? false : {opacity: 0, y: 18}}
          whileInView={{opacity: 1, y: 0}}
          viewport={{once: true, margin: '-60px'}}
          transition={{duration: 0.5, ease: [0.16, 1, 0.3, 1]}}
          className="luxury-surface rounded-2xl p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
              Orbital Focus Map
            </span>
            <span className="font-mono text-[11px] text-zinc-500">
              {activeNode
                ? `${activeNode.label} · Click core to reset`
                : 'Click any orbiting node to explore'}
            </span>
          </div>

          {/* Desktop Orbital Hub */}
          <div className="hidden md:block relative h-72 mt-4">
            {/* Subtle orbital dashed rings */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div className="w-56 h-56 rounded-full border border-dashed border-white/10" />
              <div className="absolute w-[30rem] h-52 rounded-full border border-white/[0.06]" />
            </div>

            {/* Center Core Hub */}
            <button
              type="button"
              onClick={() => setSelectedNodeId(null)}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 rounded-full bg-[#F5F2EA] text-[#050505] shadow-[0_0_45px_rgba(212,175,55,0.22)] flex flex-col items-center justify-center text-center p-2 cursor-pointer transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
            >
              <span className="font-display text-xs font-extrabold tracking-wider uppercase leading-tight">
                {activeNode ? activeNode.label : 'OUR MISSION'}
              </span>
            </button>

            {/* Orbiting Nodes */}
            {FOCUS_NODES.map((node) => {
              const isSelected = selectedNodeId === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNodeId(isSelected ? null : node.id)}
                  className={`absolute ${node.positionClass} px-4 py-2 rounded-lg font-mono text-[11px] tracking-wider border transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#D4AF37] text-[#050505] border-[#D4AF37] font-semibold'
                      : 'bg-[#0C0C0C]/90 text-zinc-300 border-white/12 hover:border-[#D4AF37]/60 hover:text-[#F5F2EA]'
                  }`}
                >
                  {node.label}
                </button>
              );
            })}
          </div>

          {/* Mobile Clean Button Grid */}
          <div className="md:hidden grid grid-cols-2 gap-2.5 mt-4">
            {FOCUS_NODES.map((node) => {
              const isSelected = selectedNodeId === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNodeId(isSelected ? null : node.id)}
                  className={`px-3 py-2.5 rounded-lg text-xs font-medium border text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#D4AF37] text-[#050505] border-[#D4AF37] font-semibold'
                      : 'bg-white/[0.03] text-zinc-300 border-white/10'
                  }`}
                >
                  {node.label}
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-center text-xs sm:text-sm text-zinc-400">
            {activeNode
              ? activeNode.description
              : "Sharing Qur'anic guidance, authentic Hadith lessons, and peaceful visual reminders."}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
