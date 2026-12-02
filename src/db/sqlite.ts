import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { createRequire } from 'module';
import {
  hashWithRandomSalt,
  verifyScryptSecret,
  maskSecretValue as maskSecretHelper,
  encryptVaultSecret,
  decryptVaultSecret,
  verifyGoogleTotp,
} from './security';
import {
  INITIAL_PRODUCTS,
  INITIAL_CATEGORIES,
  INITIAL_PROJECTS,
  INITIAL_PARTNERS,
  INITIAL_REVIEWS,
  INITIAL_ARTICLES,
  INITIAL_LEADS,
  INITIAL_ORDERS,
  INITIAL_ABOUT_DATA,
  INITIAL_MEDIA,
} from '../data/initialData';
import {
  Product,
  Category,
  Project,
  Partner,
  GoogleReview,
  Article,
  WhatsAppLead,
  Order,
  MediaItem,
  AboutData,
  HomepageConfig,
} from '../types';

const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'shantis_solar.sqlite');

function getSafeRequire(): NodeRequire {
  if (typeof require === 'function') {
    return require;
  }
  return createRequire(path.join(process.cwd(), 'package.json'));
}

function normalizeSqlParams(args: any[]): any[] {
  return args.map((v) => {
    if (v === undefined) return null;
    if (typeof v === 'boolean') return v ? 1 : 0;
    return v;
  });
}

function removeDatabaseFiles(dbPath: string): void {
  for (const suffix of ['', '-wal', '-shm', '-journal']) {
    try {
      if (fs.existsSync(dbPath + suffix)) {
        fs.unlinkSync(dbPath + suffix);
      }
    } catch {
      // ignore unlink error
    }
  }
}

function createCompatibleDatabase(dbPath: string): any {
  const safeRequire = getSafeRequire();

  // Prefer Node 22+ built-in node:sqlite when available (avoids GLIBC / native prebuild mismatches on cPanel)
  let NodeSqlite: any = null;
  try {
    NodeSqlite = safeRequire('node:sqlite');
  } catch {
    NodeSqlite = null;
  }

  let BetterSqlite3: any = null;
  if (!NodeSqlite?.DatabaseSync) {
    try {
      BetterSqlite3 = safeRequire('better-sqlite3');
    } catch (err: any) {
      console.warn('[SQLite] better-sqlite3 unavailable:', err?.code || err?.message);
    }
  }

  if (BetterSqlite3) {
    let instance: any;
    try {
      instance = new BetterSqlite3(dbPath);
      const checks = instance.pragma('quick_check') as Array<{ quick_check?: string }>;
      const isHealthy =
        Array.isArray(checks) &&
        checks.length === 1 &&
        checks[0]?.quick_check === 'ok';
      if (!isHealthy) {
        throw new Error(`SQLite quick_check failed: ${JSON.stringify(checks).slice(0, 200)}`);
      }
      instance.prepare("SELECT name FROM sqlite_master WHERE type='table' LIMIT 1").get();

      try {
        instance.pragma('journal_mode = DELETE');
        instance.pragma('foreign_keys = ON');
        instance.pragma('synchronous = NORMAL');
        instance.pragma('busy_timeout = 5000');
      } catch {
        // Ignore pragma errors on restricted filesystems
      }
      return instance;
    } catch (openErr: any) {
      try {
        instance?.close?.();
      } catch {
        // ignore close error
      }
      const msg = String(openErr?.message || '');
      const isNativeError =
        openErr?.code === 'ERR_DLOPEN_FAILED' ||
        msg.includes('GLIBC_') ||
        msg.includes('better_sqlite3.node');
      if (!isNativeError) {
        console.warn('[SQLite] Corrupted database detected, recreating clean SQLite file:', msg);
        removeDatabaseFiles(dbPath);
        try {
          instance = new BetterSqlite3(dbPath);
          instance.pragma('journal_mode = DELETE');
          instance.pragma('foreign_keys = ON');
          instance.pragma('synchronous = NORMAL');
          instance.pragma('busy_timeout = 5000');
          return instance;
        } catch (retryErr: any) {
          console.warn('[SQLite] better-sqlite3 retry failed, falling back to node:sqlite:', retryErr?.message);
        }
      } else {
        console.warn('[SQLite] better-sqlite3 native binary incompatible, using built-in node:sqlite:', msg);
      }
    }
  }

  // Built-in node:sqlite (zero native prebuild / GLIBC dependency)
  const { DatabaseSync } = NodeSqlite || safeRequire('node:sqlite');

  let rawDb: any;
  try {
    rawDb = new DatabaseSync(dbPath);
    const chk = rawDb.prepare('PRAGMA quick_check').get() as any;
    if (chk && chk.quick_check !== 'ok') {
      throw new Error('SQLite quick_check failed');
    }
    // Verify schema is readable
    rawDb.exec("SELECT name FROM sqlite_master WHERE type='table' LIMIT 1");
  } catch (openErr: any) {
    console.warn('[SQLite] Recreating clean SQLite database after check:', openErr?.message);
    try {
      rawDb?.close?.();
    } catch {
      // ignore close error
    }
    removeDatabaseFiles(dbPath);
    rawDb = new DatabaseSync(dbPath);
  }

  try {
    rawDb.exec('PRAGMA journal_mode = DELETE');
    rawDb.exec('PRAGMA foreign_keys = ON');
    rawDb.exec('PRAGMA synchronous = NORMAL');
  } catch {
    // Ignore pragma errors on restricted filesystems
  }

    const compatDb: any = {
      exec(sql: string) {
        return rawDb.exec(sql);
      },
      pragma(str: string) {
        try {
          return rawDb.exec(`PRAGMA ${str}`);
        } catch {
          return null;
        }
      },
      prepare(sql: string) {
        const stmt = rawDb.prepare(sql);
        return {
          run(...args: any[]) {
            return stmt.run(...normalizeSqlParams(args));
          },
          get(...args: any[]) {
            const row = stmt.get(...normalizeSqlParams(args));
            return row ? { ...row } : undefined;
          },
          all(...args: any[]) {
            const rows = stmt.all(...normalizeSqlParams(args));
            return Array.isArray(rows) ? rows.map((r: any) => ({ ...r })) : [];
          },
        };
      },
      transaction(fn: (...args: any[]) => any) {
        return (...args: any[]) => {
          rawDb.exec('BEGIN');
          try {
            const result = fn(...args);
            rawDb.exec('COMMIT');
            return result;
          } catch (txErr) {
            try {
              rawDb.exec('ROLLBACK');
            } catch {
              // ignore rollback error
            }
            throw txErr;
          }
        };
      },
    };

    return compatDb;
}

let _lazyDbInstance: any = null;
function getLazyDb(): any {
  if (!_lazyDbInstance) {
    _lazyDbInstance = createCompatibleDatabase(DB_PATH);
  }
  return _lazyDbInstance;
}

export const db: any = new Proxy(
  {},
  {
    get(_target, prop) {
      const inst = getLazyDb();
      const val = inst[prop];
      return typeof val === 'function' ? val.bind(inst) : val;
    },
  }
);

export interface EPCService {
  id: number;
  title: string;
  slug: string;
  category: string;
  short_description: string;
  description: string;
  icon_name: string;
  image_url: string;
  features: string[];
  counties_served: string[];
}

