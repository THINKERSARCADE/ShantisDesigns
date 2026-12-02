export interface SiteAnalyticsConfig {
  ga4_measurement_id: string;
  gsc_verification_code: string;
  tracking_enabled: boolean;
}

export interface SiteAnalyticsSummary {
  rangeDays: number;
  totals: {
    pageViews: number;
    uniqueVisitors: number;
    clicks: number;
    productViews: number;
    productSearches: number;
    addToCart: number;
    ctaClicks: number;
  };
  dailyTrend: Array<{
    date: string;
    views: number;
    clicks: number;
    searches: number;
  }>;
  topPages: Array<{
    path: string;
    label: string;
    views: number;
    clicks: number;
  }>;
  topSearches: Array<{
    query: string;
    count: number;
    lastSearched: string;
  }>;
  topProducts: Array<{
    productId: number;
    productName: string;
    views: number;
    cartAdds: number;
  }>;
  devices: Array<{
    device: string;
    count: number;
    percent: number;
  }>;
  recentEvents: Array<{
    id: number;
    eventType: string;
    path: string;
    label: string;
    searchQuery: string;
    productName: string;
    deviceType: string;
    createdAt: string;
  }>;
}

declare global {
  interface Window {
    dataLayer?: any[];
    gtag?: (...args: any[]) => void;
  }
}

const SESSION_KEY = 'shantis_site_session_id';

let trackingEnabled = true;
let ga4LoadedId = '';
let lastPageKey = '';
let lastPageTs = 0;
let lastSearchKey = '';
let lastSearchTs = 0;

function getSessionId(): string {
  try {
    let sid = sessionStorage.getItem(SESSION_KEY);
    if (!sid) {
      sid = `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  } catch {
    return 's_anon';
  }
}

function getDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 768) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

function injectGa4Script(measurementId: string) {
  if (!measurementId || ga4LoadedId === measurementId || typeof document === 'undefined') return;
  if (!/^(G-[A-Z0-9]{6,16}|AW-[0-9]{6,14}|GT-[A-Z0-9]{6,16})$/i.test(measurementId)) return;

  ga4LoadedId = measurementId;
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, { send_page_view: false });
}

function injectGscMeta(verificationCode: string) {
  if (!verificationCode || typeof document === 'undefined') return;
  let meta = document.querySelector('meta[name="google-site-verification"]') as HTMLMetaElement | null;
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'google-site-verification';
    document.head.appendChild(meta);
  }
  meta.content = verificationCode;
}

function sendEvent(payload: {
  eventType: 'page_view' | 'page_click' | 'product_view' | 'product_search' | 'add_to_cart' | 'cta_click';
  path?: string;
  label?: string;
  searchQuery?: string;
  productId?: number;
  productName?: string;
}) {
  if (!trackingEnabled || typeof window === 'undefined') return;

  const body = JSON.stringify({
    ...payload,
    path: payload.path || window.location.pathname || '/',
    referrer: document.referrer || '',
    sessionId: getSessionId(),
    deviceType: getDeviceType(),
  });

  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: 'application/json' });
      navigator.sendBeacon('/api/analytics/event', blob);
      return;
    }
  } catch {
    // Fall back to fetch
  }

  fetch('/api/analytics/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => {
    // Never block UX on analytics error
  });
}

export const AnalyticsService = {
  async init(): Promise<SiteAnalyticsConfig> {
    try {
      const res = await fetch('/api/analytics/config');
      if (res.ok) {
        const data = await res.json();
        const cfg: SiteAnalyticsConfig = data.config || {
          ga4_measurement_id: '',
          gsc_verification_code: '',
          tracking_enabled: true,
        };
        trackingEnabled = cfg.tracking_enabled !== false;
        if (cfg.ga4_measurement_id && trackingEnabled) {
          injectGa4Script(cfg.ga4_measurement_id);
        }
        if (cfg.gsc_verification_code) {
          injectGscMeta(cfg.gsc_verification_code);
        }
        return cfg;
      }
    } catch {
      // keep defaults
    }
    return { ga4_measurement_id: '', gsc_verification_code: '', tracking_enabled: true };
  },

  trackPageView(path: string, label: string) {
    const now = Date.now();
    const key = `${path}|${label}`;
    if (key === lastPageKey && now - lastPageTs < 1500) return;
    lastPageKey = key;
    lastPageTs = now;

    sendEvent({ eventType: 'page_view', path, label });
    if (window.gtag && ga4LoadedId) {
      window.gtag('event', 'page_view', { page_path: path, page_title: label });
    }
  },

  trackPageClick(label: string, path?: string) {
    sendEvent({ eventType: 'page_click', path: path || window.location.pathname || '/', label });
    if (window.gtag && ga4LoadedId) {
      window.gtag('event', 'select_content', { content_type: 'navigation', item_id: label });
    }
  },

  trackProductView(product: { id: number; name: string; slug?: string; price?: number }) {
    const path = product.slug ? `/product/${product.slug}/` : window.location.pathname;
    sendEvent({
      eventType: 'product_view',
      path,
      label: product.name,
      productId: product.id,
      productName: product.name,
    });
    if (window.gtag && ga4LoadedId) {
      window.gtag('event', 'view_item', {
        currency: 'KES',
        value: product.price || 0,
        items: [{ item_id: String(product.id), item_name: product.name }],
      });
    }
  },

  trackSearch(query: string, sourcePath?: string) {
    const cleaned = query.trim();
    if (cleaned.length < 2) return;
    const now = Date.now();
    const lower = cleaned.toLowerCase();
    if (lower === lastSearchKey && now - lastSearchTs < 4000) return;
    lastSearchKey = lower;
    lastSearchTs = now;

    sendEvent({
      eventType: 'product_search',
      path: sourcePath || window.location.pathname || '/shop/',
      label: `Search: ${cleaned}`,
      searchQuery: cleaned,
    });
    if (window.gtag && ga4LoadedId) {
      window.gtag('event', 'search', { search_term: cleaned });
    }
  },

  trackAddToCart(product: { id: number; name: string; price?: number }) {
    sendEvent({
      eventType: 'add_to_cart',
      path: window.location.pathname || '/shop/',
      label: `Add to Cart: ${product.name}`,
      productId: product.id,
      productName: product.name,
    });
    if (window.gtag && ga4LoadedId) {
      window.gtag('event', 'add_to_cart', {
        currency: 'KES',
        value: product.price || 0,
        items: [{ item_id: String(product.id), item_name: product.name }],
      });
    }
  },

  trackCtaClick(label: string, path?: string) {
    sendEvent({
      eventType: 'cta_click',
      path: path || window.location.pathname || '/',
      label,
    });
    if (window.gtag && ga4LoadedId) {
      window.gtag('event', 'generate_lead', { event_label: label });
    }
  },
};
