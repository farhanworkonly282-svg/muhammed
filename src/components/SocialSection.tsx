import {ArrowUpRight, Instagram, Youtube} from 'lucide-react';
import {motion, useReducedMotion} from 'motion/react';
import {SITE_INFO} from '../data/siteContent';
import {ParticleTitle} from './ParticleTitle';

const SOCIAL_CHANNELS = [
  {
    num: '01.',
    name: 'YouTube',
    handle: SITE_INFO.youtubeHandle,
    url: SITE_INFO.youtubeUrl,
    description:
      "Watch Qur'anic excerpts, authentic Hadith reflections, Islamic reminders, and YouTube Shorts.",
    actionLabel: 'SUBSCRIBE',
    icon: Youtube,
  },
  {
    num: '02.',
    name: 'Instagram',
    handle: SITE_INFO.instagramHandle,
    url: SITE_INFO.instagramUrl,
    description:
      'Follow for Arabic calligraphy studies, creative artwork, drawings, and short visual reminders.',
    actionLabel: 'FOLLOW',
    icon: Instagram,
  },
];

export function SocialSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="social"
      className="relative py-20 sm:py-28 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="pb-8 border-b border-white/10">
          <ParticleTitle text="CONNECT" />
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F5F2EA]">
            Connect With Me
          </h2>
          <p className="mt-2 text-sm sm:text-base text-zinc-400 max-w-2xl">
            Stay connected across YouTube and Instagram for new videos, creative artwork, and reminders.
          </p>
        </div>

        <div className="divide-y divide-white/10 border-b border-white/10">
          {SOCIAL_CHANNELS.map((channel, index) => {
            const Icon = channel.icon;
            return (
              <motion.a
                key={channel.name}
                href={channel.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={prefersReducedMotion ? false : {opacity: 0, y: 14}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, margin: '-60px'}}
                transition={{duration: 0.45, delay: index * 0.06, ease: [0.16, 1, 0.3, 1]}}
                className="group py-7 sm:py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 transition-colors hover:bg-white/[0.015] px-2 -mx-2 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                <div className="flex items-start sm:items-center gap-5 sm:gap-7">
                  <span className="font-mono text-xs text-zinc-500 tabular-nums pt-1 sm:pt-0 shrink-0">
                    {channel.num}
                  </span>

                  <div className="w-11 h-11 rounded-xl bg-white/[0.03] border border-white/10 group-hover:border-[#D4AF37]/50 flex items-center justify-center text-[#D4AF37] transition-colors shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-baseline gap-3">
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F5F2EA] group-hover:text-[#D4AF37] transition-colors">
                        {channel.name}
                      </h3>
                      <span className="font-mono text-xs text-[#D4AF37]">
                        {channel.handle}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-zinc-400 max-w-2xl leading-relaxed">
                      {channel.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 self-end sm:self-center shrink-0">
                  <span className="font-mono text-[11px] tracking-[0.2em] text-zinc-400 group-hover:text-[#D4AF37] transition-colors">
                    {channel.actionLabel}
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
    </section>
  );
}
