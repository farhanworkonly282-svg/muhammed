import {useCallback, useEffect, useRef, useState} from 'react';
import {AboutSection} from './components/AboutSection';
import {AdminPortal, type SiteOverrides} from './components/AdminPortal';
import {ContactSection} from './components/ContactSection';
import {Footer} from './components/Footer';
import {Header} from './components/Header';
import {HeroSection} from './components/HeroSection';
import {MissionSection} from './components/MissionSection';
import {ParticleBandSection} from './components/ParticleBandSection';
import {ParticleConstellation} from './components/ParticleConstellation';
import {SocialSection} from './components/SocialSection';
import {VideosSection} from './components/VideosSection';
import {DEFAULT_VIDEO_SLOTS, SITE_INFO} from './data/siteContent';

const DEFAULT_SITE_DATA: SiteOverrides = {
  videoSlots: DEFAULT_VIDEO_SLOTS,
  heroIntro: SITE_INFO.heroIntro,
  missionStatement: SITE_INFO.missionStatement,
  aboutParagraphs: SITE_INFO.aboutParagraphs,
};

function isAdminPath(): boolean {
  return window.location.pathname.replace(/\/+$/, '') === '/admin';
}

export default function App() {
  const [siteData, setSiteData] = useState<SiteOverrides>(DEFAULT_SITE_DATA);
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => isAdminPath());

  const pressedKeysRef = useRef<Set<string>>(new Set());
  const lastCtrlFAtRef = useRef<number>(0);

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  const openPortal = useCallback(() => {
    setIsAdminRoute(true);
    if (!isAdminPath()) {
      window.history.pushState({admin: true}, '', '/admin');
    }
  }, []);

  const exitPortal = useCallback(() => {
    setIsAdminRoute(false);
    if (isAdminPath()) {
      window.history.pushState({admin: false}, '', '/');
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setIsAdminRoute(isAdminPath());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Load persisted site overrides (videos & editable copy)
  useEffect(() => {
    let cancelled = false;
    fetch('/api/site-data')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Partial<SiteOverrides> | null) => {
        if (cancelled || !data) return;
        setSiteData({
          videoSlots:
            Array.isArray(data.videoSlots) && data.videoSlots.length > 0
              ? data.videoSlots
              : DEFAULT_VIDEO_SLOTS,
          heroIntro:
            typeof data.heroIntro === 'string' && data.heroIntro.trim()
              ? data.heroIntro
              : SITE_INFO.heroIntro,
          missionStatement:
            typeof data.missionStatement === 'string' && data.missionStatement.trim()
              ? data.missionStatement
              : SITE_INFO.missionStatement,
          aboutParagraphs:
            Array.isArray(data.aboutParagraphs) && data.aboutParagraphs.length > 0
              ? data.aboutParagraphs
              : SITE_INFO.aboutParagraphs,
        });
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  // Global Ctrl+F+A chord listener (plus Ctrl+Shift+A fallback) to toggle Admin Portal
  useEffect(() => {
    const togglePortal = () => {
      if (isAdminPath()) {
        exitPortal();
      } else {
        openPortal();
      }
      pressedKeysRef.current.clear();
      lastCtrlFAtRef.current = 0;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const code = e.code;
      const isF = key === 'f' || code === 'KeyF';
      const isA = key === 'a' || code === 'KeyA';
      const hasModifier = e.ctrlKey || e.metaKey;

      if (isF) pressedKeysRef.current.add('f');
      if (isA) pressedKeysRef.current.add('a');

      // Ctrl+Shift+A fallback if outer iframe host intercepts Ctrl+F
      if (hasModifier && e.shiftKey && isA) {
        e.preventDefault();
        togglePortal();
        return;
      }

      if (hasModifier && isF) {
        // Prevent browser Find bar from stealing focus before 'A' completes Ctrl+F+A
        e.preventDefault();
        lastCtrlFAtRef.current = Date.now();
        if (pressedKeysRef.current.has('a')) {
          togglePortal();
        }
        return;
      }

      if (isA) {
        const isHeldTogether = hasModifier && pressedKeysRef.current.has('f');
        const isRecentChord = Date.now() - lastCtrlFAtRef.current < 1500;
        if (isHeldTogether || isRecentChord) {
          e.preventDefault();
          togglePortal();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === 'f' || e.code === 'KeyF') pressedKeysRef.current.delete('f');
      if (key === 'a' || e.code === 'KeyA') pressedKeysRef.current.delete('a');
    };

    const handleBlur = () => {
      pressedKeysRef.current.clear();
    };

    window.addEventListener('keydown', handleKeyDown, {capture: true});
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown, {capture: true});
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [openPortal, exitPortal]);

  if (isAdminRoute) {
    return (
      <AdminPortal
        currentSite={siteData}
        onSiteUpdated={setSiteData}
        onExitPortal={exitPortal}
      />
    );
  }

  return (
    <div className="relative min-h-screen flex flex-col bg-[#050505] text-[#F5F2EA]">
      <ParticleConstellation />
      <div className="relative z-10 flex flex-col min-h-screen">
        <Header />

        <main className="flex-1">
          <HeroSection heroIntro={siteData.heroIntro} />
          <ParticleBandSection />
          <AboutSection aboutParagraphs={siteData.aboutParagraphs} />
          <MissionSection missionStatement={siteData.missionStatement} />
          <VideosSection slots={siteData.videoSlots} />
          <ContactSection />
          <SocialSection />
        </main>

        <Footer onOpenAdmin={openPortal} />
      </div>
    </div>
  );
}
