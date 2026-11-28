import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3000;
const RECIPIENT_EMAIL = process.env.CONTACT_RECIPIENT_EMAIL || 'farhanart282@gmail.com';

const DATA_DIR = path.resolve(__dirname, '.data');
const AUTH_FILE = resolveDataFile('admin-auth.json');
const SITE_FILE = resolveDataFile('site-data.json');
const INQUIRIES_FILE = resolveDataFile('inquiries.json');

function resolveDataFile(fileName: string): string {
  const resolved = path.resolve(DATA_DIR, fileName);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid data file path');
  }
  return resolved;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonFile(filePath: string, data: unknown): void {
  ensureDataDir();
  const tempPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, filePath);
}

// Rate limit buckets (per IP)
const contactRateBuckets = new Map<string, {count: number; resetAt: number}>();
const authRateBuckets = new Map<string, {count: number; resetAt: number}>();

function isRateLimited(
  buckets: Map<string, {count: number; resetAt: number}>,
  ip: string,
  maxRequests: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const existing = buckets.get(ip);
  if (!existing || now > existing.resetAt) {
    buckets.set(ip, {count: 1, resetAt: now + windowMs});
    return false;
  }
  if (existing.count >= maxRequests) {
    return true;
  }
  existing.count += 1;
  return false;
}

// In-memory admin sessions (token -> expiresAt timestamp)
const SESSION_TTL_MS = 4 * 60 * 60 * 1000;
const adminSessions = new Map<string, number>();

function createSessionToken(): string {
  const token = crypto.randomBytes(32).toString('hex');
  adminSessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function verifyBearerToken(authHeader: string | undefined): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return null;
  const expiresAt = adminSessions.get(token);
  if (!expiresAt) return null;
  if (Date.now() > expiresAt) {
    adminSessions.delete(token);
    return null;
  }
  return token;
}

interface StoredAuthRecord {
  salt: string;
  hash: string;
  createdAt: string;
}

function hashPasscode(passcode: string, salt?: string): {salt: string; hash: string} {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, usedSalt, 64).toString('hex');
  return {salt: usedSalt, hash: derived};
}

function verifyEnvPasscode(input: string, envPasscode: string): boolean {
  const inputDigest = crypto.createHash('sha256').update(input).digest();
  const envDigest = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(inputDigest, envDigest);
}

function verifyStoredPasscode(input: string, record: StoredAuthRecord): boolean {
  const {hash} = hashPasscode(input, record.salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(record.hash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}

function sanitizeHttpUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Ignore invalid URL
  }
  return '';
}

const VALID_CATEGORIES = new Set([
  "Qur'anic Excerpts",
  'Hadith Excerpts',
  'Islamic Reminders',
  'YouTube Shorts',
]);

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

interface StoredSiteOverrides {
  videoSlots?: Array<{
    id: string;
    slotLabel: string;
    category: string;
    title: string;
    youtubeUrl: string;
    customThumbnail?: string;
    description: string;
  }>;
  heroIntro?: string;
  missionStatement?: string;
  aboutParagraphs?: string[];
}

