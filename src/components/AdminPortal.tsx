import {useEffect, useMemo, useState} from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ExternalLink,
  FileText,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MailOpen,
  Plus,
  RotateCcw,
  Save,
  Search,
  Settings,
  Trash2,
  Video,
} from 'lucide-react';
import {
  DEFAULT_VIDEO_SLOTS,
  SITE_INFO,
  extractYouTubeId,
  getYouTubeThumbnail,
  type VideoCategory,
  type VideoSlot,
} from '../data/siteContent';
import {KhatamMedallion} from './IslamicPattern';
import {ResilientImage} from './ResilientImage';

export interface SiteOverrides {
  videoSlots: VideoSlot[];
  heroIntro: string;
  missionStatement: string;
  aboutParagraphs: string[];
}

interface InquiryRecord {
  id: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  emailDelivered: boolean;
  read?: boolean;
}

interface AdminPortalProps {
  currentSite: SiteOverrides;
  onSiteUpdated: (next: SiteOverrides) => void;
  onExitPortal: () => void;
}

type PortalTab = 'overview' | 'videos' | 'content' | 'inquiries' | 'settings';

const SLOT_CATEGORIES: Exclude<VideoCategory, 'All'>[] = [
  "Qur'anic Excerpts",
  'Hadith Excerpts',
  'Islamic Reminders',
  'YouTube Shorts',
];