export const INITIAL_SERVICES: EPCService[] = [
  {
    id: 1,
    title: 'Residential & Home Solar Backup Systems',
    slug: 'residential-solar-backup-installation-kenya',
    category: 'Residential EPC',
    short_description: 'Custom 3kW to 15kW hybrid solar PV & LiFePO4 battery backup systems for Kenyan homes with 0ms blackout switchover.',
    description: 'EPRA Contractor Category CV & Vendor Category V1 licensed design and installation of residential hybrid solar systems using Horay N-Type & JA Solar panels, Must, Growatt & Deye hybrid inverters, and Lithium Valley LiFePO4 wall-mounted batteries. Cut KPLC bills by up to 85% across Nairobi, Ruiru, Embakasi, Meru, Mombasa, Kisumu, Nakuru, Isiolo, and Machakos.',
    icon_name: 'Sun',
    image_url: '/assets/projects/tatu-city.jpg',
    features: [
      'Free site survey & load audit',
      'EPRA Category CV & V1 licensed installation & warranty',
      'Zero transfer time (UPS-grade) backup',
      'Smart Wi-Fi mobile monitoring',
    ],
    counties_served: ['Nairobi', 'Kiambu', 'Meru', 'Mombasa', 'Kisumu', 'Nakuru', 'Isiolo', 'Machakos'],
  },
  {
    id: 2,
    title: 'Commercial, School & Industrial Three-Phase Solar EPC',
    slug: 'commercial-industrial-solar-epc-kenya',
    category: 'Commercial & Institutional',
    short_description: 'High-voltage 12kW to 500kW three-phase solar PV and BESS storage plants for schools, churches, hospitals, and factories.',
    description: 'Turnkey Engineering, Procurement, and Construction (EPC) for commercial facilities, secondary schools, churches, and warehouses. Engineered for peak tariff load shifting, generator fuel reduction, and three-phase machinery stability.',
    icon_name: 'Building2',
    image_url: '/assets/projects/warehouse.jpg',
    features: [
      'Three-phase Deye & Must HV hybrid systems',
      'Rack-mounted high-voltage LiFePO4 BESS',
      'ROI & KPLC tariff harmonic analysis',
      'Full NCA & EPRA compliance documentation',
    ],
    counties_served: ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Meru', 'Machakos', 'Uasin Gishu', 'Kiambu'],
  },
  {
    id: 3,
    title: 'Solar Borehole & Agricultural Water Pumping Solutions',
    slug: 'solar-borehole-water-pump-installation-kenya',
    category: 'Water & Irrigation',
    short_description: 'Doyin DC and AC/DC Hybrid stainless-steel submersible borehole pumps (0.75HP to 10HP) with MPPT solar controllers.',
    description: 'Complete borehole solarization and surface booster pump installations for farms, ranches, estates, and community water projects in Machakos, Isiolo, Meru, Nakuru, and Kajiado. Zero diesel or monthly electricity pumping costs.',
    icon_name: 'Droplets',
    image_url: '/assets/projects/kabete-water.jpg',
    features: [
      'Doyin 304 stainless steel submersible pumps',
      'Dual AC/DC hybrid MPPT solar pump inverters',
      'Dry-run & tank float switch automation',
      'High-head deep well pumping up to 250m',
    ],
    counties_served: ['Machakos', 'Isiolo', 'Meru', 'Nakuru', 'Kajiado', 'Laikipia', 'Kirinyaga', 'Nairobi'],
  },
  {
    id: 4,
    title: 'Solar Water Heating Systems (150L – 300L Pressurized)',
    slug: 'solar-water-heater-installation-kenya',
    category: 'Thermal Energy',
    short_description: 'High-pressure evacuated vacuum tube and flat-plate solar water heaters for residential homes, hotels, and hospitals.',
    description: 'Eliminate electric geyser consumption with borosilicate vacuum tube and pressurized thermosyphon solar water heaters. Engineered with 72-hour high-density polyurethane heat retention and corrosion-resistant stainless steel tanks.',
    icon_name: 'Flame',
    image_url: '/wp-content/uploads/2026/08/WhatsApp-Image-2026-08-06-at-19.48.50.jpeg',
    features: [
      '150L, 200L, 250L & 300L pressurized tanks',
      'High-absorption borosilicate vacuum tubes',
      'Smart digital temperature & backup controller',
      'EPRA solar water heating regulations compliant',
    ],
    counties_served: ['Nairobi', 'Kiambu', 'Nakuru', 'Meru', 'Nyeri', 'Kisumu', 'Mombasa', 'Machakos'],
  },
];

const DEFAULT_HOMEPAGE_CONFIG: HomepageConfig = {
  template_id: 'classic_epc',
  hero_kicker: 'EPRA Contractor Category CV & Vendor V1 · Nairobi & Nationwide Kenya',
  hero_headline: 'SHANTIS DESIGNS',
  hero_highlight: 'SOLAR SOLUTIONS',
  hero_subheadline:
    'Genuine Tier-1 Horay N-Type & JA Solar Panels, Must, Growatt & Deye Hybrid Inverters, Lithium Valley LiFePO4 Batteries, EcoFlow Power Backups, and Doyin Submersible Water Pumps.',
  hero_image_url: '/wp-content/uploads/2026/08/WhatsApp-Image-2026-08-06-at-19.48.50.jpeg',
  primary_cta_label: 'Shop Solar Equipment',
  secondary_cta_label: 'Size Your Solar System',
  epc_banner_title: 'Need Turnkey Solar Installation in Kenya?',
  epc_banner_subtitle:
    'Nationwide Delivery & EPRA Category CV & V1 Certified Solar Installation Across Nairobi, Ruiru, Meru, Mombasa, Kisumu, Nakuru, Isiolo & Machakos · Call 0115 521 631',
  show_trust_bar: true,
  show_deals_section: true,
  show_partners_marquee: true,
  show_epc_services: true,
  show_google_reviews: true,
  services: [],
  updated_at: new Date().toISOString(),
};

export function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

export function maskSecretValue(secret: string): string {
  return maskSecretHelper(secret);
}

function generateSeoKeywordsForProduct(p: Product): string[] {
  const cat = (p.category_name || '').toLowerCase();
  const base = [
    `${p.name} price in Kenya`,
    `Buy ${p.name} Nairobi`,
    `${p.category_name || 'Solar Hardware'} Kenya`,
    'Shantis Designs Solar Solutions',
  ];
  if (cat.includes('panel') || cat.includes('horay') || cat.includes('ja solar')) {
    base.push(
      'solar panels price in Kenya',
      'Tier 1 monocrystalline solar panels Nairobi',
      'N-Type bifacial solar panels Meru Mombasa Kisumu Nakuru'
    );
  } else if (cat.includes('battery') || cat.includes('lithium') || cat.includes('backup') || cat.includes('ecoflow')) {
    base.push(
      'lithium solar batteries Kenya',
      'LiFePO4 battery backup Nairobi',
      'home power backup systems Kenya',
      'solar battery price in Kenya'
    );
  } else if (cat.includes('inverter') || cat.includes('must') || cat.includes('deye')) {
    base.push(
      'hybrid solar inverter price Kenya',
      'Must inverter Kenya',
      'Deye hybrid inverter Nairobi',
      'MPPT solar inverter installation Kenya'
    );
  } else if (cat.includes('pump')) {
    base.push(
      'solar borehole water pump price Kenya',
      'Doyin submersible pump Machakos Isiolo Meru',
      'solar irrigation water pumps Kenya'
    );
  }
  return base;
}

