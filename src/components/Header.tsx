import {useState} from 'react';
import {ArrowUpRight, Menu, X} from 'lucide-react';
import {SITE_INFO} from '../data/siteContent';
import {KhatamMedallion} from './IslamicPattern';

const NAV_ITEMS = [
  {label: 'Home', href: '#home'},
  {label: 'About Me', href: '#about'},
  {label: 'My Mission', href: '#mission'},
  {label: 'Videos', href: '#videos'},
  {label: 'Contact', href: '#contact'},
  {label: 'Social Media', href: '#social'},
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 luxury-header">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Geometric Emblem + Single-line Brand Wordmark */}
        <a
          href="#home"
          className="inline-flex items-center gap-2.5 font-display text-sm sm:text-base font-bold tracking-[0.08em] uppercase text-[#F5F2EA] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded"
        >
          <KhatamMedallion className="w-4 h-4 text-[#D4AF37] shrink-0" />
          <span>{SITE_INFO.publicName}</span>
        </a>

        {/* Zone 2: Desktop Single-Line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-zinc-400"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-[#F5F2EA] transition-colors duration-150 whitespace-nowrap shrink-0 underline-offset-8 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary Pill CTA + Mobile Hamburger */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#contact"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full gold-button transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
          >
            <span>Get in Touch</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#F5F2EA] hover:text-[#D4AF37] hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#050505]/95 backdrop-blur-xl px-6 py-5">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-2.5 text-sm font-medium text-[#F5F2EA] hover:text-[#D4AF37] transition-colors whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