export function AdminPortal({
  currentSite,
  onSiteUpdated,
  onExitPortal,
}: AdminPortalProps) {
  // Bearer token stays strictly in React memory (never localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [envConfigured, setEnvConfigured] = useState(false);
  const [emailConfigured, setEmailConfigured] = useState(false);
  const [statusLoading, setStatusLoading] = useState(true);

  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<PortalTab>('overview');
  const [draftVideos, setDraftVideos] = useState<VideoSlot[]>(currentSite.videoSlots);
  const [draftHeroIntro, setDraftHeroIntro] = useState(currentSite.heroIntro);
  const [draftMission, setDraftMission] = useState(currentSite.missionStatement);
  const [draftAbout, setDraftAbout] = useState<string>(currentSite.aboutParagraphs.join('\n\n'));
  const [saveFeedback, setSaveFeedback] = useState('');
  const [saving, setSaving] = useState(false);

  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);
  const [inquirySearch, setInquirySearch] = useState('');

  // Change passcode state
  const [currentPassInput, setCurrentPassInput] = useState('');
  const [newPassInput, setNewPassInput] = useState('');
  const [passChangeMsg, setPassChangeMsg] = useState('');

  useEffect(() => {
    setDraftVideos(currentSite.videoSlots);
    setDraftHeroIntro(currentSite.heroIntro);
    setDraftMission(currentSite.missionStatement);
    setDraftAbout(currentSite.aboutParagraphs.join('\n\n'));
  }, [currentSite]);

  useEffect(() => {
    let cancelled = false;
    setStatusLoading(true);
    fetch('/api/admin/status', {
      headers: token ? {Authorization: `Bearer ${token}`} : undefined,
    })
      .then((res) => res.json())
      .then(
        (data: {
          envConfigured?: boolean;
          needsSetup?: boolean;
          authenticated?: boolean;
          emailConfigured?: boolean;
        }) => {
          if (cancelled) return;
          setEnvConfigured(Boolean(data.envConfigured));
          setNeedsSetup(Boolean(data.needsSetup));
          setEmailConfigured(Boolean(data.emailConfigured));
          if (!data.authenticated && token) {
            setToken(null);
          }
        },
      )
      .catch(() => {
        if (!cancelled) setAuthError('Unable to reach server admin status.');
      })
      .finally(() => {
        if (!cancelled) setStatusLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    setInquiriesLoading(true);
    fetch('/api/admin/inquiries', {
      headers: {Authorization: `Bearer ${token}`},
    })
      .then((res) => {
        if (!res.ok) throw new Error('Unauthorized');
        return res.json();
      })
      .then((data: {inquiries?: InquiryRecord[]}) => {
        if (!cancelled && Array.isArray(data.inquiries)) {
          setInquiries(data.inquiries);
        }
      })
      .catch(() => {
        if (!cancelled) setInquiries([]);
      })
      .finally(() => {
        if (!cancelled) setInquiriesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const configuredVideoCount = useMemo(
    () =>
      draftVideos.filter((v) => Boolean(extractYouTubeId(v.youtubeUrl) && v.title.trim())).length,
    [draftVideos],
  );

  const unreadCount = useMemo(
    () => inquiries.filter((item) => !item.read).length,
    [inquiries],
  );

  const filteredInquiries = useMemo(() => {
    const q = inquirySearch.trim().toLowerCase();
    if (!q) return inquiries;
    return inquiries.filter(
      (item) =>
        item.fullName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q),
    );
  }, [inquiries, inquirySearch]);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.length < 6) {
      setAuthError('Passcode must be at least 6 characters.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('Passcodes do not match.');
      return;
    }
    setAuthSubmitting(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({passcode}),
      });
      const data = (await res.json()) as {token?: string; error?: string};
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Could not save passcode.');
        return;
      }
      setToken(data.token);
      setNeedsSetup(false);
      setPasscode('');
      setConfirmPasscode('');
    } catch {
      setAuthError('Network error while configuring admin passcode.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode) {
      setAuthError('Please enter your admin passcode.');
      return;
    }
    setAuthSubmitting(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({passcode}),
      });
      const data = (await res.json()) as {token?: string; error?: string};
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Incorrect passcode.');
        return;
      }
      setToken(data.token);
      setPasscode('');
    } catch {
      setAuthError('Network error during sign in.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: {Authorization: `Bearer ${token}`},
      }).catch(() => undefined);
    }
    setToken(null);
  };

  const handleSaveSite = async () => {
    if (!token) return;
    setSaving(true);
    setSaveFeedback('');
    const paragraphs = draftAbout
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    try {
      const res = await fetch('/api/admin/site-data', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          videoSlots: draftVideos,
          heroIntro: draftHeroIntro,
          missionStatement: draftMission,
          aboutParagraphs: paragraphs.length > 0 ? paragraphs : SITE_INFO.aboutParagraphs,
        }),
      });
      if (!res.ok) {
        setSaveFeedback('Could not save changes. Please sign in again.');
        return;
      }
      onSiteUpdated({
        videoSlots: draftVideos,
        heroIntro: draftHeroIntro,
        missionStatement: draftMission,
        aboutParagraphs: paragraphs.length > 0 ? paragraphs : SITE_INFO.aboutParagraphs,
      });
      setSaveFeedback('Changes saved to live website.');
      window.setTimeout(() => setSaveFeedback(''), 2500);
    } catch {
      setSaveFeedback('Network error saving changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!token) return;
    setSaving(true);
    try {
      await fetch('/api/admin/site-data', {
        method: 'DELETE',
        headers: {Authorization: `Bearer ${token}`},
      });
      const defaults: SiteOverrides = {
        videoSlots: DEFAULT_VIDEO_SLOTS,
        heroIntro: SITE_INFO.heroIntro,
        missionStatement: SITE_INFO.missionStatement,
        aboutParagraphs: SITE_INFO.aboutParagraphs,
      };
      setDraftVideos(defaults.videoSlots);
      setDraftHeroIntro(defaults.heroIntro);
      setDraftMission(defaults.missionStatement);
      setDraftAbout(defaults.aboutParagraphs.join('\n\n'));
      onSiteUpdated(defaults);
      setSaveFeedback('Restored default site content.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleRead = async (item: InquiryRecord) => {
    if (!token) return;
    const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(item.id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({read: !item.read}),
    });
    if (res.ok) {
      const data = (await res.json()) as {inquiries?: InquiryRecord[]};
      if (Array.isArray(data.inquiries)) setInquiries(data.inquiries);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!token) return;
    const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: {Authorization: `Bearer ${token}`},
    });
    if (res.ok) {
      const data = (await res.json()) as {inquiries?: InquiryRecord[]};
      if (Array.isArray(data.inquiries)) setInquiries(data.inquiries);
    }
  };

  const handleChangePasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setPassChangeMsg('');
    const res = await fetch('/api/admin/change-passcode', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        currentPasscode: currentPassInput,
        newPasscode: newPassInput,
      }),
    });
    const data = (await res.json()) as {ok?: boolean; error?: string};
    if (!res.ok) {
      setPassChangeMsg(data.error || 'Could not update passcode.');
      return;
    }
    setCurrentPassInput('');
    setNewPassInput('');
    setPassChangeMsg('Passcode updated successfully.');
  };

  const moveVideoSlot = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= draftVideos.length) return;
    setDraftVideos((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return copy;
    });
  };

  const addVideoSlot = () => {
    const nextIdx = draftVideos.length + 1;
    setDraftVideos((prev) => [
      ...prev,
      {
        id: `slot-${Date.now()}`,
        slotLabel: `Slot ${String(nextIdx).padStart(2, '0')} · Islamic Reminders`,
        category: 'Islamic Reminders',
        title: '',
        youtubeUrl: '',
        customThumbnail: '',
        description: 'Ready for your YouTube video link from @depthsofislam.',
      },
    ]);
  };

  // Unauthenticated Gate View
  if (!token) {
    return (
      <div className="min-h-screen bg-[#050505] text-[#F5F2EA] flex flex-col">
        <header className="luxury-header h-16 px-6 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <KhatamMedallion className="w-5 h-5 text-[#D4AF37]" />
            <span className="font-display text-lg font-semibold">
              {SITE_INFO.publicName} · Admin Portal
            </span>
          </div>

          <button
            type="button"
            onClick={onExitPortal}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#F5F2EA] bg-[#121212] border border-[#D4AF37]/25 hover:border-[#D4AF37] rounded-lg transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Website</span>
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-md luxury-surface rounded-2xl p-8">
            {statusLoading ? (
              <p className="text-center text-sm text-[#B5AFA2]">
                Verifying portal status...
              </p>
            ) : needsSetup ? (
              <form onSubmit={handleBootstrap} className="space-y-5">
                <div className="flex items-center gap-2 text-[#D4AF37] text-xs font-medium">
                  <KeyRound className="w-4 h-4" />
                  <span>Initial Portal Setup</span>
                </div>
                <h1 className="font-display text-3xl font-semibold text-[#F5F2EA]">
                  Claim Your Admin Portal
                </h1>
                <p className="text-sm text-[#B5AFA2] leading-relaxed">
                  Create a private passcode (stored securely with scrypt hashing) to manage videos, site copy, and inquiries.
                </p>
                <div>
                  <label htmlFor="portal-new-pass" className="block text-xs font-medium text-[#D5CFC2] mb-1.5">
                    New Passcode (min 6 characters)
                  </label>
                  <input
                    id="portal-new-pass"
                    type="password"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    autoFocus
                    className="w-full px-3.5 py-2.5 text-sm bg-[#080808] border border-[#D4AF37]/30 rounded-lg text-[#F5F2EA] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  />
                </div>
                <div>
                  <label htmlFor="portal-confirm-pass" className="block text-xs font-medium text-[#D5CFC2] mb-1.5">
                    Confirm Passcode
                  </label>
                  <input
                    id="portal-confirm-pass"
                    type="password"
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#080808] border border-[#D4AF37]/30 rounded-lg text-[#F5F2EA] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  />
                </div>
                {authError && <p className="text-xs text-red-400">{authError}</p>}
                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full py-2.5 text-sm font-semibold rounded-lg gold-button cursor-pointer disabled:opacity-60"
                >
                  {authSubmitting ? 'Setting Up...' : 'Create Passcode & Open Portal'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-5">
                <div className="flex items-center gap-2 text-[#D4AF37] text-xs font-medium">
                  <Lock className="w-4 h-4" />
                  <span>Protected Workspace · Ctrl+F+A</span>
                </div>
                <h1 className="font-display text-3xl font-semibold text-[#F5F2EA]">
                  Admin Portal Sign In
                </h1>
                <p className="text-sm text-[#B5AFA2] leading-relaxed">
                  {envConfigured
                    ? 'Enter your configured ADMIN_PASSCODE secret to manage your website.'
                    : 'Enter your private Admin Portal passcode to continue.'}
                </p>
                <div>
                  <label htmlFor="portal-login-pass" className="block text-xs font-medium text-[#D5CFC2] mb-1.5">
                    Passcode
                  </label>
                  <input
                    id="portal-login-pass"
                    type="password"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    autoFocus
                    className="w-full px-3.5 py-2.5 text-sm bg-[#080808] border border-[#D4AF37]/30 rounded-lg text-[#F5F2EA] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  />
                </div>
                {authError && <p className="text-xs text-red-400">{authError}</p>}
                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full py-2.5 text-sm font-semibold rounded-lg gold-button cursor-pointer disabled:opacity-60"
                >
                  {authSubmitting ? 'Signing In...' : 'Enter Admin Portal'}
                </button>
              </form>
            )}
          </div>
        </main>
      </div>
    );
  }

  const navItems: {id: PortalTab; label: string; icon: typeof LayoutDashboard; count?: number}[] = [
    {id: 'overview', label: 'Overview', icon: LayoutDashboard},
    {id: 'videos', label: 'Videos Manager', icon: Video, count: draftVideos.length},
    {id: 'content', label: 'Site Copy', icon: FileText},
    {id: 'inquiries', label: 'Inquiries Inbox', icon: Inbox, count: unreadCount || inquiries.length},
    {id: 'settings', label: 'Security & SEO', icon: Settings},
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F2EA] flex flex-col">
      {/* Top Portal Header */}
      <header className="sticky top-0 z-30 luxury-header h-16 px-6 sm:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <KhatamMedallion className="w-5 h-5 text-[#D4AF37] shrink-0" />
          <span className="font-display text-lg font-semibold truncate">
            {SITE_INFO.publicName} · Admin Portal
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {(activeTab === 'videos' || activeTab === 'content') && (
            <button
              type="button"
              onClick={handleSaveSite}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg gold-button cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Publish Changes'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onExitPortal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#F5F2EA] bg-[#121212] border border-[#D4AF37]/25 hover:border-[#D4AF37] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>View Site</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#B5AFA2] hover:text-[#F5F2EA] bg-[#121212] border border-white/10 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-6 sm:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Sidebar Navigation */}
        <aside className="lg:col-span-3 space-y-2">
          <nav aria-label="Admin Portal Sections" className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center justify-between gap-3 px-4 py-2.5 text-sm font-medium rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#D4AF37] text-[#080808] font-semibold'
                      : 'text-[#B5AFA2] hover:text-[#F5F2EA] hover:bg-[#121212]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && (
                    <span
                      className={`text-xs font-mono tabular-nums ${
                        active ? 'text-[#080808]' : 'text-[#D4AF37]'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {saveFeedback && (
            <div className="mt-4 p-3 rounded-xl bg-[#121212] border border-[#D4AF37]/35 text-xs text-[#D4AF37] flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>{saveFeedback}</span>
            </div>
          )}
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9 space-y-8">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-3xl font-semibold text-[#F5F2EA]">
                  Portal Overview
                </h1>
                <p className="mt-1 text-sm text-[#B5AFA2]">
                  Manage YouTube video slots, biography and mission copy, and incoming messages for {SITE_INFO.publicName}.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="luxury-surface rounded-2xl p-5">
                  <div className="text-xs text-[#B5AFA2]">Linked Videos</div>
                  <div className="mt-2 font-display text-3xl font-semibold text-[#F5F2EA] tabular-nums">
                    {configuredVideoCount} / {draftVideos.length}
                  </div>
                </div>

                <div className="luxury-surface rounded-2xl p-5">
                  <div className="text-xs text-[#B5AFA2]">Unread Inquiries</div>
                  <div className="mt-2 font-display text-3xl font-semibold text-[#D4AF37] tabular-nums">
                    {unreadCount}
                  </div>
                </div>

                <div className="luxury-surface rounded-2xl p-5">
                  <div className="text-xs text-[#B5AFA2]">Total Inquiries</div>
                  <div className="mt-2 font-display text-3xl font-semibold text-[#F5F2EA] tabular-nums">
                    {inquiries.length}
                  </div>
                </div>

                <div className="luxury-surface rounded-2xl p-5">
                  <div className="text-xs text-[#B5AFA2]">Outbound Mail</div>
                  <div className="mt-2 font-display text-2xl font-semibold text-[#F5F2EA]">
                    {emailConfigured ? 'Active' : 'Inbox Only'}
                  </div>
                </div>
              </div>

              <div className="luxury-surface rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#F5F2EA]">
                    Quick Actions
                  </h2>
                  <p className="mt-1 text-sm text-[#B5AFA2]">
                    Keyboard shortcut <span className="font-mono text-[#D4AF37]">Ctrl + F + A</span> toggles this portal from anywhere on your site.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('videos')}
                    className="px-4 py-2 text-xs font-semibold rounded-lg gold-button cursor-pointer"
                  >
                    Add YouTube Videos
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('inquiries')}
                    className="px-4 py-2 text-xs font-medium text-[#F5F2EA] bg-[#121212] border border-[#D4AF37]/30 hover:border-[#D4AF37] rounded-lg cursor-pointer"
                  >
                    Open Inbox
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* VIDEOS MANAGER TAB */}
          {activeTab === 'videos' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-3xl font-semibold text-[#F5F2EA]">
                    Videos Manager
                  </h1>
                  <p className="mt-1 text-sm text-[#B5AFA2]">
                    Paste real YouTube or Shorts URLs from {SITE_INFO.youtubeHandle}. Thumbnails preview automatically.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addVideoSlot}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg gold-button cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Video Slot</span>
                </button>
              </div>

              <div className="space-y-5">
                {draftVideos.map((slot, idx) => {
                  const validId = extractYouTubeId(slot.youtubeUrl);
                  const previewThumb = getYouTubeThumbnail(slot.youtubeUrl, slot.customThumbnail);

                  return (
                    <div
                      key={slot.id}
                      className="luxury-surface rounded-2xl p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-start"
                    >
                      {/* Thumbnail Preview */}
                      <div className="md:col-span-4 aspect-video rounded-xl overflow-hidden bg-[#121212] border border-[#D4AF37]/20">
                        <ResilientImage
                          src={previewThumb || SITE_INFO.images.videoStudio}
                          alt={slot.title || slot.slotLabel}
                          title={slot.title || slot.slotLabel}
                          containerClassName="w-full h-full"
                          className={validId ? 'opacity-95' : 'opacity-40'}
                        />
                      </div>

                      {/* Form Controls */}
                      <div className="md:col-span-8 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-mono text-[#D4AF37] tabular-nums">
                            #{idx + 1} · {validId ? `YouTube ID: ${validId}` : 'Awaiting YouTube URL'}
                          </span>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => moveVideoSlot(idx, -1)}
                              disabled={idx === 0}
                              aria-label="Move slot up"
                              className="p-1.5 text-[#B5AFA2] hover:text-[#F5F2EA] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveVideoSlot(idx, 1)}
                              disabled={idx === draftVideos.length - 1}
                              aria-label="Move slot down"
                              className="p-1.5 text-[#B5AFA2] hover:text-[#F5F2EA] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            {draftVideos.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setDraftVideos((prev) => prev.filter((item) => item.id !== slot.id))
                                }
                                className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-red-400 cursor-pointer ml-2"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Remove</span>
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={slot.title}
                            onChange={(e) =>
                              setDraftVideos((prev) =>
                                prev.map((item) =>
                                  item.id === slot.id ? {...item, title: e.target.value} : item,
                                ),
                              )
                            }
                            placeholder="Exact YouTube video title"
                            className="px-3 py-2 text-sm bg-[#080808] border border-white/15 rounded-lg text-[#F5F2EA] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                          />

                          <select
                            value={slot.category}
                            onChange={(e) =>
                              setDraftVideos((prev) =>
                                prev.map((item) =>
                                  item.id === slot.id
                                    ? {
                                        ...item,
                                        category: e.target.value as Exclude<VideoCategory, 'All'>,
                                      }
                                    : item,
                                ),
                              )
                            }
                            className="px-3 py-2 text-sm bg-[#080808] border border-white/15 rounded-lg text-[#F5F2EA] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                          >
                            {SLOT_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="url"
                            value={slot.youtubeUrl}
                            onChange={(e) =>
                              setDraftVideos((prev) =>
                                prev.map((item) =>
                                  item.id === slot.id ? {...item, youtubeUrl: e.target.value} : item,
                                ),
                              )
                            }
                            placeholder="https://www.youtube.com/watch?v=..."
                            className="px-3 py-2 text-sm bg-[#080808] border border-white/15 rounded-lg text-[#F5F2EA] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                          />

                          <input
                            type="url"
                            value={slot.customThumbnail || ''}
                            onChange={(e) =>
                              setDraftVideos((prev) =>
                                prev.map((item) =>
                                  item.id === slot.id
                                    ? {...item, customThumbnail: e.target.value}
                                    : item,
                                ),
                              )
                            }
                            placeholder="Custom thumbnail URL (optional)"
                            className="px-3 py-2 text-sm bg-[#080808] border border-white/15 rounded-lg text-[#F5F2EA] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                          />
                        </div>

                        <input
                          type="text"
                          value={slot.description}
                          onChange={(e) =>
                            setDraftVideos((prev) =>
                              prev.map((item) =>
                                item.id === slot.id ? {...item, description: e.target.value} : item,
                              ),
                            )
                          }
                          placeholder="Short description"
                          className="w-full px-3 py-2 text-sm bg-[#080808] border border-white/15 rounded-lg text-[#F5F2EA] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleSaveSite}
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg gold-button cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : 'Save & Publish Video Slots'}</span>
                </button>
              </div>
            </div>
          )}

          {/* SITE CONTENT TAB */}
          {activeTab === 'content' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-3xl font-semibold text-[#F5F2EA]">
                    Site Copy Editor
                  </h1>
                  <p className="mt-1 text-sm text-[#B5AFA2]">
                    Update your introduction, biography, and mission statement live.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleResetDefaults}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#B5AFA2] hover:text-[#F5F2EA] bg-[#121212] border border-white/10 rounded-lg cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset All Copy &amp; Videos</span>
                </button>
              </div>

              <div className="luxury-surface rounded-2xl p-6 sm:p-8 space-y-5">
                <div>
                  <label htmlFor="portal-hero-intro" className="block text-xs font-medium text-[#D5CFC2] mb-1.5">
                    Home Hero Introduction
                  </label>
                  <textarea
                    id="portal-hero-intro"
                    rows={3}
                    value={draftHeroIntro}
                    onChange={(e) => setDraftHeroIntro(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#080808] border border-[#D4AF37]/25 rounded-lg text-[#F5F2EA] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  />
                </div>

                <div>
                  <label htmlFor="portal-about" className="block text-xs font-medium text-[#D5CFC2] mb-1.5">
                    About Me Paragraphs (separate paragraphs with a blank line)
                  </label>
                  <textarea
                    id="portal-about"
                    rows={7}
                    value={draftAbout}
                    onChange={(e) => setDraftAbout(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#080808] border border-[#D4AF37]/25 rounded-lg text-[#F5F2EA] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  />
                </div>

                <div>
                  <label htmlFor="portal-mission" className="block text-xs font-medium text-[#D5CFC2] mb-1.5">
                    Mission Statement
                  </label>
                  <textarea
                    id="portal-mission"
                    rows={3}
                    value={draftMission}
                    onChange={(e) => setDraftMission(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#080808] border border-[#D4AF37]/25 rounded-lg text-[#F5F2EA] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveSite}
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg gold-button cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Saving...' : 'Save & Publish Site Copy'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* INQUIRIES INBOX TAB */}
          {activeTab === 'inquiries' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-3xl font-semibold text-[#F5F2EA]">
                    Inquiries Inbox
                  </h1>
                  <p className="mt-1 text-sm text-[#B5AFA2]">
                    Messages submitted through your public Get in Touch form.
                  </p>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-[#B5AFA2] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={inquirySearch}
                    onChange={(e) => setInquirySearch(e.target.value)}
                    placeholder="Search inquiries..."
                    className="w-full pl-9 pr-3 py-2 text-xs bg-[#121212] border border-[#D4AF37]/25 rounded-lg text-[#F5F2EA] placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  />
                </div>
              </div>

              {inquiriesLoading ? (
                <div className="luxury-surface rounded-2xl p-8 text-center text-sm text-[#B5AFA2]">
                  Loading messages...
                </div>
              ) : filteredInquiries.length === 0 ? (
                <div className="luxury-surface rounded-2xl p-12 text-center text-sm text-[#B5AFA2]">
                  {inquirySearch ? 'No inquiries match your search.' : 'No contact inquiries yet.'}
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredInquiries.map((item) => (
                    <div
                      key={item.id}
                      className={`luxury-surface rounded-2xl p-6 space-y-3 ${
                        item.read ? 'opacity-80' : 'border-[#D4AF37]/45'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span className="font-display text-xl font-semibold text-[#F5F2EA]">
                            {item.subject}
                          </span>
                          {!item.read && (
                            <span className="text-xs font-medium text-[#D4AF37]">· Unread</span>
                          )}
                        </div>

                        <div className="flex items-center gap-3 text-xs text-[#B5AFA2] font-mono tabular-nums">
                          <span>{new Date(item.createdAt).toLocaleString()}</span>
                          <button
                            type="button"
                            onClick={() => handleToggleRead(item)}
                            className="inline-flex items-center gap-1 text-[#D4AF37] hover:underline cursor-pointer font-sans"
                          >
                            <MailOpen className="w-3.5 h-3.5" />
                            <span>{item.read ? 'Mark Unread' : 'Mark Read'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteInquiry(item.id)}
                            className="text-zinc-400 hover:text-red-400 cursor-pointer font-sans"
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      <div className="text-xs text-[#D4AF37]">
                        From: {item.fullName} ({item.email}) ·{' '}
                        {item.emailDelivered ? 'Delivered via Email' : 'Saved in Portal Inbox'}
                      </div>

                      <p className="text-sm leading-relaxed text-[#D5CFC2] whitespace-pre-wrap">
                        {item.message}
                      </p>

                      <a
                        href={`mailto:${item.email}?subject=${encodeURIComponent(`Re: ${item.subject}`)}`}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D4AF37] hover:underline"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Reply to {item.email}</span>
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SECURITY & SEO TAB */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-3xl font-semibold text-[#F5F2EA]">
                  Security &amp; SEO Status
                </h1>
                <p className="mt-1 text-sm text-[#B5AFA2]">
                  Manage your portal passcode and verify deployment indexing assets.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="luxury-surface rounded-2xl p-6 space-y-4">
                  <h2 className="font-display text-xl font-semibold text-[#F5F2EA]">
                    Portal Passcode
                  </h2>
                  {envConfigured ? (
                    <p className="text-sm text-[#B5AFA2]">
                      Passcode is currently managed by the <span className="font-mono text-[#F5F2EA]">ADMIN_PASSCODE</span> environment secret.
                    </p>
                  ) : (
                    <form onSubmit={handleChangePasscode} className="space-y-3">
                      <div>
                        <label htmlFor="cur-pass" className="block text-xs text-[#D5CFC2] mb-1">
                          Current Passcode
                        </label>
                        <input
                          id="cur-pass"
                          type="password"
                          value={currentPassInput}
                          onChange={(e) => setCurrentPassInput(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-[#080808] border border-white/15 rounded-lg text-[#F5F2EA] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                        />
                      </div>
                      <div>
                        <label htmlFor="new-pass" className="block text-xs text-[#D5CFC2] mb-1">
                          New Passcode (min 6 characters)
                        </label>
                        <input
                          id="new-pass"
                          type="password"
                          value={newPassInput}
                          onChange={(e) => setNewPassInput(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-[#080808] border border-white/15 rounded-lg text-[#F5F2EA] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                        />
                      </div>
                      {passChangeMsg && (
                        <p className="text-xs text-[#D4AF37]">{passChangeMsg}</p>
                      )}
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-semibold rounded-lg gold-button cursor-pointer"
                      >
                        Update Passcode
                      </button>
                    </form>
                  )}
                </div>

                <div className="luxury-surface rounded-2xl p-6 space-y-4">
                  <h2 className="font-display text-xl font-semibold text-[#F5F2EA]">
                    SEO &amp; Delivery Checklist
                  </h2>
                  <ul className="space-y-2.5 text-sm text-[#D5CFC2]">
                    <li className="flex items-center justify-between">
                      <span>Canonical Domain</span>
                      <span className="font-mono text-xs text-[#D4AF37]">hfzfarhangdr.vercel.app</span>
                    </li>
                    <li className="flex items-center justify-between">
                      <span>Outbound Mail Service</span>
                      <span className="font-mono text-xs text-[#D4AF37]">
                        {emailConfigured ? 'Configured' : 'Set RESEND_API_KEY'}
                      </span>
                    </li>
                    <li className="flex items-center justify-between">
                      <span>Sitemap XML</span>
                      <a
                        href="/sitemap.xml"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[#D4AF37] hover:underline"
                      >
                        <span>/sitemap.xml</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </li>
                    <li className="flex items-center justify-between">
                      <span>Robots Policy</span>
                      <a
                        href="/robots.txt"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[#D4AF37] hover:underline"
                      >
                        <span>/robots.txt</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
