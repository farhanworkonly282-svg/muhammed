import {useState} from 'react';
import {ExternalLink, Play} from 'lucide-react';
import {motion, useReducedMotion} from 'motion/react';
import {
  SITE_INFO,
  extractYouTubeId,
  getYouTubeThumbnail,
  safeExternalUrl,
  type VideoCategory,
  type VideoSlot,
} from '../data/siteContent';
import {ParticleTitle} from './ParticleTitle';
import {ResilientImage} from './ResilientImage';
import {VideoSlotModal} from './VideoSlotModal';

interface VideosSectionProps {
  slots: VideoSlot[];
}

const CATEGORIES: VideoCategory[] = [
  'All',
  "Qur'anic Excerpts",
  'Hadith Excerpts',
  'Islamic Reminders',
  'YouTube Shorts',
];

export function VideosSection({slots}: VideosSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<VideoCategory>('All');
  const [selectedSlot, setSelectedSlot] = useState<VideoSlot | null>(null);

  const filteredSlots =
    activeCategory === 'All'
      ? slots
      : slots.filter((slot) => slot.category === activeCategory);

  return (
    <section
      id="videos"
      className="relative py-20 sm:py-28 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/10">
          <div>
            <ParticleTitle text="MY VIDEOS" />
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F5F2EA]">
              My Videos
            </h2>
            <p className="mt-2 text-sm sm:text-base text-zinc-400 max-w-2xl">
              Qur&apos;anic excerpts, Hadith excerpts, Islamic reminders, and YouTube Shorts shared on {SITE_INFO.youtubeHandle}.
            </p>
          </div>

          <a
            href={SITE_INFO.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg gold-button transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            <span>Visit {SITE_INFO.youtubeHandle} on YouTube</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-8 flex flex-wrap items-center gap-1.5 p-1.5 bg-white/[0.03] border border-white/10 rounded-xl w-fit">
          {CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                  active
                    ? 'bg-[#D4AF37] text-[#050505] font-semibold'
                    : 'text-zinc-400 hover:text-[#F5F2EA]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Video Cards Grid */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredSlots.map((slot, index) => {
            const videoId = extractYouTubeId(slot.youtubeUrl);
            const thumbnail = getYouTubeThumbnail(slot.youtubeUrl, slot.customThumbnail);
            const isConfigured = Boolean(videoId && slot.title.trim());

            return (
              <motion.article
                key={slot.id}
                initial={prefersReducedMotion ? false : {opacity: 0, y: 16}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, margin: '-60px'}}
                transition={{duration: 0.45, delay: index * 0.05, ease: [0.16, 1, 0.3, 1]}}
                className="group luxury-surface rounded-2xl overflow-hidden flex flex-col hover:border-[#D4AF37]/45 transition-colors duration-200"
              >
                <div className="relative aspect-video w-full bg-[#0A0A0A] overflow-hidden">
                  <ResilientImage
                    src={thumbnail || SITE_INFO.images.videoStudio}
                    alt={
                      isConfigured
                        ? `${slot.title} — ${slot.category} video thumbnail`
                        : `${slot.category} video preview frame for ${SITE_INFO.youtubeHandle}`
                    }
                    title={isConfigured ? slot.title : slot.slotLabel}
                    containerClassName="w-full h-full"
                    className={`transition-transform duration-300 group-hover:scale-[1.03] ${
                      isConfigured ? 'opacity-95' : 'opacity-45'
                    }`}
                  />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505]/90 via-[#050505]/25 to-transparent"
                  />

                  {isConfigured ? (
                    <button
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      aria-label={`Play ${slot.title}`}
                      className="absolute inset-0 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                    >
                      <span className="inline-flex items-center justify-center w-14 h-14 rounded-full gold-button transition-transform duration-200 group-hover:scale-110">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </button>
                  ) : (
                    <a
                      href={SITE_INFO.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Watch ${slot.category} on ${SITE_INFO.youtubeHandle} YouTube channel`}
                      className="absolute inset-0 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                    >
                      <span className="inline-flex items-center justify-center w-14 h-14 rounded-full gold-button transition-transform duration-200 group-hover:scale-110">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </a>
                  )}
                </div>

                <div className="p-6 flex flex-col flex-1 justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono text-[#D4AF37]">
                      <span>{slot.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-zinc-400">
                        {isConfigured ? 'YouTube Video' : SITE_INFO.youtubeHandle}
                      </span>
                    </div>

                    <h3 className="mt-2.5 font-display text-xl sm:text-2xl font-bold text-[#F5F2EA]">
                      {isConfigured ? slot.title : slot.slotLabel}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {slot.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-4 text-xs">
                    {isConfigured ? (
                      <button
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className="font-mono tracking-wider text-[#D4AF37] hover:underline underline-offset-4 cursor-pointer"
                      >
                        WATCH VIDEO
                      </button>
                    ) : (
                      <span className="font-mono tracking-wider text-zinc-500">CHANNEL SLOT</span>
                    )}

                    <a
                      href={(isConfigured && safeExternalUrl(slot.youtubeUrl)) || SITE_INFO.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-zinc-300 hover:text-[#D4AF37] transition-colors"
                    >
                      <span>Open on YouTube</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      <VideoSlotModal
        slot={selectedSlot}
        initialMode="play"
        onSave={() => undefined}
        onClose={() => setSelectedSlot(null)}
      />
    </section>
  );
}