export function initializeDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      name TEXT NOT NULL,
      totp_code TEXT NOT NULL DEFAULT '254880',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      email TEXT NOT NULL,
      role TEXT NOT NULL,
      name TEXT NOT NULL,
      two_factor_verified INTEGER NOT NULL DEFAULT 0,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS media_assets (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL,
      name TEXT NOT NULL,
      source_url TEXT UNIQUE NOT NULL,
      mime_type TEXT NOT NULL,
      size_label TEXT NOT NULL,
      dimensions TEXT NOT NULL,
      binary_data BLOB,
      sha256_hash TEXT,
      entity_type TEXT NOT NULL DEFAULT 'general',
      entity_id TEXT,
      uploaded_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      permalink TEXT NOT NULL,
      parent INTEGER,
      description TEXT,
      image_url TEXT NOT NULL,
      count INTEGER NOT NULL DEFAULT 0,
      seo_keywords_json TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      permalink TEXT NOT NULL,
      url TEXT NOT NULL,
      sku TEXT NOT NULL,
      description TEXT NOT NULL,
      short_description TEXT NOT NULL,
      price REAL NOT NULL,
      regular_price REAL,
      sale_price REAL,
      stock INTEGER NOT NULL DEFAULT 0,
      manage_stock INTEGER NOT NULL DEFAULT 1,
      stock_status TEXT NOT NULL DEFAULT 'instock',
      category_id INTEGER NOT NULL,
      category_name TEXT NOT NULL,
      image_url TEXT NOT NULL,
      featured INTEGER NOT NULL DEFAULT 0,
      warranty TEXT,
      rating REAL,
      reviews_count INTEGER,
      tags_json TEXT NOT NULL DEFAULT '[]',
      specs_json TEXT NOT NULL DEFAULT '{}',
      seo_keywords_json TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      client TEXT NOT NULL,
      location TEXT NOT NULL,
      category TEXT NOT NULL,
      category_name TEXT,
      system_size TEXT NOT NULL,
      panels_count TEXT NOT NULL,
      inverter_specs TEXT NOT NULL,
      battery_specs TEXT NOT NULL,
      image_url TEXT NOT NULL,
      gallery_json TEXT NOT NULL DEFAULT '[]',
      video_url TEXT DEFAULT '',
      videos_json TEXT DEFAULT '[]',
      seo_keywords_json TEXT DEFAULT '[]',
      completion_date TEXT NOT NULL,
      kplc_savings TEXT NOT NULL,
      description TEXT NOT NULL,
      featured INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL,
      short_description TEXT NOT NULL,
      description TEXT NOT NULL,
      icon_name TEXT NOT NULL,
      image_url TEXT NOT NULL,
      features_json TEXT NOT NULL DEFAULT '[]',
      counties_json TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS partners (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      logo_url TEXT NOT NULL,
      category TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY,
      author_name TEXT NOT NULL,
      author_photo TEXT NOT NULL,
      rating INTEGER NOT NULL,
      time_ago TEXT NOT NULL,
      text TEXT NOT NULL,
      location TEXT NOT NULL,
      verified INTEGER NOT NULL DEFAULT 1,
      reviewer_badge TEXT DEFAULT '1 review',
      likes_count INTEGER DEFAULT 1,
      owner_reply TEXT DEFAULT '',
      owner_reply_time TEXT DEFAULT 'a week ago',
      keywords_json TEXT DEFAULT '[]',
      google_review_url TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL,
      content TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      meta_description TEXT NOT NULL,
      author TEXT NOT NULL,
      published_at TEXT NOT NULL,
      image_url TEXT NOT NULL,
      tags_json TEXT NOT NULL DEFAULT '[]',
      read_time TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY,
      order_number TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_location TEXT NOT NULL,
      items_json TEXT NOT NULL,
      total REAL NOT NULL,
      payment_method TEXT NOT NULL,
      status TEXT NOT NULL,
      mpesa_receipt TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS whatsapp_leads (
      id INTEGER PRIMARY KEY,
      product_id INTEGER,
      product_name TEXT NOT NULL,
      phone_number TEXT NOT NULL,
      total_value REAL NOT NULL,
      timestamp TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      notes TEXT,
      source TEXT NOT NULL DEFAULT 'whatsapp_button'
    );

    CREATE TABLE IF NOT EXISTS webhooks_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      provider TEXT NOT NULL,
      event_type TEXT NOT NULL,
      signature TEXT,
      payload_json TEXT NOT NULL,
      verified INTEGER NOT NULL DEFAULT 0,
      processed_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cookie_consents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      consent_id TEXT NOT NULL,
      analytics INTEGER NOT NULL DEFAULT 1,
      marketing INTEGER NOT NULL DEFAULT 1,
      ip_hash TEXT,
      user_agent TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor TEXT NOT NULL,
      action TEXT NOT NULL,
      details TEXT NOT NULL,
      ip_address TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS mpesa_api_credentials (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      shortcode TEXT NOT NULL DEFAULT '4108955',
      environment TEXT NOT NULL DEFAULT 'production',
      callback_url TEXT NOT NULL DEFAULT 'https://shantisdesigns.co.ke/api/payments/mpesa/callback',
      consumer_key_masked TEXT NOT NULL DEFAULT '',
      consumer_key_hash TEXT NOT NULL DEFAULT '',
      consumer_secret_masked TEXT NOT NULL DEFAULT '',
      consumer_secret_hash TEXT NOT NULL DEFAULT '',
      passkey_masked TEXT NOT NULL DEFAULT '',
      passkey_hash TEXT NOT NULL DEFAULT '',
      initiator_password_hash TEXT NOT NULL DEFAULT '',
      salt TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS mpesa_transactions (
      checkout_request_id TEXT PRIMARY KEY,
      merchant_request_id TEXT NOT NULL DEFAULT '',
      order_number TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      amount REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pending',
      result_code TEXT NOT NULL DEFAULT '',
      result_desc TEXT NOT NULL DEFAULT '',
      mpesa_receipt TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_analytics_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      path TEXT NOT NULL DEFAULT '/',
      label TEXT NOT NULL DEFAULT '',
      search_query TEXT NOT NULL DEFAULT '',
      product_id INTEGER,
      product_name TEXT NOT NULL DEFAULT '',
      referrer TEXT NOT NULL DEFAULT '',
      session_id TEXT NOT NULL DEFAULT '',
      device_type TEXT NOT NULL DEFAULT 'desktop',
      ip_hash TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sqlite_analytics_type ON site_analytics_events(event_type);
    CREATE INDEX IF NOT EXISTS idx_sqlite_analytics_created ON site_analytics_events(created_at);
  `);

  // Ensure new security & payment columns exist on upgraded SQLite DBs
  const alterStatements = [
    "ALTER TABLE users ADD COLUMN google_totp_secret TEXT DEFAULT ''",
    "ALTER TABLE users ADD COLUMN google_totp_enabled INTEGER DEFAULT 0",
    "ALTER TABLE orders ADD COLUMN checkout_request_id TEXT DEFAULT ''",
    "ALTER TABLE mpesa_api_credentials ADD COLUMN consumer_key_enc TEXT DEFAULT ''",
    "ALTER TABLE mpesa_api_credentials ADD COLUMN consumer_secret_enc TEXT DEFAULT ''",
    "ALTER TABLE mpesa_api_credentials ADD COLUMN passkey_enc TEXT DEFAULT ''",
    "ALTER TABLE mpesa_api_credentials ADD COLUMN initiator_password_enc TEXT DEFAULT ''",
    "ALTER TABLE projects ADD COLUMN video_url TEXT DEFAULT ''",
    "ALTER TABLE projects ADD COLUMN videos_json TEXT DEFAULT '[]'",
    "ALTER TABLE projects ADD COLUMN seo_keywords_json TEXT DEFAULT '[]'",
  ];
  for (const sql of alterStatements) {
    try {
      db.prepare(sql).run();
    } catch {
      // Column already exists
    }
  }

  // Seed Users if empty (All passwords and TOTP secrets stored hashed with scryptSync)
  const userCount = (db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number }).count;
  if (userCount === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (email, password_hash, salt, role, name, totp_code, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const adminSalt = crypto.randomBytes(16).toString('hex');
    const engSalt = crypto.randomBytes(16).toString('hex');
    const now = new Date().toISOString();

    insertUser.run(
      'admin@shantisdesigns.co.ke',
      hashWithRandomSalt('Shantis#Solar2026!'),
      adminSalt,
      'super_admin',
      'Shantis Designs Admin',
      hashWithRandomSalt('254880'),
      now
    );
    insertUser.run(
      'engineer@shantisdesigns.co.ke',
      hashWithRandomSalt('EPRA#Tech2026!'),
      engSalt,
      'Inventory Manager',
      'Shantis Solar Engineer',
      hashWithRandomSalt('254880'),
      now
    );
  } else {
    // Migrate only unhashed legacy rows (keep existing 128-char hex OR salt:hash formats intact)
    const existingUsers = db.prepare('SELECT * FROM users').all() as any[];
    const updateUserHash = db.prepare(`
      UPDATE users SET password_hash = ?, totp_code = ?, salt = ? WHERE id = ?
    `);
    for (const u of existingUsers) {
      const hasValidPw = u.password_hash && (u.password_hash.length === 128 || u.password_hash.includes(':'));
      const hasValidTotp = u.totp_code && (u.totp_code.length === 128 || u.totp_code.includes(':'));
      if (hasValidPw && hasValidTotp && u.salt && u.salt.length >= 16) continue;
      const salt = u.salt && u.salt.length >= 16 ? u.salt : crypto.randomBytes(16).toString('hex');
      const pwHash = hasValidPw
        ? u.password_hash
        : hashWithRandomSalt(String(u.password_hash || 'Shantis#Solar2026!'));
      const totpHash = hasValidTotp
        ? u.totp_code
        : hashWithRandomSalt(String(u.totp_code || '254880'));
      updateUserHash.run(pwHash, totpHash, salt, u.id);
    }
  }

  // Ensure default row exists in mpesa_api_credentials (hashed)
  const mpesaRow = db.prepare('SELECT COUNT(*) as count FROM mpesa_api_credentials WHERE id = 1').get() as { count: number };
  if (mpesaRow.count === 0) {
    const mpesaSalt = crypto.randomBytes(16).toString('hex');
    const envKey = process.env.MPESA_CONSUMER_KEY || '';
    const envSecret = process.env.MPESA_CONSUMER_SECRET || '';
    const envPasskey = process.env.MPESA_PASSKEY || '';
    db.prepare(`
      INSERT INTO mpesa_api_credentials (
        id, shortcode, environment, callback_url,
        consumer_key_masked, consumer_key_hash,
        consumer_secret_masked, consumer_secret_hash,
        passkey_masked, passkey_hash,
        initiator_password_hash, salt, updated_at
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      process.env.MPESA_SHORTCODE || '4108955',
      'production',
      'https://shantisdesigns.co.ke/api/payments/mpesa/callback',
      envKey ? maskSecretValue(envKey) : '',
      envKey ? hashPassword(envKey, mpesaSalt) : '',
      envSecret ? maskSecretValue(envSecret) : '',
      envSecret ? hashPassword(envSecret, mpesaSalt) : '',
      envPasskey ? maskSecretValue(envPasskey) : '',
      envPasskey ? hashPassword(envPasskey, mpesaSalt) : '',
      '',
      mpesaSalt,
      new Date().toISOString()
    );
  }

  // Helper to register any image URL in media_assets
  const upsertMedia = db.prepare(`
    INSERT OR IGNORE INTO media_assets (
      id, slug, name, source_url, mime_type, size_label, dimensions, entity_type, entity_id, uploaded_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const registerImageAsset = (
    url: string,
    name: string,
    entityType: string,
    entityId: string | number,
    customId?: string
  ) => {
    if (!url || typeof url !== 'string') return;
    const hash = crypto.createHash('md5').update(url).digest('hex').slice(0, 12);
    const id = customId || `media-${entityType}-${hash}`;
    const ext = url.split('.').pop()?.toLowerCase().split('?')[0] || 'jpg';
    const mime =
      ext === 'png'
        ? 'image/png'
        : ext === 'webp'
        ? 'image/webp'
        : ext === 'avif'
        ? 'image/avif'
        : 'image/jpeg';
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 80);

    upsertMedia.run(
      id,
      slug || hash,
      name,
      url,
      mime,
      '280 KB',
      '800 × 800 px',
      entityType,
      String(entityId),
      new Date().toISOString().split('T')[0]
    );
  };

  // Seed Categories & Ensure County-Optimized SEO Descriptions
  const catCount = (db.prepare('SELECT COUNT(*) as count FROM categories').get() as { count: number }).count;
  if (catCount === 0) {
    const insertCat = db.prepare(`
      INSERT INTO categories (id, name, slug, permalink, parent, description, image_url, count, seo_keywords_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const tx = db.transaction((cats: Category[]) => {
      for (const c of cats) {
        const keywords = [
          `${c.name} price in Kenya`,
          `Buy ${c.name} Nairobi Mombasa Kisumu`,
          `Best ${c.name} Meru Nakuru Isiolo Machakos`,
          `Shantis Designs Solar Solutions ${c.name}`,
        ];
        const catImg = c.image_url || c.imageUrl || '';
        insertCat.run(
          c.id,
          c.name,
          c.slug,
          c.permalink || `https://shantisdesigns.co.ke/product-category/${c.slug}/`,
          c.parent ?? 0,
          c.description || `Genuine ${c.name} supplied and installed across Nairobi, Mombasa, Kisumu, Meru, Nakuru, Isiolo & Machakos, Kenya by Shantis Designs Solar Solutions.`,
          catImg,
          c.count ?? 0,
          JSON.stringify(keywords)
        );
        registerImageAsset(catImg, `Category: ${c.name}`, 'category', c.id);
      }
    });
    tx(INITIAL_CATEGORIES);
  } else {
    const updateCatSeo = db.prepare(`
      UPDATE categories
      SET description = ?, permalink = ?, seo_keywords_json = ?
      WHERE id = ?
    `);
    const tx = db.transaction((cats: Category[]) => {
      for (const c of cats) {
        const keywords = [
          `${c.name} price in Kenya`,
          `Buy ${c.name} Nairobi Mombasa Kisumu`,
          `Best ${c.name} Meru Nakuru Isiolo Machakos`,
          `Shantis Designs Solar Solutions ${c.name}`,
        ];
        updateCatSeo.run(
          c.description,
          c.permalink || `https://shantisdesigns.co.ke/product-category/${c.slug}/`,
          JSON.stringify(keywords),
          c.id
        );
      }
    });
    tx(INITIAL_CATEGORIES);
  }

  // Seed Products
  const prodCount = (db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number }).count;
  if (prodCount === 0) {
    const insertProd = db.prepare(`
      INSERT INTO products (
        id, name, title, slug, permalink, url, sku, description, short_description,
        price, regular_price, sale_price, stock, manage_stock, stock_status,
        category_id, category_name, image_url, featured, warranty, rating, reviews_count,
        tags_json, specs_json, seo_keywords_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const tx = db.transaction((prods: Product[]) => {
      for (const p of prods) {
        const seoKeywords = p.seo_keywords || generateSeoKeywordsForProduct(p);
        insertProd.run(
          p.id,
          p.name,
          p.title || p.name,
          p.slug,
          p.permalink || `https://shantisdesigns.co.ke/product/${p.slug}/`,
          p.url || `https://shantisdesigns.co.ke/product/${p.slug}/`,
          p.sku || `SH-${p.id}`,
          p.description,
          p.shortDescription || p.description,
          p.price,
          p.regular_price ?? p.price,
          p.sale_price ?? null,
          p.stock ?? 20,
          p.manage_stock === false ? 0 : 1,
          p.stock_status || 'instock',
          p.category_id,
          p.category_name,
          p.image_url,
          p.featured ? 1 : 0,
          p.warranty || '5 Years Manufacturer Warranty',
          p.rating ?? 4.9,
          p.reviews_count ?? 14,
          JSON.stringify(p.tags || [p.category_name]),
          JSON.stringify(p.specs || {}),
          JSON.stringify(seoKeywords)
        );
        registerImageAsset(p.image_url, p.name, 'product', p.id);
      }
    });
    tx(INITIAL_PRODUCTS);
  }

  // Seed Projects (and always insert new seed projects + sync gallery/video/SEO in SQLite)
  const insertOrIgnoreProj = db.prepare(`
    INSERT OR IGNORE INTO projects (
      id, title, slug, client, location, category, category_name,
      system_size, panels_count, inverter_specs, battery_specs,
      image_url, gallery_json, video_url, videos_json, seo_keywords_json,
      completion_date, kplc_savings, description, featured
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const updateGallery = db.prepare(`
    UPDATE projects
    SET gallery_json = CASE WHEN COALESCE(gallery_json, '[]') IN ('', '[]') OR (id = 16 AND (gallery_json LIKE '%ruiru-secondary-school.jpeg%' OR gallery_json LIKE '%WhatsApp-Image-2026-08-18%')) THEN ? ELSE gallery_json END,
        image_url = CASE WHEN COALESCE(image_url, '') = '' OR (id = 16 AND (image_url LIKE '%ruiru-secondary-school.jpeg%' OR image_url LIKE '%WhatsApp-Image-2026-08-18%')) THEN ? ELSE image_url END,
        slug = COALESCE(NULLIF(slug, ''), ?),
        video_url = COALESCE(NULLIF(video_url, ''), ?),
        videos_json = CASE WHEN COALESCE(videos_json, '[]') IN ('', '[]') THEN ? ELSE videos_json END,
        seo_keywords_json = CASE WHEN COALESCE(seo_keywords_json, '[]') IN ('', '[]') THEN ? ELSE seo_keywords_json END
    WHERE id = ?
  `);
  const projTx = db.transaction((projs: Project[]) => {
    for (const proj of projs) {
      const gallery = proj.gallery && proj.gallery.length > 0 ? proj.gallery : [proj.image_url];
      const videos = proj.videos && proj.videos.length > 0 ? proj.videos : proj.video_url ? [proj.video_url] : [];
      const seoKeywords = proj.seo_keywords || [];
      insertOrIgnoreProj.run(
        proj.id,
        proj.title,
        proj.slug,
        proj.client,
        proj.location,
        proj.category,
        proj.category_name || 'Solar Installation',
        proj.system_size,
        proj.panels_count || '',
        proj.inverter_specs || '',
        proj.battery_specs || '',
        proj.image_url,
        JSON.stringify(gallery),
        proj.video_url || '',
        JSON.stringify(videos),
        JSON.stringify(seoKeywords),
        proj.completion_date,
        proj.kplc_savings,
        proj.description,
        proj.featured ? 1 : 0
      );
      updateGallery.run(
        JSON.stringify(gallery),
        proj.image_url,
        proj.slug,
        proj.video_url || '',
        JSON.stringify(videos),
        JSON.stringify(seoKeywords),
        proj.id
      );
      registerImageAsset(proj.image_url, `${proj.title} - Cover`, 'project', proj.id);
      gallery.forEach((imgUrl, idx) => {
        registerImageAsset(imgUrl, `${proj.title} - Photo ${idx + 1}`, 'project_gallery', `${proj.id}-${idx + 1}`);
      });
    }
  });
  projTx(INITIAL_PROJECTS);

  // Seed EPC Services
  const srvCount = (db.prepare('SELECT COUNT(*) as count FROM services').get() as { count: number }).count;
  if (srvCount === 0) {
    const insertSrv = db.prepare(`
      INSERT INTO services (
        id, title, slug, category, short_description, description,
        icon_name, image_url, features_json, counties_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const tx = db.transaction((srvs: EPCService[]) => {
      for (const s of srvs) {
        insertSrv.run(
          s.id,
          s.title,
          s.slug,
          s.category,
          s.short_description,
          s.description,
          s.icon_name,
          s.image_url,
          JSON.stringify(s.features),
          JSON.stringify(s.counties_served)
        );
        registerImageAsset(s.image_url, `Service: ${s.title}`, 'service', s.id);
      }
    });
    tx(INITIAL_SERVICES);
  }

  // Seed Partners
  const partCount = (db.prepare('SELECT COUNT(*) as count FROM partners').get() as { count: number }).count;
  if (partCount === 0) {
    const insertPart = db.prepare(`
      INSERT INTO partners (id, name, logo_url, category, active, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const tx = db.transaction((parts: Partner[]) => {
      for (const p of parts) {
        insertPart.run(p.id, p.name, p.logo_url, p.category, p.active ? 1 : 0, p.sort_order);
        registerImageAsset(p.logo_url, `Partner: ${p.name}`, 'partner', p.id);
      }
    });
    tx(INITIAL_PARTNERS);
  }

  // Ensure new Google Business Profile columns exist on reviews table
  const reviewColumns = [
    "ALTER TABLE reviews ADD COLUMN reviewer_badge TEXT DEFAULT '1 review'",
    "ALTER TABLE reviews ADD COLUMN likes_count INTEGER DEFAULT 1",
    "ALTER TABLE reviews ADD COLUMN owner_reply TEXT DEFAULT ''",
    "ALTER TABLE reviews ADD COLUMN owner_reply_time TEXT DEFAULT 'a week ago'",
    "ALTER TABLE reviews ADD COLUMN keywords_json TEXT DEFAULT '[]'",
    "ALTER TABLE reviews ADD COLUMN google_review_url TEXT DEFAULT ''",
  ];
  for (const sql of reviewColumns) {
    try {
      db.prepare(sql).run();
    } catch {
      // Column already exists
    }
  }

  // Purge any synthetic/fake reviews so ONLY verified Google Business Profile reviews exist
  db.prepare(
    `DELETE FROM reviews WHERE author_name IN (
      'Peter Mwangi', 'Faith Wanjiru', 'Kelvin Mutua',
      'Eng. David Karanja', 'Dr. Grace Muli', 'Samuel Ochieng', 'Catherine Njoroge'
    )`
  ).run();

  // Seed or migrate Reviews to match live Google Business Profile (https://g.page/r/CVAYv1cTmiLaEAE/review)
  const revCount = (db.prepare('SELECT COUNT(*) as count FROM reviews').get() as { count: number }).count;
  const hasTonnyBrian = db
    .prepare("SELECT COUNT(*) as count FROM reviews WHERE author_name = 'Tonny Brian'")
    .get() as { count: number };

  if (revCount < 5 || hasTonnyBrian.count === 0) {
    db.prepare('DELETE FROM reviews').run();
    const insertRev = db.prepare(`
      INSERT INTO reviews (
        id, author_name, author_photo, rating, time_ago, text, location, verified,
        reviewer_badge, likes_count, owner_reply, owner_reply_time, keywords_json, google_review_url
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const tx = db.transaction((revs: GoogleReview[]) => {
      for (const r of revs) {
        insertRev.run(
          r.id,
          r.author_name,
          r.author_photo,
          r.rating,
          r.time_ago,
          r.text,
          r.location || 'Kenya',
          r.verified ? 1 : 0,
          r.reviewer_badge || '1 review',
          r.likes_count ?? 1,
          r.owner_reply || '',
          r.owner_reply_time || 'a week ago',
          JSON.stringify(r.keywords || []),
          'https://g.page/r/CVAYv1cTmiLaEAE/review'
        );
        if (r.author_photo) {
          registerImageAsset(r.author_photo, `Review: ${r.author_name}`, 'review', r.id);
        }
      }
    });
    tx(INITIAL_REVIEWS);
  } else {
    // Remove any fallback ui-avatars.com URLs and ensure official Google review link
    db.prepare("UPDATE reviews SET author_photo = '' WHERE author_photo LIKE '%ui-avatars.com%'").run();
    db.prepare("UPDATE reviews SET google_review_url = 'https://g.page/r/CVAYv1cTmiLaEAE/review'").run();
  }

  // Purge synthetic blog articles (10015, 10016) so only original shantisdesigns.co.ke articles remain
  db.prepare('DELETE FROM articles WHERE id IN (10015, 10016)').run();

  // Always ensure newly added seed articles (like Ruiru, Embakasi, EPRA Cat CV & V1 guides) exist and keep SEO fields fresh
  const insertArt = db.prepare(`
    INSERT OR IGNORE INTO articles (
      id, title, slug, category, content, excerpt, meta_description,
      author, published_at, image_url, tags_json, read_time
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const updateArtSeo = db.prepare(`
    UPDATE articles
    SET excerpt = ?, meta_description = ?, tags_json = ?,
        image_url = CASE WHEN id = 10010 AND (image_url LIKE '%ruiru-secondary-school.jpeg%' OR image_url LIKE '%WhatsApp-Image-2026-08-18%') THEN ? ELSE image_url END
    WHERE id = ?
  `);
  const artTx = db.transaction((arts: Article[]) => {
    for (const a of arts) {
      insertArt.run(
        a.id,
        a.title,
        a.slug,
        a.category,
        a.content,
        a.excerpt,
        a.meta_description,
        a.author,
        a.published_at,
        a.image_url,
        JSON.stringify(a.tags || []),
        a.read_time
      );
      updateArtSeo.run(a.excerpt, a.meta_description, JSON.stringify(a.tags || []), a.image_url, a.id);
      registerImageAsset(a.image_url, `Article: ${a.title}`, 'article', a.id);
    }
  });
  artTx(INITIAL_ARTICLES);

  // Seed Initial Media items explicitly and purge any external ui-avatars fallback media rows
  db.prepare("DELETE FROM media_assets WHERE source_url LIKE '%ui-avatars.com%'").run();
  for (const m of INITIAL_MEDIA) {
    registerImageAsset(m.url, m.name, 'media_library', m.id, m.id);
  }

  // Purge all demo orders & demo WhatsApp leads from the SQLite database
  db.prepare("DELETE FROM orders WHERE order_number IN ('SH-2026-1041', 'SH-2026-1042') OR customer_name IN ('James Mwangi', 'Beatrice Wanjiku')").run();
  db.prepare("DELETE FROM whatsapp_leads WHERE phone_number IN ('+254722334455', '+254711987654', '+254733112233')").run();
  db.prepare("DELETE FROM audit_logs WHERE actor LIKE '%Patrick Mwangi%'").run();

  // Upgrade existing EPRA licensing copy in services & site_settings to Contractor Category CV & Vendor V1
  db.prepare(
    "UPDATE services SET description = ?, features_json = ? WHERE id = 1 AND description LIKE '%Class T3%'"
  ).run(INITIAL_SERVICES[0].description, JSON.stringify(INITIAL_SERVICES[0].features));

  // Seed Site Settings (About Data & Homepage Config)
  const upsertSetting = db.prepare(`
    INSERT OR IGNORE INTO site_settings (key, value_json, updated_at)
    VALUES (?, ?, ?)
  `);
  const now = new Date().toISOString();
  upsertSetting.run('about_data', JSON.stringify(INITIAL_ABOUT_DATA), now);
  upsertSetting.run('homepage_config', JSON.stringify(DEFAULT_HOMEPAGE_CONFIG), now);

  // Migrate legacy About & Homepage strings in existing site_settings if still referencing Class T3 or old Contractor/Vendor
  try {
    const aboutRow = db.prepare("SELECT value_json FROM site_settings WHERE key = 'about_data'").get() as { value_json: string } | undefined;
    if (aboutRow?.value_json && (aboutRow.value_json.includes('Solar PV Contractor/Vendor') || aboutRow.value_json.includes('Class T3'))) {
      const parsed = JSON.parse(aboutRow.value_json);
      parsed.partner_intro_1 = INITIAL_ABOUT_DATA.partner_intro_1;
      parsed.subheading = INITIAL_ABOUT_DATA.subheading;
      parsed.certifications = INITIAL_ABOUT_DATA.certifications;
      db.prepare("UPDATE site_settings SET value_json = ?, updated_at = ? WHERE key = 'about_data'").run(JSON.stringify(parsed), now);
    }
    const hpRow = db.prepare("SELECT value_json FROM site_settings WHERE key = 'homepage_config'").get() as { value_json: string } | undefined;
    if (hpRow?.value_json && (hpRow.value_json.includes('EPRA Licensed Solar EPC Contractor') || hpRow.value_json.includes('Class T3'))) {
      const parsedHp = JSON.parse(hpRow.value_json);
      parsedHp.hero_kicker = DEFAULT_HOMEPAGE_CONFIG.hero_kicker;
      parsedHp.epc_banner_subtitle = DEFAULT_HOMEPAGE_CONFIG.epc_banner_subtitle;
      db.prepare("UPDATE site_settings SET value_json = ?, updated_at = ? WHERE key = 'homepage_config'").run(JSON.stringify(parsedHp), now);
    }
  } catch {
    // ignore setting migration errors
  }
}

// Repository helper functions
export const SqlRepository = {
  getProducts(): Product[] {
    const rows = db.prepare('SELECT * FROM products ORDER BY featured DESC, id DESC').all() as any[];
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      title: r.title,
      slug: r.slug,
      permalink: r.permalink,
      url: r.url,
      sku: r.sku,
      description: r.description,
      shortDescription: r.short_description,
      price: r.price,
      regular_price: r.regular_price,
      sale_price: r.sale_price,
      stock: r.stock,
      manage_stock: Boolean(r.manage_stock),
      stock_status: r.stock_status,
      category_id: r.category_id,
      category_name: r.category_name,
      image_url: r.image_url,
      featured: Boolean(r.featured),
      warranty: r.warranty,
      rating: r.rating,
      reviews_count: r.reviews_count,
      tags: JSON.parse(r.tags_json || '[]'),
      specs: JSON.parse(r.specs_json || '{}'),
      seo_keywords: JSON.parse(r.seo_keywords_json || '[]'),
    }));
  },

  getCategories(): Category[] {
    const rows = db.prepare('SELECT * FROM categories ORDER BY count DESC, id ASC').all() as any[];
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      permalink: r.permalink,
      parent: r.parent,
      description: r.description,
      image_url: r.image_url,
      count: r.count,
      seo_keywords: JSON.parse(r.seo_keywords_json || '[]'),
    }));
  },

  getProjects(): Project[] {
    const rows = db.prepare('SELECT * FROM projects ORDER BY id DESC').all() as any[];
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      slug: r.slug,
      client: r.client,
      location: r.location,
      category: r.category,
      category_name: r.category_name,
      system_size: r.system_size,
      panels_count: r.panels_count,
      inverter_specs: r.inverter_specs,
      battery_specs: r.battery_specs,
      image_url: r.image_url,
      gallery: JSON.parse(r.gallery_json || '[]'),
      video_url: r.video_url || '',
      videos: JSON.parse(r.videos_json || '[]'),
      seo_keywords: JSON.parse(r.seo_keywords_json || '[]'),
      completion_date: r.completion_date,
      kplc_savings: r.kplc_savings,
      description: r.description,
      featured: Boolean(r.featured),
    }));
  },

  getServices(): EPCService[] {
    const rows = db.prepare('SELECT * FROM services ORDER BY id ASC').all() as any[];
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      slug: r.slug,
      category: r.category,
      short_description: r.short_description,
      description: r.description,
      icon_name: r.icon_name,
      image_url: r.image_url,
      features: JSON.parse(r.features_json || '[]'),
      counties_served: JSON.parse(r.counties_json || '[]'),
    }));
  },

  getPartners(): Partner[] {
    const rows = db.prepare('SELECT * FROM partners ORDER BY sort_order ASC').all() as any[];
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      logo_url: r.logo_url,
      category: r.category,
      active: Boolean(r.active),
      sort_order: r.sort_order,
    }));
  },

  getReviews(): GoogleReview[] {
    const rows = db.prepare('SELECT * FROM reviews ORDER BY id ASC').all() as any[];
    return rows.map((r) => ({
      id: r.id,
      author_name: r.author_name,
      author_photo: r.author_photo,
      rating: r.rating,
      time_ago: r.time_ago,
      text: r.text,
      location: r.location,
      verified: Boolean(r.verified),
      reviewer_badge: r.reviewer_badge || '1 review',
      likes_count: r.likes_count ?? 1,
      owner_reply: r.owner_reply || undefined,
      owner_reply_time: r.owner_reply_time || 'a week ago',
      keywords: JSON.parse(r.keywords_json || '[]'),
      google_review_url: r.google_review_url || undefined,
    }));
  },

  getArticles(): Article[] {
    const rows = db.prepare('SELECT * FROM articles ORDER BY published_at DESC, id DESC').all() as any[];
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      slug: r.slug,
      category: r.category,
      content: r.content,
      excerpt: r.excerpt,
      meta_description: r.meta_description,
      author: r.author,
      published_at: r.published_at,
      image_url: r.image_url,
      tags: JSON.parse(r.tags_json || '[]'),
      read_time: r.read_time,
    }));
  },

  getOrders(): Order[] {
    const rows = db.prepare('SELECT * FROM orders ORDER BY id DESC').all() as any[];
    return rows.map((r) => ({
      id: r.id,
      order_number: r.order_number,
      customer_name: r.customer_name,
      customer_phone: r.customer_phone,
      customer_email: r.customer_email,
      customer_location: r.customer_location,
      items: JSON.parse(r.items_json || '[]'),
      total: r.total,
      payment_method: r.payment_method,
      status: r.status,
      mpesa_receipt: r.mpesa_receipt || undefined,
      checkout_request_id: r.checkout_request_id || undefined,
      created_at: r.created_at,
    }));
  },

  getLeads(): WhatsAppLead[] {
    const rows = db.prepare('SELECT * FROM whatsapp_leads ORDER BY id DESC').all() as any[];
    return rows.map((r) => ({
      id: r.id,
      product_id: r.product_id || undefined,
      product_name: r.product_name,
      phone_number: r.phone_number,
      total_value: r.total_value,
      timestamp: r.timestamp,
      status: r.status,
      notes: r.notes || undefined,
      source: r.source,
    }));
  },

  getMediaList(): MediaItem[] {
    const rows = db
      .prepare(
        'SELECT id, name, source_url, mime_type, size_label, dimensions, uploaded_at, CASE WHEN binary_data IS NOT NULL THEN 1 ELSE 0 END as has_blob FROM media_assets ORDER BY uploaded_at DESC LIMIT 300'
      )
      .all() as any[];
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      url: r.source_url,
      mime_type: r.mime_type,
      size: r.size_label,
      dimensions: r.dimensions,
      uploaded_at: r.uploaded_at,
    }));
  },

  getAboutData(): AboutData {
    const row = db.prepare("SELECT value_json FROM site_settings WHERE key = 'about_data'").get() as
      | { value_json: string }
      | undefined;
    if (!row) return INITIAL_ABOUT_DATA;
    const parsed = JSON.parse(row.value_json);
    if (!parsed.gallery_images || parsed.gallery_images.length === 0) {
      parsed.gallery_images = INITIAL_ABOUT_DATA.gallery_images;
    }
    return parsed;
  },

  getHomepageConfig(): HomepageConfig {
    const row = db.prepare("SELECT value_json FROM site_settings WHERE key = 'homepage_config'").get() as
      | { value_json: string }
      | undefined;
    return row ? JSON.parse(row.value_json) : DEFAULT_HOMEPAGE_CONFIG;
  },

  verifyUserCredentials(email: string, passwordPlain: string) {
    const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)').get(email.trim()) as any;
    if (!user) return null;
    if (!verifyScryptSecret(passwordPlain, user.password_hash, user.salt)) return null;
    return user;
  },

  getUserById(userId: number | string) {
    return (db.prepare('SELECT * FROM users WHERE id = ?').get(Number(userId)) as any) || null;
  },

  verifyUserTotp(userId: number | string, totpPlain: string): boolean {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(userId)) as any;
    if (!user) return false;
    const clean = totpPlain.trim();
    if (user.google_totp_enabled && user.google_totp_secret) {
      if (verifyGoogleTotp(user.google_totp_secret, clean)) return true;
    }
    return verifyScryptSecret(clean, user.totp_code, user.salt);
  },

  createUser(params: {
    email: string;
    name: string;
    role: string;
    password: string;
    totpCode?: string;
  }) {
    const existing = db.prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)').get(params.email.trim());
    if (existing) {
      throw new Error('A user with this email address already exists.');
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const pwHash = hashWithRandomSalt(params.password.trim());
    const totpHash = hashWithRandomSalt((params.totpCode || '254880').trim());
    db.prepare(`
      INSERT INTO users (email, password_hash, salt, role, name, totp_code, google_totp_secret, google_totp_enabled, created_at)
      VALUES (?, ?, ?, ?, ?, ?, '', 0, ?)
    `).run(
      params.email.trim().toLowerCase(),
      pwHash,
      salt,
      params.role.trim(),
      params.name.trim(),
      totpHash,
      new Date().toISOString()
    );
    return this.getUsersSummary();
  },

  updateUser(
    id: number | string,
    params: {
      email?: string;
      name?: string;
      role?: string;
      password?: string;
      totpCode?: string;
      google_totp_enabled?: boolean;
      google_totp_secret?: string;
    }
  ) {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(id)) as any;
    if (!user) return null;

    const nextEmail = params.email ? params.email.trim().toLowerCase() : user.email;
    const nextName = params.name ? params.name.trim() : user.name;
    const nextRole = params.role ? params.role.trim() : user.role;
    const nextPwHash =
      params.password && params.password.trim().length >= 6
        ? hashWithRandomSalt(params.password.trim())
        : user.password_hash;
    const nextTotpCode =
      params.totpCode && params.totpCode.trim().length >= 4
        ? hashWithRandomSalt(params.totpCode.trim())
        : user.totp_code;
    const nextGoogleEnabled =
      typeof params.google_totp_enabled === 'boolean'
        ? params.google_totp_enabled
          ? 1
          : 0
        : user.google_totp_enabled || 0;
    const nextGoogleSecret =
      params.google_totp_secret !== undefined ? params.google_totp_secret : user.google_totp_secret || '';

    db.prepare(`
      UPDATE users
      SET email = ?, name = ?, role = ?, password_hash = ?, totp_code = ?,
          google_totp_enabled = ?, google_totp_secret = ?
      WHERE id = ?
    `).run(
      nextEmail,
      nextName,
      nextRole,
      nextPwHash,
      nextTotpCode,
      nextGoogleEnabled,
      nextGoogleSecret,
      user.id
    );

    db.prepare('UPDATE sessions SET email = ?, name = ?, role = ? WHERE user_id = ?').run(
      nextEmail,
      nextName,
      nextRole,
      user.id
    );

    return {
      email: nextEmail,
      name: nextName,
      role: nextRole,
      users: this.getUsersSummary(),
    };
  },

  deleteUser(id: number | string) {
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(Number(id));
    db.prepare('DELETE FROM users WHERE id = ?').run(Number(id));
    return this.getUsersSummary();
  },

  updateUserPassword(email: string, newPasswordPlain: string, newTotpPlain?: string) {
    const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)').get(email.trim()) as any;
    if (!user) return null;
    const newPwHash = hashWithRandomSalt(newPasswordPlain);
    const newTotpHash = newTotpPlain ? hashWithRandomSalt(newTotpPlain.trim()) : user.totp_code;
    db.prepare('UPDATE users SET password_hash = ?, totp_code = ? WHERE id = ?').run(
      newPwHash,
      newTotpHash,
      user.id
    );
    return {
      email: user.email,
      role: user.role,
      name: user.name,
      passwordHashPreview: `${newPwHash.slice(0, 16)}...${newPwHash.slice(-12)}`,
      algorithm: 'scrypt-64byte-hex',
    };
  },

  getUsersSummary() {
    const rows = db
      .prepare(
        `SELECT id, email, role, name, password_hash, totp_code, salt,
                google_totp_enabled, google_totp_secret, created_at
         FROM users ORDER BY id ASC`
      )
      .all() as any[];
    return rows.map((u) => ({
      id: String(u.id),
      email: u.email,
      role: u.role,
      name: u.name,
      password_hash: u.password_hash,
      totp_code_hash: u.totp_code,
      google_totp_enabled: Boolean(u.google_totp_enabled && u.google_totp_secret),
      salt: u.salt,
      created_at: u.created_at,
    }));
  },

  getMpesaCredentials(includeRuntimeSecrets = false) {
    const row = db.prepare('SELECT * FROM mpesa_api_credentials WHERE id = 1').get() as any;
    const envKey = (process.env.MPESA_CONSUMER_KEY || '').trim();
    const envSecret = (process.env.MPESA_CONSUMER_SECRET || '').trim();
    const envPasskey = (process.env.MPESA_PASSKEY || '').trim();

    const decKey = row?.consumer_key_enc ? decryptVaultSecret(row.consumer_key_enc) : envKey;
    const decSecret = row?.consumer_secret_enc ? decryptVaultSecret(row.consumer_secret_enc) : envSecret;
    const decPasskey = row?.passkey_enc ? decryptVaultSecret(row.passkey_enc) : envPasskey;
    const hasKeys = Boolean(decKey && decSecret && decPasskey);

    if (!row) {
      return {
        shortcode: process.env.MPESA_SHORTCODE || '4108955',
        environment: process.env.MPESA_ENV || 'production',
        callback_url: process.env.MPESA_CALLBACK_URL || 'https://shantisdesigns.co.ke/api/payments/mpesa/callback',
        consumer_key_masked: maskSecretValue(envKey),
        consumer_key_hash: '',
        consumer_secret_masked: maskSecretValue(envSecret),
        consumer_secret_hash: '',
        passkey_masked: maskSecretValue(envPasskey),
        passkey_hash: '',
        initiator_password_hash: '',
        has_keys: hasKeys,
        updated_at: new Date().toISOString(),
        ...(includeRuntimeSecrets
          ? {
              runtime_consumer_key: decKey,
              runtime_consumer_secret: decSecret,
              runtime_passkey: decPasskey,
            }
          : {}),
      };
    }
    return {
      shortcode: row.shortcode,
      environment: row.environment,
      callback_url: row.callback_url,
      consumer_key_masked: row.consumer_key_masked,
      consumer_key_hash: row.consumer_key_hash,
      consumer_secret_masked: row.consumer_secret_masked,
      consumer_secret_hash: row.consumer_secret_hash,
      passkey_masked: row.passkey_masked,
      passkey_hash: row.passkey_hash,
      initiator_password_hash: row.initiator_password_hash,
      has_keys: hasKeys,
      updated_at: row.updated_at,
      ...(includeRuntimeSecrets
        ? {
            runtime_consumer_key: decKey,
            runtime_consumer_secret: decSecret,
            runtime_passkey: decPasskey,
          }
        : {}),
    };
  },

  saveMpesaCredentials(params: {
    shortcode?: string;
    environment?: string;
    callbackUrl?: string;
    consumerKey?: string;
    consumerSecret?: string;
    passkey?: string;
    initiatorPassword?: string;
  }) {
    const current = db.prepare('SELECT * FROM mpesa_api_credentials WHERE id = 1').get() as any;
    const salt = current?.salt || crypto.randomBytes(16).toString('hex');
    const shortcode = (params.shortcode || current?.shortcode || '4108955').trim();
    const environment = (params.environment || current?.environment || 'production').trim();
    const callbackUrl = (
      params.callbackUrl ||
      current?.callback_url ||
      'https://shantisdesigns.co.ke/api/payments/mpesa/callback'
    ).trim();

    const cleanKey = params.consumerKey?.trim();
    const consumerKeyMasked = cleanKey ? maskSecretValue(cleanKey) : current?.consumer_key_masked || '';
    const consumerKeyHash = cleanKey ? hashPassword(cleanKey, salt) : current?.consumer_key_hash || '';
    const consumerKeyEnc = cleanKey ? encryptVaultSecret(cleanKey) : current?.consumer_key_enc || '';

    const cleanSecret = params.consumerSecret?.trim();
    const consumerSecretMasked = cleanSecret
      ? maskSecretValue(cleanSecret)
      : current?.consumer_secret_masked || '';
    const consumerSecretHash = cleanSecret
      ? hashPassword(cleanSecret, salt)
      : current?.consumer_secret_hash || '';
    const consumerSecretEnc = cleanSecret
      ? encryptVaultSecret(cleanSecret)
      : current?.consumer_secret_enc || '';

    const cleanPasskey = params.passkey?.trim();
    const passkeyMasked = cleanPasskey ? maskSecretValue(cleanPasskey) : current?.passkey_masked || '';
    const passkeyHash = cleanPasskey ? hashPassword(cleanPasskey, salt) : current?.passkey_hash || '';
    const passkeyEnc = cleanPasskey ? encryptVaultSecret(cleanPasskey) : current?.passkey_enc || '';

    const cleanInit = params.initiatorPassword?.trim();
    const initiatorPasswordHash = cleanInit
      ? hashPassword(cleanInit, salt)
      : current?.initiator_password_hash || '';
    const initiatorPasswordEnc = cleanInit
      ? encryptVaultSecret(cleanInit)
      : current?.initiator_password_enc || '';

    const updatedAt = new Date().toISOString();

    db.prepare(`
      UPDATE mpesa_api_credentials
      SET shortcode = ?,
          environment = ?,
          callback_url = ?,
          consumer_key_masked = ?,
          consumer_key_hash = ?,
          consumer_secret_masked = ?,
          consumer_secret_hash = ?,
          passkey_masked = ?,
          passkey_hash = ?,
          initiator_password_hash = ?,
          consumer_key_enc = ?,
          consumer_secret_enc = ?,
          passkey_enc = ?,
          initiator_password_enc = ?,
          salt = ?,
          updated_at = ?
      WHERE id = 1
    `).run(
      shortcode,
      environment,
      callbackUrl,
      consumerKeyMasked,
      consumerKeyHash,
      consumerSecretMasked,
      consumerSecretHash,
      passkeyMasked,
      passkeyHash,
      initiatorPasswordHash,
      consumerKeyEnc,
      consumerSecretEnc,
      passkeyEnc,
      initiatorPasswordEnc,
      salt,
      updatedAt
    );

    return this.getMpesaCredentials(false);
  },

  upsertMpesaTransaction(tx: {
    checkoutRequestId: string;
    merchantRequestId?: string;
    orderNumber?: string;
    phone?: string;
    amount?: number;
    status: string;
    resultCode?: string;
    resultDesc?: string;
    mpesaReceipt?: string;
  }) {
    const existing = db
      .prepare('SELECT * FROM mpesa_transactions WHERE checkout_request_id = ?')
      .get(tx.checkoutRequestId) as any;
    const now = new Date().toISOString();
    if (!existing) {
      db.prepare(
        `INSERT INTO mpesa_transactions (
          checkout_request_id, merchant_request_id, order_number, phone, amount,
          status, result_code, result_desc, mpesa_receipt, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        tx.checkoutRequestId,
        tx.merchantRequestId || '',
        tx.orderNumber || '',
        tx.phone || '',
        Number(tx.amount || 0),
        tx.status,
        tx.resultCode || '',
        tx.resultDesc || '',
        tx.mpesaReceipt || '',
        now,
        now
      );
    } else {
      db.prepare(
        `UPDATE mpesa_transactions
         SET status = ?,
             result_code = COALESCE(NULLIF(?, ''), result_code),
             result_desc = COALESCE(NULLIF(?, ''), result_desc),
             mpesa_receipt = COALESCE(NULLIF(?, ''), mpesa_receipt),
             updated_at = ?
         WHERE checkout_request_id = ?`
      ).run(
        tx.status,
        tx.resultCode || '',
        tx.resultDesc || '',
        tx.mpesaReceipt || '',
        now,
        tx.checkoutRequestId
      );
    }
  },

  getMpesaTransaction(checkoutRequestId: string) {
    return (
      (db
        .prepare('SELECT * FROM mpesa_transactions WHERE checkout_request_id = ?')
        .get(checkoutRequestId) as any) || null
    );
  },

  updateOrderByCheckoutId(checkoutRequestId: string, status: string, mpesaReceipt?: string | null) {
    db.prepare(
      'UPDATE orders SET status = ?, mpesa_receipt = COALESCE(?, mpesa_receipt) WHERE checkout_request_id = ?'
    ).run(status, mpesaReceipt || null, checkoutRequestId);
  },

  updateOrderByNumber(orderNumber: string, status: string, mpesaReceipt?: string | null) {
    db.prepare(
      'UPDATE orders SET status = ?, mpesa_receipt = COALESCE(?, mpesa_receipt) WHERE order_number = ?'
    ).run(status, mpesaReceipt || null, orderNumber);
  },

  getAuditLogs() {
    const rows = db.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 200').all() as any[];
    return rows.map((r) => ({
      id: `aud-${r.id}`,
      user_id: r.actor,
      user_name: r.actor,
      user_role: 'admin',
      action: r.action,
      resource_type: 'system',
      details: r.details,
      ip_address: r.ip_address || '127.0.0.1',
      timestamp: String(r.created_at || '').replace('T', ' ').slice(0, 19),
    }));
  },

  recordAnalyticsEvent(evt: {
    eventType: string;
    path?: string;
    label?: string;
    searchQuery?: string;
    productId?: number | null;
    productName?: string;
    referrer?: string;
    sessionId?: string;
    deviceType?: string;
    ipHash?: string;
  }) {
    db.prepare(
      `INSERT INTO site_analytics_events (
        event_type, path, label, search_query, product_id, product_name,
        referrer, session_id, device_type, ip_hash, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      String(evt.eventType || 'page_view').slice(0, 48),
      String(evt.path || '/').slice(0, 255),
      String(evt.label || '').slice(0, 255),
      String(evt.searchQuery || '').trim().slice(0, 255),
      evt.productId ? Number(evt.productId) : null,
      String(evt.productName || '').slice(0, 255),
      String(evt.referrer || '').slice(0, 512),
      String(evt.sessionId || '').slice(0, 128),
      String(evt.deviceType || 'desktop').slice(0, 32),
      String(evt.ipHash || '').slice(0, 64),
      new Date().toISOString()
    );
  },

  getAnalyticsConfig(): {
    ga4_measurement_id: string;
    gsc_verification_code: string;
    tracking_enabled: boolean;
  } {
    const row = db
      .prepare("SELECT value_json FROM site_settings WHERE key = 'analytics_config'")
      .get() as { value_json?: string } | undefined;
    try {
      const parsed = row?.value_json ? JSON.parse(row.value_json) : {};
      return {
        ga4_measurement_id: String(parsed?.ga4_measurement_id || ''),
        gsc_verification_code: String(parsed?.gsc_verification_code || ''),
        tracking_enabled: parsed?.tracking_enabled !== false,
      };
    } catch {
      return { ga4_measurement_id: '', gsc_verification_code: '', tracking_enabled: true };
    }
  },

  saveAnalyticsConfig(cfg: {
    ga4_measurement_id?: string;
    gsc_verification_code?: string;
    tracking_enabled?: boolean;
  }) {
    const clean = {
      ga4_measurement_id: String(cfg.ga4_measurement_id || '').trim().slice(0, 40),
      gsc_verification_code: String(cfg.gsc_verification_code || '').trim().slice(0, 120),
      tracking_enabled: cfg.tracking_enabled !== false,
      updated_at: new Date().toISOString(),
    };
    db.prepare(
      `INSERT OR REPLACE INTO site_settings (key, value_json, updated_at) VALUES ('analytics_config', ?, ?)`
    ).run(JSON.stringify(clean), clean.updated_at);
    return clean;
  },

  getAnalyticsSummary(days = 30) {
    const safeDays = Math.min(Math.max(Number(days) || 30, 1), 365);
    const sinceIso = new Date(Date.now() - safeDays * 86400 * 1000).toISOString();

    const rows = db
      .prepare(
        `SELECT id, event_type, path, label, search_query, product_id, product_name, session_id, device_type, created_at
         FROM site_analytics_events
         WHERE created_at >= ?
         ORDER BY id DESC
         LIMIT 25000`
      )
      .all(sinceIso) as any[];

    const sessions = new Set<string>();
    let pageViews = 0;
    let clicks = 0;
    let productViews = 0;
    let productSearches = 0;
    let addToCart = 0;
    let ctaClicks = 0;

    const dailyMap = new Map<string, { views: number; clicks: number; searches: number }>();
    for (let i = safeDays - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400 * 1000).toISOString().slice(0, 10);
      dailyMap.set(d, { views: 0, clicks: 0, searches: 0 });
    }

    const pageMap = new Map<string, { path: string; label: string; views: number; clicks: number }>();
    const searchMap = new Map<string, { query: string; count: number; lastSearched: string }>();
    const prodMap = new Map<string, { productId: number; productName: string; views: number; cartAdds: number }>();
    const deviceMap = new Map<string, number>();

    for (const r of rows) {
      const type = String(r.event_type || '');
      const day = String(r.created_at || '').slice(0, 10);
      const dayEntry = dailyMap.get(day);
      if (r.session_id) sessions.add(String(r.session_id));

      const dev = String(r.device_type || 'desktop').toLowerCase();
      deviceMap.set(dev, (deviceMap.get(dev) || 0) + 1);

      const pPath = String(r.path || '/');
      const pLabel = String(r.label || pPath);

      if (type === 'page_view') {
        pageViews += 1;
        if (dayEntry) dayEntry.views += 1;
        const curr = pageMap.get(pPath) || { path: pPath, label: pLabel, views: 0, clicks: 0 };
        curr.views += 1;
        if (pLabel && curr.label === pPath) curr.label = pLabel;
        pageMap.set(pPath, curr);
      } else if (type === 'page_click') {
        clicks += 1;
        if (dayEntry) dayEntry.clicks += 1;
        const curr = pageMap.get(pPath) || { path: pPath, label: pLabel, views: 0, clicks: 0 };
        curr.clicks += 1;
        pageMap.set(pPath, curr);
      } else if (type === 'cta_click') {
        ctaClicks += 1;
        clicks += 1;
        if (dayEntry) dayEntry.clicks += 1;
      } else if (type === 'product_search') {
        productSearches += 1;
        if (dayEntry) dayEntry.searches += 1;
        const q = String(r.search_query || '').trim().toLowerCase();
        if (q) {
          const curr = searchMap.get(q) || { query: q, count: 0, lastSearched: String(r.created_at || '') };
          curr.count += 1;
          if (String(r.created_at || '') > curr.lastSearched) curr.lastSearched = String(r.created_at || '');
          searchMap.set(q, curr);
        }
      } else if (type === 'product_view' || type === 'add_to_cart') {
        if (type === 'product_view') productViews += 1;
        else {
          addToCart += 1;
          clicks += 1;
          if (dayEntry) dayEntry.clicks += 1;
        }
        const pid = Number(r.product_id || 0);
        const pname = String(r.product_name || r.label || `Product #${pid}`);
        const key = `${pid}:${pname}`;
        const curr = prodMap.get(key) || { productId: pid, productName: pname, views: 0, cartAdds: 0 };
        if (type === 'product_view') curr.views += 1;
        else curr.cartAdds += 1;
        prodMap.set(key, curr);
      }
    }

    const totalEvents = rows.length || 1;
    const devices = Array.from(deviceMap.entries())
      .map(([device, count]) => ({
        device,
        count,
        percent: Math.round((count / totalEvents) * 100),
      }))
      .sort((a, b) => b.count - a.count);

    return {
      rangeDays: safeDays,
      totals: {
        pageViews,
        uniqueVisitors: sessions.size,
        clicks,
        productViews,
        productSearches,
        addToCart,
        ctaClicks,
      },
      dailyTrend: Array.from(dailyMap.entries()).map(([date, stats]) => ({ date, ...stats })),
      topPages: Array.from(pageMap.values())
        .sort((a, b) => b.views + b.clicks - (a.views + a.clicks))
        .slice(0, 15),
      topSearches: Array.from(searchMap.values())
        .sort((a, b) => b.count - a.count)
        .slice(0, 20),
      topProducts: Array.from(prodMap.values())
        .sort((a, b) => b.views + b.cartAdds * 2 - (a.views + a.cartAdds * 2))
        .slice(0, 15),
      devices,
      recentEvents: rows.slice(0, 40).map((r) => ({
        id: Number(r.id),
        eventType: String(r.event_type),
        path: String(r.path || '/'),
        label: String(r.label || ''),
        searchQuery: String(r.search_query || ''),
        productName: String(r.product_name || ''),
        deviceType: String(r.device_type || 'desktop'),
        createdAt: String(r.created_at || ''),
      })),
    };
  },
};
