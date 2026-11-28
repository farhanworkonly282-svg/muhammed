import {ArrowDown, ArrowRight, Play} from 'lucide-react';
import {motion, useReducedMotion} from 'motion/react';
import {SITE_INFO} from '../data/siteContent';
import {ParticleTitle} from './ParticleTitle';
import {ResilientImage} from './ResilientImage';

export function HeroSection({heroIntro}: {heroIntro: string}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="home"
      className="relative overflow-hidden pt-10 pb-10 sm:pt-14 sm:pb-14"
    >
      <div className="relative max-w-7xl mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column */}
          <motion.div
            initial={prefersReducedMotion ? false : {opacity: 0, y: 16}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.55, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-6 flex flex-col justify-between"
          >
            <div>
              <p className="font-mono text-xs text-zinc-400 mb-3">
                Welcome to my portfolio
              </p>

              {/* Giant Interactive Particle Stipple Name matching reference recording */}
              <ParticleTitle
                lines={['HAFIZ FARHAN', 'GUDALUR']}
                fontSize={46}
                maxWidth={500}
              />

              <h1 className="mt-4 font-display text-2xl sm:text-3xl font-bold tracking-tight leading-snug text-[#F5F2EA] [text-wrap:balance]">
                Assalamu Alaikum, I&apos;m{' '}
                <span className="gold-gradient-text">Hafiz Farhan Gudalur</span>
              </h1>

              <div className="mt-2 font-display text-base sm:text-lg font-semibold text-zinc-200">
                Islamic Content Creator <span className="text-[#D4AF37]">·</span> Hafiz{' '}
                <span className="text-[#D4AF37]">·</span> Creative Artist
              </div>

              <p className="mt-1 font-mono text-xs text-zinc-400">
                {SITE_INFO.location}
              </p>

              <p className="mt-5 text-sm sm:text-base leading-relaxed text-zinc-400 max-w-xl">
                {heroIntro}
              </p>
            </div>

            {/* Rounded Pill Action Controls matching recording */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#about"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-full gold-button transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                <span>Explore My Journey</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href="#videos"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#F5F2EA] bg-white/[0.04] border border-white/15 hover:border-[#D4AF37] hover:text-[#D4AF37] rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Watch My Videos</span>
              </a>
            </div>

            {/* Subtle Scroll Indicator matching frame 00:00 */}
            <div className="mt-10 hidden sm:flex items-center gap-3">
              <a
                href="#about"
                className="group inline-flex items-center gap-2.5 text-xs text-zinc-400 hover:text-[#D4AF37] transition-colors"
              >
                <span className="w-7 h-7 rounded-full border border-white/15 group-hover:border-[#D4AF37] flex items-center justify-center transition-colors">
                  <ArrowDown className="w-3.5 h-3.5" />
                </span>
                <span>Scroll Down</span>
              </a>
            </div>
          </motion.div>

          {/* Right Column: Glowing Studio Backlight Portrait Frame */}
          <motion.div
            initial={prefersReducedMotion ? false : {opacity: 0, scale: 0.97}}
            animate={{opacity: 1, scale: 1}}
            transition={{duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-6"
          >
            <div className="relative rounded-2xl border border-white/12 bg-[#0A0A0A]/80 p-2 shadow-2xl">
              {/* Studio Halo Backlight Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-3xl opacity-55 blur-2xl"
                style={{
                  background:
                    'radial-gradient(circle at 55% 45%, rgba(255,255,255,0.22), rgba(212,175,55,0.14) 45%, transparent 75%)',
                }}
              />

              <div className="relative aspect-[4/4.2] sm:aspect-[4/4] w-full rounded-xl overflow-hidden border border-white/10">
                <ResilientImage
                  src={SITE_INFO.images.profilePortrait}
                  alt="Portrait of Hafiz Farhan Gudalur wearing white traditional Islamic attire"
                  title={SITE_INFO.publicName}
                  containerClassName="w-full h-full"
                  className="object-cover object-top"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505]/55 via-transparent to-transparent"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
