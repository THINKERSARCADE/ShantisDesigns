import mysql, { Pool, RowDataPacket } from 'mysql2/promise';
import crypto from 'crypto';
import * as dotenv from 'dotenv';
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_PROJECTS,
  INITIAL_ARTICLES,
  INITIAL_PARTNERS,
  INITIAL_REVIEWS,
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
import { EPCService, INITIAL_SERVICES, DEFAULT_HOMEPAGE_CONFIG } from './defaults';
import {
  hashWithRandomSalt,
  verifyScryptSecret,
  maskSecretValue,
  encryptVaultSecret,
  decryptVaultSecret,
  verifyGoogleTotp,
} from './security';

dotenv.config();

declare global {
  var _mysqlPool: Pool | undefined;
}

function hashWithSalt(value: string, salt: string): string {
  return crypto.scryptSync(value, salt, 64).toString('hex');
}

function getDbConfig() {
  const user = (process.env.DB_USER || process.env.MYSQL_USER || '').trim();
  const database = (process.env.DB_NAME || process.env.MYSQL_DATABASE || process.env.DB || '').trim();
  const host = (
    process.env.DB_HOST ||
    process.env.MYSQL_HOST ||
    process.env.HOST ||
    (user && database ? 'localhost' : '')
  ).trim();
  const port = Number(process.env.DB_PORT || process.env.MYSQL_PORT || 3306);
  const password = String(
    process.env.DB_PASSWORD ?? process.env.MYSQL_PASSWORD ?? process.env.DBPASSWORD ?? ''
  ).replace(/\r?\n/g, '');
  const connectionLimit = Number(process.env.DB_CONNECTION_LIMIT || 10);
  return { host, port, user, password, database, connectionLimit };
}

export const isMysqlConfigured = (): boolean => {
  const cfg = getDbConfig();
  return Boolean(cfg.host && cfg.user && cfg.database);
};

export const getMysqlDatabaseName = (): string => {
  const cfg = getDbConfig();
  return cfg.database || 'shantisd_nov';
};

export const createMysqlPool = (): Pool => {
  if (!global._mysqlPool) {
    const cfg = getDbConfig();
    global._mysqlPool = mysql.createPool({
      host: cfg.host || 'localhost',
      port: cfg.port || 3306,
      user: cfg.user,
      password: cfg.password,
      database: cfg.database,
      waitForConnections: true,
      connectionLimit: cfg.connectionLimit || 10,
      queueLimit: 0,
      charset: 'utf8mb4',
      connectTimeout: 8000,
    });
  }
  return global._mysqlPool;
};

let schemaInitialized = false;
let mysqlAvailable = false;
let lastMysqlError = '';

export const isMysqlReady = (): boolean => mysqlAvailable;
export const getLastMysqlError = (): string => lastMysqlError;

function parseJsonField<T>(val: any, fallback: T): T {
  if (val === null || val === undefined || val === '') return fallback;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val);
    } catch {
      return fallback;
    }
  }
  return val as T;
}