function requireAdmin(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
): void {
  const token = verifyBearerToken(req.headers.authorization);
  if (!token) {
    res.status(401).json({error: 'Admin authentication required.'});
    return;
  }
  next();
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({limit: '32kb'}));

  // Public site overrides (videos & editable copy)
  app.get('/api/site-data', (_req, res) => {
    const stored = readJsonFile<StoredSiteOverrides>(SITE_FILE, {});
    res.json(stored);
  });

  // Admin auth & environment capability status (never leaks secret values)
  app.get('/api/admin/status', (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';
    const storedAuth = readJsonFile<StoredAuthRecord | null>(AUTH_FILE, null);
    const authenticated = Boolean(verifyBearerToken(req.headers.authorization));
    const emailConfigured = Boolean(
      process.env.RESEND_API_KEY?.trim() || process.env.FORMSPREE_ENDPOINT?.trim(),
    );

    res.json({
      envConfigured: Boolean(envPasscode),
      needsSetup: !envPasscode && !storedAuth,
      authenticated,
      emailConfigured,
    });
  });

  // First-run admin passcode setup (locked once claimed or if ADMIN_PASSCODE is set)
  app.post('/api/admin/bootstrap', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(authRateBuckets, clientIp, 10, 10 * 60 * 1000)) {
      res.status(429).json({error: 'Too many attempts. Please wait a few minutes.'});
      return;
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';
    const existing = readJsonFile<StoredAuthRecord | null>(AUTH_FILE, null);
    if (envPasscode || existing) {
      res.status(403).json({error: 'Admin passcode is already configured.'});
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const passcode = typeof body?.passcode === 'string' ? body.passcode : '';
    if (passcode.length < 6 || passcode.length > 128) {
      res.status(400).json({error: 'Passcode must be between 6 and 128 characters.'});
      return;
    }

    const {salt, hash} = hashPasscode(passcode);
    writeJsonFile(AUTH_FILE, {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    });

    const token = createSessionToken();
    res.json({token});
  });

  // Admin sign-in
  app.post('/api/admin/login', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(authRateBuckets, clientIp, 10, 10 * 60 * 1000)) {
      res.status(429).json({error: 'Too many sign-in attempts. Please wait a few minutes.'});
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const passcode = typeof body?.passcode === 'string' ? body.passcode : '';
    if (!passcode) {
      res.status(400).json({error: 'Passcode is required.'});
      return;
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';
    if (envPasscode) {
      if (!verifyEnvPasscode(passcode, envPasscode)) {
        res.status(401).json({error: 'Incorrect admin passcode.'});
        return;
      }
      res.json({token: createSessionToken()});
      return;
    }

    const storedAuth = readJsonFile<StoredAuthRecord | null>(AUTH_FILE, null);
    if (!storedAuth) {
      res.status(409).json({error: 'Admin passcode has not been set up yet.'});
      return;
    }

    if (!verifyStoredPasscode(passcode, storedAuth)) {
      res.status(401).json({error: 'Incorrect admin passcode.'});
      return;
    }

    res.json({token: createSessionToken()});
  });

  // Change local passcode (only when ADMIN_PASSCODE env var is not set)
  app.post('/api/admin/change-passcode', requireAdmin, (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';
    if (envPasscode) {
      res.status(403).json({
        error: 'Passcode is managed by the ADMIN_PASSCODE environment secret.',
      });
      return;
    }

    const storedAuth = readJsonFile<StoredAuthRecord | null>(AUTH_FILE, null);
    if (!storedAuth) {
      res.status(409).json({error: 'No stored passcode found.'});
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const currentPasscode = typeof body?.currentPasscode === 'string' ? body.currentPasscode : '';
    const newPasscode = typeof body?.newPasscode === 'string' ? body.newPasscode : '';

    if (!verifyStoredPasscode(currentPasscode, storedAuth)) {
      res.status(401).json({error: 'Current passcode is incorrect.'});
      return;
    }
    if (newPasscode.length < 6 || newPasscode.length > 128) {
      res.status(400).json({error: 'New passcode must be 6–128 characters.'});
      return;
    }

    const {salt, hash} = hashPasscode(newPasscode);
    writeJsonFile(AUTH_FILE, {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    });
    res.json({ok: true});
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = verifyBearerToken(req.headers.authorization);
    if (token) {
      adminSessions.delete(token);
    }
    res.json({ok: true});
  });

  // Save site videos & copy (Admin only)
  app.put('/api/admin/site-data', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const current = readJsonFile<StoredSiteOverrides>(SITE_FILE, {});
    const updated: StoredSiteOverrides = {...current};

    if (Array.isArray(body?.videoSlots)) {
      const sanitizedSlots = body.videoSlots.slice(0, 24).map((raw, idx) => {
        const item = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
        const category =
          typeof item.category === 'string' && VALID_CATEGORIES.has(item.category)
            ? item.category
            : "Qur'anic Excerpts";
        return {
          id:
            typeof item.id === 'string' && item.id.trim()
              ? item.id.trim().slice(0, 64)
              : `slot-${idx + 1}`,
          slotLabel:
            typeof item.slotLabel === 'string' && item.slotLabel.trim()
              ? item.slotLabel.trim().slice(0, 80)
              : `Slot ${String(idx + 1).padStart(2, '0')} · ${category}`,
          category,
          title: typeof item.title === 'string' ? item.title.trim().slice(0, 140) : '',
          youtubeUrl: sanitizeHttpUrl(item.youtubeUrl),
          customThumbnail: sanitizeHttpUrl(item.customThumbnail),
          description:
            typeof item.description === 'string' ? item.description.trim().slice(0, 320) : '',
        };
      });
      updated.videoSlots = sanitizedSlots;
    }

    if (typeof body?.heroIntro === 'string') {
      updated.heroIntro = body.heroIntro.trim().slice(0, 600);
    }
    if (typeof body?.missionStatement === 'string') {
      updated.missionStatement = body.missionStatement.trim().slice(0, 600);
    }
    if (Array.isArray(body?.aboutParagraphs)) {
      updated.aboutParagraphs = body.aboutParagraphs
        .filter((p): p is string => typeof p === 'string' && Boolean(p.trim()))
        .slice(0, 5)
        .map((p) => p.trim().slice(0, 800));
    }

    writeJsonFile(SITE_FILE, updated);
    res.json(updated);
  });

  // Reset overrides (Admin only)
  app.delete('/api/admin/site-data', requireAdmin, (_req, res) => {
    if (fs.existsSync(SITE_FILE)) {
      fs.unlinkSync(SITE_FILE);
    }
    res.json({ok: true});
  });

  // Read submitted contact inquiries (Admin only)
  app.get('/api/admin/inquiries', requireAdmin, (_req, res) => {
    const inquiries = readJsonFile<InquiryRecord[]>(INQUIRIES_FILE, []);
    res.json({inquiries});
  });

  // Mark inquiry read/unread (Admin only)
  app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const targetId = String(req.params.id || '');
    const body = req.body as Record<string, unknown> | undefined;
    const readFlag = Boolean(body?.read);
    const inquiries = readJsonFile<InquiryRecord[]>(INQUIRIES_FILE, []);
    const next = inquiries.map((item) =>
      item.id === targetId ? {...item, read: readFlag} : item,
    );
    writeJsonFile(INQUIRIES_FILE, next);
    res.json({inquiries: next});
  });

  app.delete('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const targetId = String(req.params.id || '');
    const inquiries = readJsonFile<InquiryRecord[]>(INQUIRIES_FILE, []);
    const next = inquiries.filter((item) => item.id !== targetId);
    writeJsonFile(INQUIRIES_FILE, next);
    res.json({inquiries: next});
  });

  // Contact form submission
  app.post('/api/contact', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(contactRateBuckets, clientIp, 5, 10 * 60 * 1000)) {
      res.status(429).json({
        delivered: false,
        error: 'Too many requests. Please wait a few minutes before sending another message.',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const fullName = typeof body?.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const subject = typeof body?.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body?.message === 'string' ? body.message.trim() : '';

    if (fullName.length < 2 || fullName.length > 100) {
      res.status(400).json({delivered: false, error: 'Please enter your full name (2–100 characters).'});
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({delivered: false, error: 'Please enter a valid email address.'});
      return;
    }
    if (subject.length < 2 || subject.length > 150) {
      res.status(400).json({delivered: false, error: 'Please enter a subject (2–150 characters).'});
      return;
    }
    if (message.length < 10 || message.length > 3000) {
      res.status(400).json({delivered: false, error: 'Please write a message between 10 and 3000 characters.'});
      return;
    }

    const resendKey = process.env.RESEND_API_KEY?.trim();
    const formspreeUrl = process.env.FORMSPREE_ENDPOINT?.trim();
    let emailDelivered = false;

    if (resendKey) {
      try {
        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'Portfolio Contact <onboarding@resend.dev>',
            to: [RECIPIENT_EMAIL],
            reply_to: email,
            subject: `[Website Inquiry] ${subject}`,
            text: `From: ${fullName} <${email}>\nSubject: ${subject}\n\n${message}`,
            html: `<p><strong>From:</strong> ${escapeHtml(fullName)} (${escapeHtml(email)})</p><p><strong>Subject:</strong> ${escapeHtml(subject)}</p><hr/><p>${escapeHtml(message).replace(/\n/g, '<br/>')}</p>`,
          }),
        });
        emailDelivered = response.ok;
      } catch {
        emailDelivered = false;
      }
    } else if (formspreeUrl) {
      try {
        const parsed = new URL(formspreeUrl);
        if (parsed.protocol === 'https:' && parsed.hostname === 'formspree.io') {
          const response = await fetch(parsed.toString(), {
            method: 'POST',
            headers: {'Content-Type': 'application/json', Accept: 'application/json'},
            body: JSON.stringify({name: fullName, email, subject, message}),
          });
          emailDelivered = response.ok;
        }
      } catch {
        emailDelivered = false;
      }
    }

    // Save inquiry securely to server-side Admin inbox
    const inquiries = readJsonFile<InquiryRecord[]>(INQUIRIES_FILE, []);
    inquiries.unshift({
      id: crypto.randomUUID(),
      fullName,
      email,
      subject,
      message,
      createdAt: new Date().toISOString(),
      emailDelivered,
      read: false,
    });
    writeJsonFile(INQUIRIES_FILE, inquiries.slice(0, 100));

    if (emailDelivered) {
      res.json({delivered: true, savedToAdmin: true, configured: true});
      return;
    }

    const configured = Boolean(resendKey || formspreeUrl);
    if (!configured) {
      res.status(200).json({
        delivered: false,
        savedToAdmin: true,
        configured: false,
        error:
          'Saved to the Admin Portal inbox, though direct outbound email delivery is not configured yet. You can also send directly via your email app below.',
      });
      return;
    }

    res.status(502).json({
      delivered: false,
      savedToAdmin: true,
      configured: true,
      error: 'Saved to Admin Portal inbox, but outbound email service returned an error. You may also send via your email app below.',
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