export const MYSQL_SCHEMA_STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(191) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    salt VARCHAR(128) NOT NULL,
    role VARCHAR(64) NOT NULL DEFAULT 'admin',
    name VARCHAR(191) NOT NULL,
    totp_code TEXT NOT NULL,
    google_totp_secret VARCHAR(255) DEFAULT '',
    google_totp_enabled TINYINT(1) NOT NULL DEFAULT 0,
    created_at VARCHAR(64) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS sessions (
    token VARCHAR(191) PRIMARY KEY,
    user_id BIGINT NOT NULL,
    email VARCHAR(191) NOT NULL,
    role VARCHAR(64) NOT NULL,
    name VARCHAR(191) NOT NULL,
    two_factor_verified TINYINT(1) NOT NULL DEFAULT 0,
    expires_at BIGINT NOT NULL,
    ip_address VARCHAR(64) DEFAULT '',
    created_at VARCHAR(64) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS media_assets (
    id VARCHAR(191) PRIMARY KEY,
    slug VARCHAR(191) NOT NULL,
    name VARCHAR(255) NOT NULL,
    source_url VARCHAR(512) NOT NULL UNIQUE,
    mime_type VARCHAR(100) NOT NULL DEFAULT 'image/jpeg',
    size_label VARCHAR(64) NOT NULL DEFAULT '250 KB',
    dimensions VARCHAR(64) NOT NULL DEFAULT '800 x 800 px',
    binary_data LONGBLOB NULL,
    sha256_hash VARCHAR(128) NULL,
    entity_type VARCHAR(64) NOT NULL DEFAULT 'general',
    entity_id VARCHAR(128) NULL,
    uploaded_at VARCHAR(64) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS categories (
    id BIGINT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(191) NOT NULL UNIQUE,
    permalink VARCHAR(512) NOT NULL,
    parent BIGINT DEFAULT 0,
    description LONGTEXT,
    image_url VARCHAR(512) NOT NULL,
    count INT NOT NULL DEFAULT 0,
    seo_keywords_json LONGTEXT NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS products (
    id BIGINT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(191) NOT NULL UNIQUE,
    permalink VARCHAR(512) NOT NULL,
    url VARCHAR(512) NOT NULL,
    sku VARCHAR(128) NOT NULL,
    description LONGTEXT NOT NULL,
    short_description LONGTEXT NOT NULL,
    price DECIMAL(14,2) NOT NULL DEFAULT 0,
    regular_price DECIMAL(14,2) NULL,
    sale_price DECIMAL(14,2) NULL,
    stock INT NOT NULL DEFAULT 0,
    manage_stock TINYINT(1) NOT NULL DEFAULT 1,
    stock_status VARCHAR(32) NOT NULL DEFAULT 'instock',
    category_id BIGINT NOT NULL DEFAULT 0,
    category_name VARCHAR(255) NOT NULL,
    image_url VARCHAR(512) NOT NULL,
    featured TINYINT(1) NOT NULL DEFAULT 0,
    warranty VARCHAR(255) DEFAULT '5 Years Manufacturer Warranty',
    rating DECIMAL(4,2) DEFAULT 4.90,
    reviews_count INT DEFAULT 14,
    tags_json LONGTEXT NOT NULL,
    specs_json LONGTEXT NOT NULL,
    seo_keywords_json LONGTEXT NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS projects (
    id BIGINT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(191) NOT NULL UNIQUE,
    client VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    category_name VARCHAR(191) DEFAULT 'Solar Installation',
    system_size VARCHAR(191) NOT NULL,
    panels_count VARCHAR(255) NOT NULL,
    inverter_specs VARCHAR(255) NOT NULL,
    battery_specs VARCHAR(255) NOT NULL,
    image_url VARCHAR(512) NOT NULL,
    gallery_json LONGTEXT NOT NULL,
    video_url VARCHAR(512) DEFAULT '',
    videos_json LONGTEXT NOT NULL,
    seo_keywords_json LONGTEXT NOT NULL,
    completion_date VARCHAR(64) NOT NULL,
    kplc_savings VARCHAR(191) NOT NULL,
    description LONGTEXT NOT NULL,
    featured TINYINT(1) NOT NULL DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS services (
    id BIGINT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(191) NOT NULL UNIQUE,
    category VARCHAR(128) NOT NULL,
    short_description TEXT NOT NULL,
    description LONGTEXT NOT NULL,
    icon_name VARCHAR(64) NOT NULL,
    image_url VARCHAR(512) NOT NULL,
    features_json LONGTEXT NOT NULL,
    counties_json LONGTEXT NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS partners (
    id BIGINT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    logo_url VARCHAR(512) NOT NULL,
    category VARCHAR(100) NOT NULL DEFAULT 'all',
    active TINYINT(1) NOT NULL DEFAULT 1,
    sort_order INT NOT NULL DEFAULT 1
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS reviews (
    id BIGINT PRIMARY KEY,
    author_name VARCHAR(255) NOT NULL,
    author_photo VARCHAR(512) NOT NULL DEFAULT '',
    rating INT NOT NULL DEFAULT 5,
    time_ago VARCHAR(128) NOT NULL DEFAULT 'Recently',
    text LONGTEXT NOT NULL,
    location VARCHAR(191) NOT NULL DEFAULT 'Kenya',
    verified TINYINT(1) NOT NULL DEFAULT 1,
    reviewer_badge VARCHAR(128) DEFAULT '1 review',
    likes_count INT DEFAULT 1,
    owner_reply LONGTEXT,
    owner_reply_time VARCHAR(128) DEFAULT 'a week ago',
    keywords_json LONGTEXT NOT NULL,
    google_review_url VARCHAR(512) DEFAULT ''
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS articles (
    id BIGINT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(191) NOT NULL UNIQUE,
    category VARCHAR(128) NOT NULL,
    content LONGTEXT NOT NULL,
    excerpt TEXT NOT NULL,
    meta_description TEXT NOT NULL,
    author VARCHAR(191) NOT NULL,
    published_at VARCHAR(64) NOT NULL,
    image_url VARCHAR(512) NOT NULL,
    tags_json LONGTEXT NOT NULL,
    read_time VARCHAR(64) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS orders (
    id BIGINT PRIMARY KEY,
    order_number VARCHAR(100) NOT NULL UNIQUE,
    customer_name VARCHAR(191) NOT NULL,
    customer_phone VARCHAR(64) NOT NULL,
    customer_email VARCHAR(191) NOT NULL DEFAULT '',
    customer_location VARCHAR(255) NOT NULL DEFAULT 'Nairobi, Kenya',
    items_json LONGTEXT NOT NULL,
    total DECIMAL(14,2) NOT NULL DEFAULT 0,
    payment_method VARCHAR(64) NOT NULL DEFAULT 'whatsapp',
    status VARCHAR(64) NOT NULL DEFAULT 'pending',
    mpesa_receipt VARCHAR(128) NULL,
    checkout_request_id VARCHAR(191) DEFAULT '',
    created_at VARCHAR(64) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS whatsapp_leads (
    id BIGINT PRIMARY KEY,
    product_id BIGINT NULL,
    product_name VARCHAR(300) NOT NULL,
    phone_number VARCHAR(64) NOT NULL,
    total_value DECIMAL(14,2) NOT NULL DEFAULT 0,
    timestamp VARCHAR(64) NOT NULL,
    status VARCHAR(64) NOT NULL DEFAULT 'new',
    notes TEXT NULL,
    source VARCHAR(64) NOT NULL DEFAULT 'whatsapp_button'
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS webhooks_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    provider VARCHAR(100) NOT NULL,
    event_type VARCHAR(128) NOT NULL,
    signature VARCHAR(255) NULL,
    payload_json LONGTEXT NOT NULL,
    verified TINYINT(1) NOT NULL DEFAULT 0,
    processed_at VARCHAR(64) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS site_settings (
    setting_key VARCHAR(128) PRIMARY KEY,
    value_json LONGTEXT NOT NULL,
    updated_at VARCHAR(64) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS cookie_consents (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    consent_id VARCHAR(191) NOT NULL,
    analytics TINYINT(1) NOT NULL DEFAULT 1,
    marketing TINYINT(1) NOT NULL DEFAULT 1,
    ip_hash VARCHAR(64) NULL,
    user_agent VARCHAR(255) NULL,
    created_at VARCHAR(64) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    actor VARCHAR(191) NOT NULL,
    action VARCHAR(128) NOT NULL,
    details TEXT NOT NULL,
    ip_address VARCHAR(64) NULL,
    created_at VARCHAR(64) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS mpesa_api_credentials (
    id INT PRIMARY KEY,
    shortcode VARCHAR(64) NOT NULL DEFAULT '4108955',
    environment VARCHAR(32) NOT NULL DEFAULT 'production',
    callback_url VARCHAR(512) NOT NULL DEFAULT 'https://shantisdesigns.co.ke/api/payments/mpesa/callback',
    consumer_key_masked VARCHAR(128) NOT NULL DEFAULT '',
    consumer_key_hash VARCHAR(255) NOT NULL DEFAULT '',
    consumer_key_enc TEXT,
    consumer_secret_masked VARCHAR(128) NOT NULL DEFAULT '',
    consumer_secret_hash VARCHAR(255) NOT NULL DEFAULT '',
    consumer_secret_enc TEXT,
    passkey_masked VARCHAR(128) NOT NULL DEFAULT '',
    passkey_hash VARCHAR(255) NOT NULL DEFAULT '',
    passkey_enc TEXT,
    initiator_password_hash VARCHAR(255) NOT NULL DEFAULT '',
    initiator_password_enc TEXT,
    salt VARCHAR(128) NOT NULL DEFAULT '',
    updated_at VARCHAR(64) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS mpesa_transactions (
    checkout_request_id VARCHAR(191) PRIMARY KEY,
    merchant_request_id VARCHAR(191) NOT NULL DEFAULT '',
    order_number VARCHAR(128) NOT NULL DEFAULT '',
    phone VARCHAR(64) NOT NULL DEFAULT '',
    amount DECIMAL(14,2) NOT NULL DEFAULT 0,
    status VARCHAR(32) NOT NULL DEFAULT 'pending',
    result_code VARCHAR(32) NOT NULL DEFAULT '',
    result_desc TEXT,
    mpesa_receipt VARCHAR(128) NOT NULL DEFAULT '',
    created_at VARCHAR(64) NOT NULL,
    updated_at VARCHAR(64) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS site_analytics_events (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    event_type VARCHAR(48) NOT NULL,
    path VARCHAR(255) NOT NULL DEFAULT '/',
    label VARCHAR(255) NOT NULL DEFAULT '',
    search_query VARCHAR(255) NOT NULL DEFAULT '',
    product_id BIGINT NULL,
    product_name VARCHAR(255) NOT NULL DEFAULT '',
    referrer VARCHAR(512) NOT NULL DEFAULT '',
    session_id VARCHAR(128) NOT NULL DEFAULT '',
    device_type VARCHAR(32) NOT NULL DEFAULT 'desktop',
    ip_hash VARCHAR(64) NOT NULL DEFAULT '',
    created_at VARCHAR(64) NOT NULL,
    INDEX idx_analytics_type (event_type),
    INDEX idx_analytics_created (created_at),
    INDEX idx_analytics_session (session_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

export async function ensureMysqlInitialized(): Promise<boolean> {
  if (schemaInitialized) return mysqlAvailable;
  if (!isMysqlConfigured()) {
    lastMysqlError = 'Missing DB_USER or DB_NAME environment variables.';
    mysqlAvailable = false;
    return false;
  }

  try {
    const pool = createMysqlPool();
    const conn = await pool.getConnection();
    try {
      await conn.ping();

      for (const ddl of MYSQL_SCHEMA_STATEMENTS) {
        await conn.query(ddl);
      }

      const now = new Date().toISOString();

      // Seed Admin Users if empty
      const [userRows] = await conn.query<RowDataPacket[]>('SELECT COUNT(*) AS c FROM users');
      if (Number(userRows[0]?.c || 0) === 0) {
        await conn.query(
          `INSERT INTO users (email, password_hash, salt, role, name, totp_code, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?)`,
          [
            'admin@shantisdesigns.co.ke',
            hashWithRandomSalt('Shantis#Solar2026!'),
            crypto.randomBytes(16).toString('hex'),
            'super_admin',
            'Shantis Designs Admin',
            hashWithRandomSalt('254880'),
            now,
            'engineer@shantisdesigns.co.ke',
            hashWithRandomSalt('EPRA#Tech2026!'),
            crypto.randomBytes(16).toString('hex'),
            'Inventory Manager',
            'Shantis Solar Engineer',
            hashWithRandomSalt('254880'),
            now,
          ]
        );
      }

      // Seed default M-Pesa config row if empty
      const [mpesaRows] = await conn.query<RowDataPacket[]>(
        'SELECT COUNT(*) AS c FROM mpesa_api_credentials WHERE id = 1'
      );
      if (Number(mpesaRows[0]?.c || 0) === 0) {
        const mpesaSalt = crypto.randomBytes(16).toString('hex');
        const envKey = process.env.MPESA_CONSUMER_KEY || '';
        const envSecret = process.env.MPESA_CONSUMER_SECRET || '';
        const envPasskey = process.env.MPESA_PASSKEY || '';
        await conn.query(
          `INSERT INTO mpesa_api_credentials (
            id, shortcode, environment, callback_url,
            consumer_key_masked, consumer_key_hash, consumer_key_enc,
            consumer_secret_masked, consumer_secret_hash, consumer_secret_enc,
            passkey_masked, passkey_hash, passkey_enc,
            initiator_password_hash, initiator_password_enc, salt, updated_at
          ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', '', ?, ?)`,
          [
            process.env.MPESA_SHORTCODE || '4108955',
            process.env.MPESA_ENV || 'production',
            process.env.MPESA_CALLBACK_URL || 'https://shantisdesigns.co.ke/api/payments/mpesa/callback',
            envKey ? maskSecretValue(envKey) : '',
            envKey ? hashWithSalt(envKey, mpesaSalt) : '',
            envKey ? encryptVaultSecret(envKey) : '',
            envSecret ? maskSecretValue(envSecret) : '',
            envSecret ? hashWithSalt(envSecret, mpesaSalt) : '',
            envSecret ? encryptVaultSecret(envSecret) : '',
            envPasskey ? maskSecretValue(envPasskey) : '',
            envPasskey ? hashWithSalt(envPasskey, mpesaSalt) : '',
            envPasskey ? encryptVaultSecret(envPasskey) : '',
            mpesaSalt,
            now,
          ]
        );
      }

      // Helper to register media asset
      const registerMedia = async (url: string, name: string, entityType: string, entityId: string | number, customId?: string) => {
        if (!url || typeof url !== 'string') return;
        const hash = crypto.createHash('md5').update(url).digest('hex').slice(0, 12);
        const id = customId || `media-${entityType}-${hash}`;
        const ext = url.split('.').pop()?.toLowerCase().split('?')[0] || 'jpg';
        const mime =
          ext === 'png'
            ? 'image/png'
            : ext === 'webp'
            ? 'image/webp'
            : ext === 'svg'
            ? 'image/svg+xml'
            : 'image/jpeg';
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || hash;
        await conn.query(
          `INSERT IGNORE INTO media_assets (id, slug, name, source_url, mime_type, size_label, dimensions, entity_type, entity_id, uploaded_at)
           VALUES (?, ?, ?, ?, ?, '280 KB', '800 x 800 px', ?, ?, ?)`,
          [id, slug, name.slice(0, 250), url.slice(0, 500), mime, entityType, String(entityId), now.split('T')[0]]
        );
      };

      // Seed Categories if empty
      const [catRows] = await conn.query<RowDataPacket[]>('SELECT COUNT(*) AS c FROM categories');
      if (Number(catRows[0]?.c || 0) === 0) {
        for (const c of INITIAL_CATEGORIES) {
          const keywords = [
            `${c.name} price in Kenya`,
            `Buy ${c.name} Nairobi Mombasa Kisumu`,
            `Shantis Designs Solar Solutions ${c.name}`,
          ];
          const img = c.image_url || c.imageUrl || '/wp-content/uploads/2026/11/Horay-N-Type-Solar-Panels-1.png';
          await conn.query(
            `INSERT IGNORE INTO categories (id, name, slug, permalink, parent, description, image_url, count, seo_keywords_json)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              c.id,
              c.name,
              c.slug,
              c.permalink || `/product-category/${c.slug}/`,
              c.parent ?? 0,
              c.description || '',
              img,
              c.count ?? 0,
              JSON.stringify(keywords),
            ]
          );
          await registerMedia(img, `Category: ${c.name}`, 'category', c.id);
        }
      }

      // Seed Products if empty, and safely sync newly added SKUs / fixed 350W price into existing phpMyAdmin DBs
      const [prodRows] = await conn.query<RowDataPacket[]>('SELECT COUNT(*) AS c FROM products');
      const NEW_SYNC_PRODUCT_IDS = new Set([
        11436, 11434, 11432, 11430, 11420, 11404, 11403, 11402, 11401,
        9582, 9583, 9585, 9586, 9590, 9591, 9594, 9595,
      ]);
      const prodCount = Number(prodRows[0]?.c || 0);
      for (const p of INITIAL_PRODUCTS) {
        if (prodCount > 0 && !NEW_SYNC_PRODUCT_IDS.has(p.id)) continue;
        const img = p.image_url || '/wp-content/uploads/2026/11/Horay-N-Type-Solar-Panels-1.png';
        await conn.query(
          `INSERT IGNORE INTO products (
            id, name, title, slug, permalink, url, sku, description, short_description,
            price, regular_price, sale_price, stock, manage_stock, stock_status,
            category_id, category_name, image_url, featured, warranty, rating, reviews_count,
            tags_json, specs_json, seo_keywords_json
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            p.id,
            p.name,
            p.title || p.name,
            p.slug,
            p.permalink || `/product/${p.slug}/`,
            p.url || `/product/${p.slug}/`,
            p.sku || `SH-${p.id}`,
            p.description || p.name,
            p.shortDescription || p.description || p.name,
            Number(p.price) || 0,
            Number(p.regular_price ?? p.price) || 0,
            p.sale_price ?? null,
            Number(p.stock ?? 20),
            p.manage_stock === false ? 0 : 1,
            p.stock_status || 'instock',
            Number(p.category_id || 0),
            p.category_name || 'Solar Hardware',
            img,
            p.featured ? 1 : 0,
            p.warranty || '5 Years Manufacturer Warranty',
            Number(p.rating ?? 4.9),
            Number(p.reviews_count ?? 14),
            JSON.stringify(p.tags || [p.category_name]),
            JSON.stringify(p.specs || {}),
            JSON.stringify(p.seo_keywords || []),
          ]
        );
        await registerMedia(img, p.name, 'product', p.id);
      }
      if (prodCount > 0) {
        await conn.query(
          `UPDATE products SET price = 10500, regular_price = 10500 WHERE id = 11415 AND price = 1050`
        );
        const golden100 = INITIAL_PRODUCTS.find((p) => p.id === 1423);
        if (golden100?.image_url) {
          await conn.query(
            `UPDATE products SET image_url = ? WHERE id = 1423 AND (image_url = '' OR image_url LIKE '%Horay%')`,
            [golden100.image_url]
          );
        }
      }

      // Seed Projects if empty and always INSERT IGNORE any newly added featured projects (e.g. Project #17 Kenyatta Road)
      const [projRows] = await conn.query<RowDataPacket[]>('SELECT COUNT(*) AS c FROM projects');
      const projCount = Number(projRows[0]?.c || 0);
      for (const proj of INITIAL_PROJECTS) {
        if (projCount > 0 && proj.id < 17) continue;
        const gallery = proj.gallery && proj.gallery.length > 0 ? proj.gallery : [proj.image_url];
        const videos = proj.videos && proj.videos.length > 0 ? proj.videos : proj.video_url ? [proj.video_url] : [];
        await conn.query(
          `INSERT IGNORE INTO projects (
            id, title, slug, client, location, category, category_name,
            system_size, panels_count, inverter_specs, battery_specs,
            image_url, gallery_json, video_url, videos_json, seo_keywords_json,
            completion_date, kplc_savings, description, featured
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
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
            JSON.stringify(proj.seo_keywords || []),
            proj.completion_date,
            proj.kplc_savings,
            proj.description,
            proj.featured ? 1 : 0,
          ]
        );
        await registerMedia(proj.image_url, `${proj.title} - Cover`, 'project', proj.id);
      }

      // Seed EPC Services if empty
      const [srvRows] = await conn.query<RowDataPacket[]>('SELECT COUNT(*) AS c FROM services');
      if (Number(srvRows[0]?.c || 0) === 0) {
        for (const s of INITIAL_SERVICES) {
          await conn.query(
            `INSERT IGNORE INTO services (id, title, slug, category, short_description, description, icon_name, image_url, features_json, counties_json)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              s.id,
              s.title,
              s.slug,
              s.category,
              s.short_description,
              s.description,
              s.icon_name,
              s.image_url,
              JSON.stringify(s.features),
              JSON.stringify(s.counties_served),
            ]
          );
        }
      }

      // Seed Partners if empty
      const [partRows] = await conn.query<RowDataPacket[]>('SELECT COUNT(*) AS c FROM partners');
      if (Number(partRows[0]?.c || 0) === 0) {
        for (const p of INITIAL_PARTNERS) {
          await conn.query(
            `INSERT IGNORE INTO partners (id, name, logo_url, category, active, sort_order)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [p.id, p.name, p.logo_url, p.category, p.active ? 1 : 0, p.sort_order]
          );
        }
      }

      // Seed Reviews if empty
      const [revRows] = await conn.query<RowDataPacket[]>('SELECT COUNT(*) AS c FROM reviews');
      if (Number(revRows[0]?.c || 0) === 0) {
        for (const r of INITIAL_REVIEWS) {
          await conn.query(
            `INSERT IGNORE INTO reviews (
              id, author_name, author_photo, rating, time_ago, text, location, verified,
              reviewer_badge, likes_count, owner_reply, owner_reply_time, keywords_json, google_review_url
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              r.id,
              r.author_name,
              r.author_photo || '',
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
              r.google_review_url || 'https://g.page/r/CVAYv1cTmiLaEAE/review',
            ]
          );
        }
      }

      // Seed Articles if empty
      const [artRows] = await conn.query<RowDataPacket[]>('SELECT COUNT(*) AS c FROM articles');
      if (Number(artRows[0]?.c || 0) === 0) {
        for (const a of INITIAL_ARTICLES) {
          await conn.query(
            `INSERT IGNORE INTO articles (
              id, title, slug, category, content, excerpt, meta_description,
              author, published_at, image_url, tags_json, read_time
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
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
              a.read_time,
            ]
          );
        }
      }

      // Seed Initial Media
      for (const m of INITIAL_MEDIA) {
        await registerMedia(m.url, m.name, 'media_library', m.id, m.id);
      }

      // Seed Site Settings
      await conn.query(
        `INSERT IGNORE INTO site_settings (setting_key, value_json, updated_at) VALUES (?, ?, ?), (?, ?, ?)`,
        [
          'about_data',
          JSON.stringify(INITIAL_ABOUT_DATA),
          now,
          'homepage_config',
          JSON.stringify(DEFAULT_HOMEPAGE_CONFIG),
          now,
        ]
      );

      lastMysqlError = '';
      mysqlAvailable = true;
      schemaInitialized = true;
      console.log(`[MySQL / phpMyAdmin] Connected and initialized database "${getMysqlDatabaseName()}"`);
      return true;
    } finally {
      conn.release();
    }
  } catch (err: any) {
    lastMysqlError = err?.message || err?.code || 'Unknown MySQL connection error';
    console.warn('[MySQL / phpMyAdmin] Connection failed:', lastMysqlError);
    mysqlAvailable = false;
    schemaInitialized = true;
    return false;
  }
}

export const MysqlRepository = {
  async getCounts() {
    const pool = createMysqlPool();
    const [[p], [c], [pr], [m], [mb], [o], [l]] = await Promise.all([
      pool.query<RowDataPacket[]>('SELECT COUNT(*) AS c FROM products'),
      pool.query<RowDataPacket[]>('SELECT COUNT(*) AS c FROM categories'),
      pool.query<RowDataPacket[]>('SELECT COUNT(*) AS c FROM projects'),
      pool.query<RowDataPacket[]>('SELECT COUNT(*) AS c FROM media_assets'),
      pool.query<RowDataPacket[]>('SELECT COUNT(*) AS c FROM media_assets WHERE binary_data IS NOT NULL'),
      pool.query<RowDataPacket[]>('SELECT COUNT(*) AS c FROM orders'),
      pool.query<RowDataPacket[]>('SELECT COUNT(*) AS c FROM whatsapp_leads'),
    ]);
    return {
      products: Number(p[0]?.c || 0),
      categories: Number(c[0]?.c || 0),
      projects: Number(pr[0]?.c || 0),
      media_assets: Number(m[0]?.c || 0),
      cached_blobs: Number(mb[0]?.c || 0),
      orders: Number(o[0]?.c || 0),
      leads: Number(l[0]?.c || 0),
    };
  },

  async getProducts(): Promise<Product[]> {
    const pool = createMysqlPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM products ORDER BY featured DESC, id DESC'
    );
    return rows.map((r) => ({
      id: Number(r.id),
      name: r.name,
      title: r.title,
      slug: r.slug,
      permalink: r.permalink,
      url: r.url,
      sku: r.sku,
      description: r.description,
      shortDescription: r.short_description,
      price: Number(r.price),
      regular_price: r.regular_price !== null ? Number(r.regular_price) : Number(r.price),
      sale_price: r.sale_price !== null ? Number(r.sale_price) : null,
      stock: Number(r.stock),
      manage_stock: Boolean(r.manage_stock),
      stock_status: r.stock_status,
      category_id: Number(r.category_id),
      category_name: r.category_name,
      image_url: r.image_url,
      featured: Boolean(r.featured),
      warranty: r.warranty,
      rating: r.rating !== null ? Number(r.rating) : 4.9,
      reviews_count: Number(r.reviews_count || 12),
      tags: parseJsonField(r.tags_json, []),
      specs: parseJsonField(r.specs_json, {}),
      seo_keywords: parseJsonField(r.seo_keywords_json, []),
    }));
  },

  async upsertProduct(p: any): Promise<Product[]> {
    const pool = createMysqlPool();
    const id = Number(p.id || Date.now());
    const slug =
      p.slug ||
      String(p.name || 'solar-product')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');
    const permalink = p.permalink || `/product/${slug}/`;
    await pool.query(
      `INSERT INTO products (
        id, name, title, slug, permalink, url, sku, description, short_description,
        price, regular_price, sale_price, stock, manage_stock, stock_status,
        category_id, category_name, image_url, featured, warranty, rating, reviews_count,
        tags_json, specs_json, seo_keywords_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        name=VALUES(name), title=VALUES(title), slug=VALUES(slug), sku=VALUES(sku),
        description=VALUES(description), short_description=VALUES(short_description),
        price=VALUES(price), regular_price=VALUES(regular_price), sale_price=VALUES(sale_price),
        stock=VALUES(stock), stock_status=VALUES(stock_status),
        category_id=VALUES(category_id), category_name=VALUES(category_name),
        image_url=VALUES(image_url), featured=VALUES(featured), warranty=VALUES(warranty),
        tags_json=VALUES(tags_json), specs_json=VALUES(specs_json), seo_keywords_json=VALUES(seo_keywords_json)`,
      [
        id,
        p.name,
        p.title || p.name,
        slug,
        permalink,
        p.url || permalink,
        p.sku || `SH-${id}`,
        p.description || p.name,
        p.shortDescription || p.description || p.name,
        Number(p.price) || 0,
        Number(p.regular_price ?? p.price) || 0,
        p.sale_price ? Number(p.sale_price) : null,
        Number(p.stock ?? 20),
        p.manage_stock === false ? 0 : 1,
        Number(p.stock ?? 20) > 0 ? 'instock' : 'outofstock',
        Number(p.category_id || 20),
        p.category_name || 'Solar Panels',
        p.image_url || '/wp-content/uploads/2026/11/Horay-N-Type-Solar-Panels-1.png',
        p.featured ? 1 : 0,
        p.warranty || '5 Years Manufacturer Warranty',
        Number(p.rating ?? 5.0),
        Number(p.reviews_count ?? 12),
        JSON.stringify(p.tags || [p.category_name || 'Solar Panels']),
        JSON.stringify(p.specs || {}),
        JSON.stringify(p.seo_keywords || []),
      ]
    );
    return this.getProducts();
  },

  async updateProduct(id: number, p: any): Promise<Product[]> {
    const pool = createMysqlPool();
    await pool.query(
      `UPDATE products SET
        name = ?, title = ?, slug = ?, sku = ?, description = ?, short_description = ?,
        price = ?, regular_price = ?, sale_price = ?, stock = ?, stock_status = ?,
        category_id = ?, category_name = ?, image_url = ?, featured = ?, warranty = ?,
        specs_json = ?
       WHERE id = ?`,
      [
        p.name,
        p.title || p.name,
        p.slug,
        p.sku,
        p.description,
        p.shortDescription || p.description,
        Number(p.price),
        Number(p.regular_price ?? p.price),
        p.sale_price ? Number(p.sale_price) : null,
        Number(p.stock),
        Number(p.stock) > 0 ? 'instock' : 'outofstock',
        Number(p.category_id),
        p.category_name,
        p.image_url,
        p.featured ? 1 : 0,
        p.warranty || '5 Years Manufacturer Warranty',
        JSON.stringify(p.specs || {}),
        id,
      ]
    );
    return this.getProducts();
  },

  async deleteProduct(id: number): Promise<Product[]> {
    const pool = createMysqlPool();
    await pool.query('DELETE FROM products WHERE id = ?', [id]);
    return this.getProducts();
  },

  async getCategories(): Promise<Category[]> {
    const pool = createMysqlPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM categories ORDER BY count DESC, id ASC'
    );
    return rows.map((r) => ({
      id: Number(r.id),
      name: r.name,
      slug: r.slug,
      permalink: r.permalink,
      parent: Number(r.parent || 0),
      description: r.description,
      image_url: r.image_url,
      count: Number(r.count || 0),
      seo_keywords: parseJsonField(r.seo_keywords_json, []),
    }));
  },

  async upsertCategory(c: any): Promise<Category[]> {
    const pool = createMysqlPool();
    const id = Number(c.id || Date.now());
    const slug = c.slug || String(c.name).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await pool.query(
      `INSERT INTO categories (id, name, slug, permalink, parent, description, image_url, count, seo_keywords_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         name=VALUES(name), slug=VALUES(slug), description=VALUES(description),
         image_url=VALUES(image_url), count=VALUES(count), seo_keywords_json=VALUES(seo_keywords_json)`,
      [
        id,
        c.name,
        slug,
        c.permalink || `/product-category/${slug}/`,
        Number(c.parent || 0),
        c.description || '',
        c.image_url || '/wp-content/uploads/2026/11/Horay-N-Type-Solar-Panels-1.png',
        Number(c.count || 0),
        JSON.stringify(c.seo_keywords || []),
      ]
    );
    return this.getCategories();
  },

  async updateCategory(id: number, c: any): Promise<Category[]> {
    const pool = createMysqlPool();
    await pool.query(
      'UPDATE categories SET name = ?, slug = ?, description = ?, image_url = ? WHERE id = ?',
      [c.name, c.slug, c.description || '', c.image_url, id]
    );
    return this.getCategories();
  },

  async deleteCategory(id: number): Promise<Category[]> {
    const pool = createMysqlPool();
    await pool.query('DELETE FROM categories WHERE id = ?', [id]);
    return this.getCategories();
  },

  async getProjects(): Promise<Project[]> {
    const pool = createMysqlPool();
    const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM projects ORDER BY id DESC');
    return rows.map((r) => ({
      id: Number(r.id),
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
      gallery: parseJsonField(r.gallery_json, []),
      video_url: r.video_url || '',
      videos: parseJsonField(r.videos_json, []),
      seo_keywords: parseJsonField(r.seo_keywords_json, []),
      completion_date: r.completion_date,
      kplc_savings: r.kplc_savings,
      description: r.description,
      featured: Boolean(r.featured),
    }));
  },

  async upsertProject(proj: any): Promise<Project[]> {
    const pool = createMysqlPool();
    let id = Number(proj.id || 0);
    if (!id) {
      const [maxRows] = await pool.query<RowDataPacket[]>('SELECT COALESCE(MAX(id), 0) AS max_id FROM projects');
      id = Number(maxRows[0]?.max_id || 0) + 1;
    }
    const gallery = Array.isArray(proj.gallery) && proj.gallery.length > 0 ? proj.gallery : [proj.image_url];
    const videos = Array.isArray(proj.videos)
      ? proj.videos.filter(Boolean)
      : proj.video_url
      ? [proj.video_url]
      : [];
    const videoUrl = String(proj.video_url || videos[0] || '');
    const seoKeywords = Array.isArray(proj.seo_keywords) ? proj.seo_keywords : [];
    const slug = proj.slug || String(proj.title).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await pool.query(
      `INSERT INTO projects (
        id, title, slug, client, location, category, category_name,
        system_size, panels_count, inverter_specs, battery_specs,
        image_url, gallery_json, video_url, videos_json, seo_keywords_json,
        completion_date, kplc_savings, description, featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        title=VALUES(title), slug=VALUES(slug), client=VALUES(client), location=VALUES(location),
        category=VALUES(category), system_size=VALUES(system_size), panels_count=VALUES(panels_count),
        inverter_specs=VALUES(inverter_specs), battery_specs=VALUES(battery_specs),
        image_url=VALUES(image_url), gallery_json=VALUES(gallery_json), video_url=VALUES(video_url),
        videos_json=VALUES(videos_json), seo_keywords_json=VALUES(seo_keywords_json),
        completion_date=VALUES(completion_date), kplc_savings=VALUES(kplc_savings),
        description=VALUES(description), featured=VALUES(featured)`,
      [
        id,
        proj.title,
        slug,
        proj.client,
        proj.location,
        proj.category || 'residential',
        proj.category_name || 'Solar Installation',
        proj.system_size,
        proj.panels_count || '',
        proj.inverter_specs || '',
        proj.battery_specs || '',
        proj.image_url,
        JSON.stringify(gallery),
        videoUrl,
        JSON.stringify(videos),
        JSON.stringify(seoKeywords),
        proj.completion_date || '2026',
        proj.kplc_savings,
        proj.description,
        proj.featured ? 1 : 0,
      ]
    );
    return this.getProjects();
  },

  async updateProject(id: number, proj: any): Promise<Project[]> {
    const pool = createMysqlPool();
    const gallery = Array.isArray(proj.gallery) && proj.gallery.length > 0 ? proj.gallery : [proj.image_url];
    const videos = Array.isArray(proj.videos)
      ? proj.videos.filter(Boolean)
      : proj.video_url
      ? [proj.video_url]
      : [];
    const videoUrl = String(proj.video_url || videos[0] || '');
    const seoKeywords = Array.isArray(proj.seo_keywords) ? proj.seo_keywords : [];
    await pool.query(
      `UPDATE projects SET
        title = ?, slug = ?, client = ?, location = ?, category = ?,
        system_size = ?, panels_count = ?, inverter_specs = ?, battery_specs = ?,
        image_url = ?, gallery_json = ?, video_url = ?, videos_json = ?, seo_keywords_json = ?,
        completion_date = ?, kplc_savings = ?, description = ?, featured = ?
       WHERE id = ?`,
      [
        proj.title,
        proj.slug,
        proj.client,
        proj.location,
        proj.category,
        proj.system_size,
        proj.panels_count,
        proj.inverter_specs,
        proj.battery_specs,
        proj.image_url,
        JSON.stringify(gallery),
        videoUrl,
        JSON.stringify(videos),
        JSON.stringify(seoKeywords),
        proj.completion_date,
        proj.kplc_savings,
        proj.description,
        proj.featured ? 1 : 0,
        id,
      ]
    );
    return this.getProjects();
  },

  async deleteProject(id: number): Promise<Project[]> {
    const pool = createMysqlPool();
    await pool.query('DELETE FROM projects WHERE id = ?', [id]);
    return this.getProjects();
  },

  async getServices(): Promise<EPCService[]> {
    const pool = createMysqlPool();
    const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM services ORDER BY id ASC');
    return rows.map((r) => ({
      id: Number(r.id),
      title: r.title,
      slug: r.slug,
      category: r.category,
      short_description: r.short_description,
      description: r.description,
      icon_name: r.icon_name,
      image_url: r.image_url,
      features: parseJsonField(r.features_json, []),
      counties_served: parseJsonField(r.counties_json, []),
    }));
  },

  async getPartners(): Promise<Partner[]> {
    const pool = createMysqlPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM partners ORDER BY sort_order ASC, id ASC'
    );
    return rows.map((r) => ({
      id: Number(r.id),
      name: r.name,
      logo_url: r.logo_url,
      category: r.category,
      active: Boolean(r.active),
      sort_order: Number(r.sort_order),
    }));
  },

  async upsertPartner(p: any): Promise<Partner[]> {
    const pool = createMysqlPool();
    const id = Number(p.id || Date.now());
    await pool.query(
      `INSERT INTO partners (id, name, logo_url, category, active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         name=VALUES(name), logo_url=VALUES(logo_url), category=VALUES(category),
         active=VALUES(active), sort_order=VALUES(sort_order)`,
      [id, p.name, p.logo_url, p.category || 'all', p.active ? 1 : 0, Number(p.sort_order || 1)]
    );
    return this.getPartners();
  },

  async updatePartner(id: number, p: any): Promise<Partner[]> {
    const pool = createMysqlPool();
    await pool.query(
      'UPDATE partners SET name = ?, logo_url = ?, category = ?, active = ?, sort_order = ? WHERE id = ?',
      [p.name, p.logo_url, p.category, p.active ? 1 : 0, Number(p.sort_order || 1), id]
    );
    return this.getPartners();
  },

  async reorderPartners(items: any[]): Promise<Partner[]> {
    const pool = createMysqlPool();
    for (let i = 0; i < items.length; i++) {
      const p = items[i];
      await pool.query('UPDATE partners SET sort_order = ? WHERE id = ?', [
        Number(p.sort_order ?? i + 1),
        Number(p.id),
      ]);
    }
    return this.getPartners();
  },

  async deletePartner(id: number): Promise<Partner[]> {
    const pool = createMysqlPool();
    await pool.query('DELETE FROM partners WHERE id = ?', [id]);
    return this.getPartners();
  },

  async getReviews(): Promise<GoogleReview[]> {
    const pool = createMysqlPool();
    const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM reviews ORDER BY id ASC');
    return rows.map((r) => ({
      id: Number(r.id),
      author_name: r.author_name,
      author_photo: r.author_photo || '',
      rating: Number(r.rating),
      time_ago: r.time_ago,
      text: r.text,
      location: r.location,
      verified: Boolean(r.verified),
      reviewer_badge: r.reviewer_badge || '1 review',
      likes_count: Number(r.likes_count ?? 1),
      owner_reply: r.owner_reply || '',
      owner_reply_time: r.owner_reply_time || 'a week ago',
      keywords: parseJsonField(r.keywords_json, []),
      google_review_url: r.google_review_url || 'https://g.page/r/CVAYv1cTmiLaEAE/review',
    }));
  },

  async upsertReview(r: any): Promise<GoogleReview[]> {
    const pool = createMysqlPool();
    const id = Number(r.id || Date.now());
    await pool.query(
      `INSERT INTO reviews (
        id, author_name, author_photo, rating, time_ago, text, location, verified,
        reviewer_badge, likes_count, owner_reply, owner_reply_time, keywords_json, google_review_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        author_name=VALUES(author_name), author_photo=VALUES(author_photo), rating=VALUES(rating),
        time_ago=VALUES(time_ago), text=VALUES(text), location=VALUES(location), verified=VALUES(verified),
        reviewer_badge=VALUES(reviewer_badge), likes_count=VALUES(likes_count), owner_reply=VALUES(owner_reply),
        owner_reply_time=VALUES(owner_reply_time), keywords_json=VALUES(keywords_json), google_review_url=VALUES(google_review_url)`,
      [
        id,
        String(r.author_name || 'Verified Google Customer'),
        String(r.author_photo || ''),
        Number(r.rating || 5),
        String(r.time_ago || 'Just now'),
        String(r.text || ''),
        String(r.location || 'Kenya'),
        r.verified === false ? 0 : 1,
        String(r.reviewer_badge || '1 review'),
        Number(r.likes_count ?? 1),
        String(r.owner_reply || ''),
        String(r.owner_reply_time || 'a week ago'),
        JSON.stringify(Array.isArray(r.keywords) ? r.keywords : []),
        String(r.google_review_url || 'https://g.page/r/CVAYv1cTmiLaEAE/review'),
      ]
    );
    return this.getReviews();
  },

  async updateReview(id: number, r: any): Promise<GoogleReview[]> {
    const pool = createMysqlPool();
    await pool.query(
      `UPDATE reviews SET
        author_name = ?, author_photo = ?, rating = ?, time_ago = ?, text = ?,
        location = ?, verified = ?, reviewer_badge = ?, likes_count = ?,
        owner_reply = ?, owner_reply_time = ?, keywords_json = ?, google_review_url = ?
       WHERE id = ?`,
      [
        String(r.author_name || 'Verified Google Customer'),
        String(r.author_photo || ''),
        Number(r.rating || 5),
        String(r.time_ago || 'a week ago'),
        String(r.text || ''),
        String(r.location || 'Kenya'),
        r.verified === false ? 0 : 1,
        String(r.reviewer_badge || '1 review'),
        Number(r.likes_count ?? 1),
        String(r.owner_reply || ''),
        String(r.owner_reply_time || 'a week ago'),
        JSON.stringify(Array.isArray(r.keywords) ? r.keywords : []),
        String(r.google_review_url || 'https://g.page/r/CVAYv1cTmiLaEAE/review'),
        id,
      ]
    );
    return this.getReviews();
  },

  async deleteReview(id: number): Promise<GoogleReview[]> {
    const pool = createMysqlPool();
    await pool.query('DELETE FROM reviews WHERE id = ?', [id]);
    return this.getReviews();
  },

  async syncGoogleReviews(revs: any[]): Promise<GoogleReview[]> {
    const existing = await this.getReviews();
    for (let idx = 0; idx < revs.length; idx++) {
      const rev = revs[idx];
      const found = existing.find((e) => e.author_name.toLowerCase() === rev.author_name.toLowerCase());
      await this.upsertReview({ ...rev, id: found ? found.id : idx + 1 });
    }
    return this.getReviews();
  },

  async getArticles(): Promise<Article[]> {
    const pool = createMysqlPool();
    const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM articles ORDER BY id DESC');
    return rows.map((r) => ({
      id: Number(r.id),
      title: r.title,
      slug: r.slug,
      category: r.category,
      content: r.content,
      excerpt: r.excerpt,
      meta_description: r.meta_description,
      author: r.author,
      published_at: r.published_at,
      image_url: r.image_url,
      tags: parseJsonField(r.tags_json, []),
      read_time: r.read_time,
    }));
  },

  async upsertArticle(a: any): Promise<Article[]> {
    const pool = createMysqlPool();
    const id = Number(a.id || Date.now());
    const slug = a.slug || String(a.title).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await pool.query(
      `INSERT INTO articles (
        id, title, slug, category, content, excerpt, meta_description,
        author, published_at, image_url, tags_json, read_time
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        title=VALUES(title), slug=VALUES(slug), category=VALUES(category),
        content=VALUES(content), excerpt=VALUES(excerpt), meta_description=VALUES(meta_description),
        author=VALUES(author), image_url=VALUES(image_url), tags_json=VALUES(tags_json), read_time=VALUES(read_time)`,
      [
        id,
        a.title,
        slug,
        a.category || 'Solar Guides & Insights',
        a.content,
        a.excerpt,
        a.meta_description || a.excerpt,
        a.author || 'Shantis Designs Engineering Team',
        a.published_at || new Date().toISOString().split('T')[0],
        a.image_url || '/wp-content/uploads/2026/11/Horay-N-Type-Solar-Panels-1.png',
        JSON.stringify(a.tags || []),
        a.read_time || '5 min read',
      ]
    );
    return this.getArticles();
  },

  async updateArticle(id: number, a: any): Promise<Article[]> {
    const pool = createMysqlPool();
    await pool.query(
      `UPDATE articles SET
        title = ?, slug = ?, category = ?, content = ?, excerpt = ?, meta_description = ?,
        author = ?, image_url = ?, tags_json = ?, read_time = ?
       WHERE id = ?`,
      [
        a.title,
        a.slug,
        a.category,
        a.content,
        a.excerpt,
        a.meta_description,
        a.author,
        a.image_url,
        JSON.stringify(a.tags || []),
        a.read_time,
        id,
      ]
    );
    return this.getArticles();
  },

  async deleteArticle(id: number): Promise<Article[]> {
    const pool = createMysqlPool();
    await pool.query('DELETE FROM articles WHERE id = ?', [id]);
    return this.getArticles();
  },

  async getOrders(): Promise<Order[]> {
    const pool = createMysqlPool();
    const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM orders ORDER BY id DESC');
    return rows.map((r) => ({
      id: Number(r.id),
      order_number: r.order_number,
      customer_name: r.customer_name,
      customer_phone: r.customer_phone,
      customer_email: r.customer_email,
      customer_location: r.customer_location,
      items: parseJsonField(r.items_json, []),
      total: Number(r.total),
      payment_method: r.payment_method,
      status: r.status,
      mpesa_receipt: r.mpesa_receipt || undefined,
      checkout_request_id: r.checkout_request_id || undefined,
      created_at: r.created_at,
    }));
  },

  async createOrder(order: any) {
    const pool = createMysqlPool();
    const id = Number(order.id || Date.now());
    const orderNumber =
      order.order_number || `SH-${new Date().getFullYear()}-${String(id).slice(-4)}`;
    const createdAt =
      order.created_at || new Date().toISOString().replace('T', ' ').slice(0, 16);
    const items = Array.isArray(order.items) ? order.items : [];

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query(
        `INSERT INTO orders (
          id, order_number, customer_name, customer_phone, customer_email,
          customer_location, items_json, total, payment_method, status, mpesa_receipt, checkout_request_id, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          orderNumber,
          String(order.customer_name || 'Customer').slice(0, 120),
          String(order.customer_phone || '').slice(0, 40),
          String(order.customer_email || '').slice(0, 120),
          String(order.customer_location || 'Nairobi, Kenya').slice(0, 250),
          JSON.stringify(items),
          Number(order.total) || 0,
          String(order.payment_method || 'whatsapp'),
          String(order.status || 'pending'),
          order.mpesa_receipt || null,
          order.checkout_request_id || '',
          createdAt,
        ]
      );

      for (const item of items) {
        if (item.product_id && item.quantity) {
          await conn.query(
            `UPDATE products
             SET stock = GREATEST(0, stock - ?),
                 stock_status = CASE WHEN (stock - ?) <= 0 THEN 'outofstock' ELSE 'instock' END
             WHERE id = ?`,
            [Number(item.quantity), Number(item.quantity), Number(item.product_id)]
          );
        }
      }
      await conn.commit();
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }

    return {
      id,
      order_number: orderNumber,
      created_at: createdAt,
      orders: await this.getOrders(),
      products: await this.getProducts(),
    };
  },

  async updateOrderStatus(id: number, status: string, mpesaReceipt?: string | null): Promise<Order[]> {
    const pool = createMysqlPool();
    if (mpesaReceipt) {
      await pool.query('UPDATE orders SET status = ?, mpesa_receipt = ? WHERE id = ?', [
        status,
        mpesaReceipt,
        id,
      ]);
    } else {
      await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
    }
    return this.getOrders();
  },

  async updateOrderByCheckoutId(checkoutRequestId: string, status: string, mpesaReceipt?: string | null) {
    const pool = createMysqlPool();
    await pool.query(
      'UPDATE orders SET status = ?, mpesa_receipt = COALESCE(?, mpesa_receipt) WHERE checkout_request_id = ?',
      [status, mpesaReceipt || null, checkoutRequestId]
    );
  },

  async updateOrderByNumber(orderNumber: string, status: string, mpesaReceipt?: string | null) {
    const pool = createMysqlPool();
    await pool.query(
      'UPDATE orders SET status = ?, mpesa_receipt = COALESCE(?, mpesa_receipt) WHERE order_number = ?',
      [status, mpesaReceipt || null, orderNumber]
    );
  },

  async getLeads(): Promise<WhatsAppLead[]> {
    const pool = createMysqlPool();
    const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM whatsapp_leads ORDER BY id DESC');
    return rows.map((r) => ({
      id: Number(r.id),
      product_id: r.product_id ? Number(r.product_id) : undefined,
      product_name: r.product_name,
      phone_number: r.phone_number,
      total_value: Number(r.total_value),
      timestamp: r.timestamp,
      status: r.status,
      notes: r.notes || undefined,
      source: r.source,
    }));
  },

  async createLead(lead: any) {
    const pool = createMysqlPool();
    const id = Date.now();
    const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 16);
    await pool.query(
      `INSERT INTO whatsapp_leads (
        id, product_id, product_name, phone_number, total_value, timestamp, status, notes, source
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        lead.product_id || null,
        String(lead.product_name || 'General Solar Inquiry').slice(0, 300),
        String(lead.phone_number || '+254').slice(0, 40),
        Number(lead.total_value) || 0,
        timestamp,
        lead.status || 'new',
        String(lead.notes || '').slice(0, 500),
        lead.source || 'whatsapp_button',
      ]
    );
    return { id, timestamp, leads: await this.getLeads() };
  },

  async updateLeadStatus(id: number, status: string): Promise<WhatsAppLead[]> {
    const pool = createMysqlPool();
    await pool.query('UPDATE whatsapp_leads SET status = ? WHERE id = ?', [status, id]);
    return this.getLeads();
  },

  async getMediaList(): Promise<MediaItem[]> {
    const pool = createMysqlPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, name, source_url, mime_type, size_label, dimensions, uploaded_at, (binary_data IS NOT NULL) AS cached_in_db FROM media_assets ORDER BY uploaded_at DESC, id ASC'
    );
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      url: r.source_url,
      mime_type: r.mime_type || 'image/jpeg',
      size: r.size_label,
      dimensions: r.dimensions,
      uploaded_at: r.uploaded_at,
    }));
  },

  async getMediaByIdOrSlug(idOrSlug: string) {
    const pool = createMysqlPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM media_assets WHERE id = ? OR slug = ? LIMIT 1',
      [idOrSlug, idOrSlug]
    );
    return rows[0] || null;
  },

  async upsertMedia(m: any): Promise<MediaItem[]> {
    const pool = createMysqlPool();
    const id = m.id || `media-${Date.now()}`;
    const slug = String(m.name || id).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await pool.query(
      `INSERT INTO media_assets (id, slug, name, source_url, mime_type, size_label, dimensions, entity_type, uploaded_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'custom', ?)
       ON DUPLICATE KEY UPDATE
         name=VALUES(name), source_url=VALUES(source_url), mime_type=VALUES(mime_type),
         size_label=VALUES(size_label), dimensions=VALUES(dimensions)`,
      [
        id,
        slug,
        m.name,
        m.url,
        m.mime_type || 'image/jpeg',
        m.size || '240 KB',
        m.dimensions || '800 x 800 px',
        m.uploaded_at || new Date().toISOString().split('T')[0],
      ]
    );
    return this.getMediaList();
  },

  async deleteMedia(id: string): Promise<MediaItem[]> {
    const pool = createMysqlPool();
    await pool.query('DELETE FROM media_assets WHERE id = ?', [id]);
    return this.getMediaList();
  },

  async getSetting(key: string): Promise<any | null> {
    const pool = createMysqlPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT value_json FROM site_settings WHERE setting_key = ?',
      [key]
    );
    if (!rows[0]?.value_json) return null;
    return parseJsonField(rows[0].value_json, null);
  },

  async saveSetting(key: string, value: any): Promise<void> {
    const pool = createMysqlPool();
    await pool.query(
      `INSERT INTO site_settings (setting_key, value_json, updated_at)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE value_json=VALUES(value_json), updated_at=VALUES(updated_at)`,
      [key, JSON.stringify(value), new Date().toISOString()]
    );
  },

  async getAboutData(): Promise<AboutData> {
    const saved = await this.getSetting('about_data');
    return saved || INITIAL_ABOUT_DATA;
  },

  async getHomepageConfig(): Promise<HomepageConfig> {
    const saved = await this.getSetting('homepage_config');
    return saved || DEFAULT_HOMEPAGE_CONFIG;
  },

  async verifyUserCredentials(email: string, password: string): Promise<any | null> {
    const pool = createMysqlPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1',
      [email.trim()]
    );
    const user = rows[0];
    if (!user) return null;
    if (!verifyScryptSecret(password, user.password_hash, user.salt)) return null;
    return user;
  },

  async verifyUserTotp(userId: string | number, code: string): Promise<boolean> {
    const user = await this.getUserById(userId);
    if (!user) return false;
    const cleanCode = String(code || '').trim();
    if (user.google_totp_enabled && user.google_totp_secret) {
      if (verifyGoogleTotp(user.google_totp_secret, cleanCode)) return true;
    }
    return verifyScryptSecret(cleanCode, user.totp_code, user.salt);
  },

  async getUserById(userId: string | number): Promise<any | null> {
    const pool = createMysqlPool();
    const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM users WHERE id = ? LIMIT 1', [
      Number(userId),
    ]);
    return rows[0] || null;
  },

  async getUsersSummary() {
    const pool = createMysqlPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, email, role, name, google_totp_enabled, created_at FROM users ORDER BY id ASC'
    );
    return rows.map((u) => ({
      id: String(u.id),
      email: u.email,
      role: u.role === 'super_admin' ? 'Super Admin' : u.role,
      name: u.name,
      google_totp_enabled: Boolean(u.google_totp_enabled),
      created_at: u.created_at,
    }));
  },

  async createUser(params: { email: string; name: string; role: string; password: string; totpCode?: string }) {
    const pool = createMysqlPool();
    const salt = crypto.randomBytes(16).toString('hex');
    const pwHash = hashWithRandomSalt(params.password.trim());
    const totpHash = hashWithRandomSalt((params.totpCode || '254880').trim());
    await pool.query(
      `INSERT INTO users (email, password_hash, salt, role, name, totp_code, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        params.email.trim().toLowerCase(),
        pwHash,
        salt,
        params.role || 'admin',
        params.name.trim(),
        totpHash,
        new Date().toISOString(),
      ]
    );
    return this.getUsersSummary();
  },

  async updateUser(
    id: string | number,
    updates: {
      email?: string;
      name?: string;
      role?: string;
      password?: string;
      totpCode?: string;
      google_totp_secret?: string;
      google_totp_enabled?: boolean;
    }
  ) {
    const pool = createMysqlPool();
    const existing = await this.getUserById(id);
    if (!existing) return null;

    const nextEmail = updates.email ? updates.email.trim().toLowerCase() : existing.email;
    const nextName = updates.name ? updates.name.trim() : existing.name;
    const nextRole = updates.role ? updates.role.trim() : existing.role;
    const nextPw = updates.password ? hashWithRandomSalt(updates.password.trim()) : existing.password_hash;
    const nextTotp = updates.totpCode ? hashWithRandomSalt(updates.totpCode.trim()) : existing.totp_code;
    const nextSecret =
      updates.google_totp_secret !== undefined ? updates.google_totp_secret : existing.google_totp_secret || '';
    const nextEnabled =
      updates.google_totp_enabled !== undefined
        ? updates.google_totp_enabled
          ? 1
          : 0
        : existing.google_totp_enabled
        ? 1
        : 0;

    await pool.query(
      `UPDATE users SET email = ?, name = ?, role = ?, password_hash = ?, totp_code = ?, google_totp_secret = ?, google_totp_enabled = ? WHERE id = ?`,
      [nextEmail, nextName, nextRole, nextPw, nextTotp, nextSecret, nextEnabled, Number(id)]
    );
    return {
      id: String(id),
      email: nextEmail,
      name: nextName,
      role: nextRole,
      users: await this.getUsersSummary(),
    };
  },

  async deleteUser(id: string | number) {
    const pool = createMysqlPool();
    await pool.query('DELETE FROM sessions WHERE user_id = ?', [Number(id)]);
    await pool.query('DELETE FROM users WHERE id = ?', [Number(id)]);
    return this.getUsersSummary();
  },

  async updateUserPassword(email: string, newPassword: string, newTotpCode?: string) {
    const pool = createMysqlPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1',
      [email.trim()]
    );
    const user = rows[0];
    if (!user) return null;
    const pwHash = hashWithRandomSalt(newPassword.trim());
    const totpHash = newTotpCode ? hashWithRandomSalt(newTotpCode.trim()) : user.totp_code;
    await pool.query('UPDATE users SET password_hash = ?, totp_code = ? WHERE id = ?', [
      pwHash,
      totpHash,
      user.id,
    ]);
    return { email: user.email, updated_at: new Date().toISOString() };
  },

  async createSession(s: {
    token: string;
    userId: string;
    email: string;
    role: string;
    name: string;
    expiresAt: number;
    ipAddress?: string;
  }) {
    const pool = createMysqlPool();
    await pool.query(
      `INSERT INTO sessions (token, user_id, email, role, name, two_factor_verified, expires_at, ip_address, created_at)
       VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?)`,
      [s.token, Number(s.userId), s.email, s.role, s.name, s.expiresAt, s.ipAddress || '', new Date().toISOString()]
    );
  },

  async getSession(token: string, verifiedOnly: boolean): Promise<any | null> {
    const pool = createMysqlPool();
    const sql = verifiedOnly
      ? 'SELECT * FROM sessions WHERE token = ? AND two_factor_verified = 1 LIMIT 1'
      : 'SELECT * FROM sessions WHERE token = ? LIMIT 1';
    const [rows] = await pool.query<RowDataPacket[]>(sql, [token]);
    return rows[0] || null;
  },

  async verifySession2FA(token: string) {
    const pool = createMysqlPool();
    await pool.query('UPDATE sessions SET two_factor_verified = 1 WHERE token = ?', [token]);
  },

  async deleteSession(token: string) {
    const pool = createMysqlPool();
    await pool.query('DELETE FROM sessions WHERE token = ?', [token]);
  },

  async logAudit(actor: string, action: string, details: string, ipAddress?: string) {
    const pool = createMysqlPool();
    await pool.query(
      'INSERT INTO audit_logs (actor, action, details, ip_address, created_at) VALUES (?, ?, ?, ?, ?)',
      [actor, action, details, ipAddress || '127.0.0.1', new Date().toISOString()]
    );
  },

  async getAuditLogs() {
    const pool = createMysqlPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM audit_logs ORDER BY id DESC LIMIT 100'
    );
    return rows;
  },

  async logWebhook(provider: string, eventType: string, signature: string, payloadJson: string, verified: boolean) {
    const pool = createMysqlPool();
    await pool.query(
      'INSERT INTO webhooks_log (provider, event_type, signature, payload_json, verified, processed_at) VALUES (?, ?, ?, ?, ?, ?)',
      [provider, eventType, signature, payloadJson, verified ? 1 : 0, new Date().toISOString()]
    );
  },

  async saveConsent(consentId: string, analytics: boolean, marketing: boolean, ipHash: string, userAgent: string) {
    const pool = createMysqlPool();
    await pool.query(
      'INSERT INTO cookie_consents (consent_id, analytics, marketing, ip_hash, user_agent, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [consentId, analytics ? 1 : 0, marketing ? 1 : 0, ipHash, userAgent, new Date().toISOString()]
    );
  },

  async getMpesaCredentials(includeRuntimeSecrets = false) {
    const pool = createMysqlPool();
    const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM mpesa_api_credentials WHERE id = 1 LIMIT 1');
    const row = rows[0] || {};
    const runtimeKey = (row.consumer_key_enc ? decryptVaultSecret(row.consumer_key_enc) : '') || process.env.MPESA_CONSUMER_KEY || '';
    const runtimeSecret = (row.consumer_secret_enc ? decryptVaultSecret(row.consumer_secret_enc) : '') || process.env.MPESA_CONSUMER_SECRET || '';
    const runtimePasskey = (row.passkey_enc ? decryptVaultSecret(row.passkey_enc) : '') || process.env.MPESA_PASSKEY || '';
    const hasKeys = Boolean(runtimeKey && runtimeSecret && runtimePasskey);

    const summary: any = {
      shortcode: row.shortcode || process.env.MPESA_SHORTCODE || '4108955',
      environment: row.environment || process.env.MPESA_ENV || 'production',
      callback_url: row.callback_url || 'https://shantisdesigns.co.ke/api/payments/mpesa/callback',
      consumer_key_masked: row.consumer_key_masked || (runtimeKey ? maskSecretValue(runtimeKey) : ''),
      consumer_secret_masked: row.consumer_secret_masked || (runtimeSecret ? maskSecretValue(runtimeSecret) : ''),
      passkey_masked: row.passkey_masked || (runtimePasskey ? maskSecretValue(runtimePasskey) : ''),
      has_keys: hasKeys,
      updated_at: row.updated_at || new Date().toISOString(),
    };

    if (includeRuntimeSecrets) {
      summary.runtime_consumer_key = runtimeKey;
      summary.runtime_consumer_secret = runtimeSecret;
      summary.runtime_passkey = runtimePasskey;
    }
    return summary;
  },

  async saveMpesaCredentials(params: {
    shortcode?: string;
    environment?: string;
    callbackUrl?: string;
    consumerKey?: string;
    consumerSecret?: string;
    passkey?: string;
    initiatorPassword?: string;
  }) {
    const pool = createMysqlPool();
    const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM mpesa_api_credentials WHERE id = 1 LIMIT 1');
    const existing = rows[0] || {};
    const salt = existing.salt || crypto.randomBytes(16).toString('hex');

    const nextKeyMasked = params.consumerKey ? maskSecretValue(params.consumerKey) : existing.consumer_key_masked || '';
    const nextKeyHash = params.consumerKey ? hashWithSalt(params.consumerKey, salt) : existing.consumer_key_hash || '';
    const nextKeyEnc = params.consumerKey ? encryptVaultSecret(params.consumerKey) : existing.consumer_key_enc || '';

    const nextSecretMasked = params.consumerSecret ? maskSecretValue(params.consumerSecret) : existing.consumer_secret_masked || '';
    const nextSecretHash = params.consumerSecret ? hashWithSalt(params.consumerSecret, salt) : existing.consumer_secret_hash || '';
    const nextSecretEnc = params.consumerSecret ? encryptVaultSecret(params.consumerSecret) : existing.consumer_secret_enc || '';

    const nextPassMasked = params.passkey ? maskSecretValue(params.passkey) : existing.passkey_masked || '';
    const nextPassHash = params.passkey ? hashWithSalt(params.passkey, salt) : existing.passkey_hash || '';
    const nextPassEnc = params.passkey ? encryptVaultSecret(params.passkey) : existing.passkey_enc || '';

    const nextInitHash = params.initiatorPassword ? hashWithSalt(params.initiatorPassword, salt) : existing.initiator_password_hash || '';
    const nextInitEnc = params.initiatorPassword ? encryptVaultSecret(params.initiatorPassword) : existing.initiator_password_enc || '';

    await pool.query(
      `INSERT INTO mpesa_api_credentials (
        id, shortcode, environment, callback_url,
        consumer_key_masked, consumer_key_hash, consumer_key_enc,
        consumer_secret_masked, consumer_secret_hash, consumer_secret_enc,
        passkey_masked, passkey_hash, passkey_enc,
        initiator_password_hash, initiator_password_enc, salt, updated_at
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        shortcode=VALUES(shortcode), environment=VALUES(environment), callback_url=VALUES(callback_url),
        consumer_key_masked=VALUES(consumer_key_masked), consumer_key_hash=VALUES(consumer_key_hash), consumer_key_enc=VALUES(consumer_key_enc),
        consumer_secret_masked=VALUES(consumer_secret_masked), consumer_secret_hash=VALUES(consumer_secret_hash), consumer_secret_enc=VALUES(consumer_secret_enc),
        passkey_masked=VALUES(passkey_masked), passkey_hash=VALUES(passkey_hash), passkey_enc=VALUES(passkey_enc),
        initiator_password_hash=VALUES(initiator_password_hash), initiator_password_enc=VALUES(initiator_password_enc),
        salt=VALUES(salt), updated_at=VALUES(updated_at)`,
      [
        params.shortcode || existing.shortcode || '4108955',
        params.environment || existing.environment || 'production',
        params.callbackUrl || existing.callback_url || 'https://shantisdesigns.co.ke/api/payments/mpesa/callback',
        nextKeyMasked,
        nextKeyHash,
        nextKeyEnc,
        nextSecretMasked,
        nextSecretHash,
        nextSecretEnc,
        nextPassMasked,
        nextPassHash,
        nextPassEnc,
        nextInitHash,
        nextInitEnc,
        salt,
        new Date().toISOString(),
      ]
    );
    return this.getMpesaCredentials(false);
  },

  async getMpesaTransaction(checkoutRequestId: string): Promise<any | null> {
    const pool = createMysqlPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM mpesa_transactions WHERE checkout_request_id = ? LIMIT 1',
      [checkoutRequestId]
    );
    return rows[0] || null;
  },

  async upsertMpesaTransaction(tx: {
    checkoutRequestId: string;
    merchantRequestId?: string;
    orderNumber?: string;
    phone?: string;
    amount?: number;
    status?: string;
    resultCode?: string;
    resultDesc?: string;
    mpesaReceipt?: string;
  }) {
    const pool = createMysqlPool();
    const existing = await this.getMpesaTransaction(tx.checkoutRequestId);
    const now = new Date().toISOString();
    if (existing) {
      await pool.query(
        `UPDATE mpesa_transactions SET
          merchant_request_id = ?, order_number = ?, phone = ?, amount = ?,
          status = ?, result_code = ?, result_desc = ?, mpesa_receipt = ?, updated_at = ?
         WHERE checkout_request_id = ?`,
        [
          tx.merchantRequestId ?? existing.merchant_request_id,
          tx.orderNumber ?? existing.order_number,
          tx.phone ?? existing.phone,
          tx.amount ?? existing.amount,
          tx.status ?? existing.status,
          tx.resultCode ?? existing.result_code,
          tx.resultDesc ?? existing.result_desc,
          tx.mpesaReceipt ?? existing.mpesa_receipt,
          now,
          tx.checkoutRequestId,
        ]
      );
    } else {
      await pool.query(
        `INSERT INTO mpesa_transactions (
          checkout_request_id, merchant_request_id, order_number, phone, amount,
          status, result_code, result_desc, mpesa_receipt, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          tx.checkoutRequestId,
          tx.merchantRequestId || '',
          tx.orderNumber || '',
          tx.phone || '',
          Number(tx.amount || 0),
          tx.status || 'pending',
          tx.resultCode || '',
          tx.resultDesc || '',
          tx.mpesaReceipt || '',
          now,
          now,
        ]
      );
    }
  },

  async recordAnalyticsEvent(evt: {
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
    const pool = createMysqlPool();
    await pool.query(
      `INSERT INTO site_analytics_events (
        event_type, path, label, search_query, product_id, product_name,
        referrer, session_id, device_type, ip_hash, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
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
        new Date().toISOString(),
      ]
    );
  },

  async getAnalyticsConfig(): Promise<{
    ga4_measurement_id: string;
    gsc_verification_code: string;
    tracking_enabled: boolean;
  }> {
    const pool = createMysqlPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT value_json FROM site_settings WHERE setting_key = 'analytics_config' LIMIT 1"
    );
    const parsed = parseJsonField<any>(rows[0]?.value_json, {});
    return {
      ga4_measurement_id: String(parsed?.ga4_measurement_id || ''),
      gsc_verification_code: String(parsed?.gsc_verification_code || ''),
      tracking_enabled: parsed?.tracking_enabled !== false,
    };
  },

  async saveAnalyticsConfig(cfg: {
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
    await this.saveSetting('analytics_config', clean);
    return clean;
  },

  async getAnalyticsSummary(days = 30) {
    const pool = createMysqlPool();
    const safeDays = Math.min(Math.max(Number(days) || 30, 1), 365);
    const sinceIso = new Date(Date.now() - safeDays * 86400 * 1000).toISOString();

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, event_type, path, label, search_query, product_id, product_name, session_id, device_type, created_at
       FROM site_analytics_events
       WHERE created_at >= ?
       ORDER BY id DESC
       LIMIT 25000`,
      [sinceIso]
    );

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
