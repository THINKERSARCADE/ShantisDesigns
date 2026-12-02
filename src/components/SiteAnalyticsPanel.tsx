import React, { useState, useEffect, useCallback } from 'react';
import {
  Activity,
  BarChart3,
  Eye,
  MousePointerClick,
  Search,
  ShoppingCart,
  Users,
  Smartphone,
  Monitor,
  Tablet,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Globe,
  ShieldCheck,
  TrendingUp,
  Package,
  Clock,
} from 'lucide-react';
import { SiteAnalyticsConfig, SiteAnalyticsSummary } from '../services/analytics';

function getAdminAuthHeaders(): Record<string, string> {
  const token =
    typeof sessionStorage !== 'undefined'
      ? sessionStorage.getItem('shantis_sql_session_token') || ''
      : '';
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export const SiteAnalyticsPanel: React.FC = () => {
  const [days, setDays] = useState<7 | 30 | 90>(30);
  const [summary, setSummary] = useState<SiteAnalyticsSummary | null>(null);
  const [config, setConfig] = useState<SiteAnalyticsConfig>({
    ga4_measurement_id: '',
    gsc_verification_code: '',
    tracking_enabled: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');

  const loadAnalytics = useCallback(async (selectedDays: number) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/analytics/summary?days=${selectedDays}`, {
        headers: getAdminAuthHeaders(),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to load Site Analytics data.');
      }
      setSummary(data.summary);
      if (data.config) {
        setConfig({
          ga4_measurement_id: data.config.ga4_measurement_id || '',
          gsc_verification_code: data.config.gsc_verification_code || '',
          tracking_enabled: data.config.tracking_enabled !== false,
        });
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics(days);
  }, [days, loadAnalytics]);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage('');
    setError('');
    try {
      const res = await fetch('/api/analytics/config', {
        method: 'PUT',
        headers: getAdminAuthHeaders(),
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save analytics configuration.');
      }
      setConfig(data.config);
      setSaveMessage('Analytics & Google Site Kit settings saved to SQL database.');
      setTimeout(() => setSaveMessage(''), 4000);
    } catch (err: any) {
      setError(err?.message || 'Could not save settings.');
    } finally {
      setSaving(false);
    }
  };

  const totals = summary?.totals || {
    pageViews: 0,
    uniqueVisitors: 0,
    clicks: 0,
    productViews: 0,
    productSearches: 0,
    addToCart: 0,
    ctaClicks: 0,
  };

  const trend = summary?.dailyTrend || [];
  const maxDaily = Math.max(1, ...trend.map((d) => d.views + d.clicks + d.searches));

  const formatEventBadge = (type: string) => {
    switch (type) {
      case 'page_view':
        return { label: 'Page View', cls: 'bg-sky-50 text-sky-700 border-sky-200' };
      case 'page_click':
        return { label: 'Page Click', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
      case 'product_view':
        return { label: 'Product View', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
      case 'product_search':
        return { label: 'Product Search', cls: 'bg-amber-50 text-amber-800 border-amber-200' };
      case 'add_to_cart':
        return { label: 'Add to Cart', cls: 'bg-orange-50 text-orange-700 border-orange-200' };
      case 'cta_click':
        return { label: 'Quote / CTA', cls: 'bg-purple-50 text-purple-700 border-purple-200' };
      default:
        return { label: type, cls: 'bg-slate-100 text-slate-700 border-slate-200' };
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-[#238B3D] flex items-center justify-center">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Site Analytics & Google Site Kit Connector
              </h2>
              <p className="text-xs text-slate-500">
                Real-time first-party tracking stored in MySQL/SQLite: page views, clicks, product searches, cart actions & optional Google Analytics 4 / Search Console.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
            {([7, 30, 90] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDays(d)}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  days === d
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Last {d} Days
              </button>
            ))}
          </div>
          <button
            onClick={() => void loadAnalytics(days)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Summary Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-bold uppercase tracking-wide mb-2">
            <span>Page Views</span>
            <Eye className="w-4 h-4 text-sky-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{totals.pageViews.toLocaleString()}</p>
          <p className="text-[11px] text-slate-500 mt-1">Total pages loaded</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-bold uppercase tracking-wide mb-2">
            <span>Sessions</span>
            <Users className="w-4 h-4 text-[#238B3D]" />
          </div>
          <p className="text-2xl font-black text-slate-900">{totals.uniqueVisitors.toLocaleString()}</p>
          <p className="text-[11px] text-slate-500 mt-1">Unique visitors</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-bold uppercase tracking-wide mb-2">
            <span>Page Clicks</span>
            <MousePointerClick className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{totals.clicks.toLocaleString()}</p>
          <p className="text-[11px] text-slate-500 mt-1">Nav & CTA clicks</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-bold uppercase tracking-wide mb-2">
            <span>Searches</span>
            <Search className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{totals.productSearches.toLocaleString()}</p>
          <p className="text-[11px] text-slate-500 mt-1">Product queries</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-bold uppercase tracking-wide mb-2">
            <span>Product Views</span>
            <Package className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{totals.productViews.toLocaleString()}</p>
          <p className="text-[11px] text-slate-500 mt-1">Item impressions</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-bold uppercase tracking-wide mb-2">
            <span>Cart / Quotes</span>
            <ShoppingCart className="w-4 h-4 text-[#F58220]" />
          </div>
          <p className="text-2xl font-black text-slate-900">
            {(totals.addToCart + totals.ctaClicks).toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {totals.addToCart} cart · {totals.ctaClicks} quotes
          </p>
        </div>
      </div>

      {/* Daily Traffic Chart + Device Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#238B3D]" />
              <h3 className="font-extrabold text-sm text-slate-900">
                Daily Views, Clicks & Product Searches ({days} Days)
              </h3>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#238B3D]" /> Views
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#F58220]" /> Clicks
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-sky-500" /> Searches
              </span>
            </div>
          </div>

          <div className="h-44 flex items-end gap-1 pt-4 border-b border-slate-100 pb-2 overflow-x-auto">
            {trend.slice(-30).map((d) => {
              const total = d.views + d.clicks + d.searches;
              const hPct = Math.max(4, Math.round((total / maxDaily) * 100));
              const viewPct = total ? Math.round((d.views / total) * 100) : 0;
              const clickPct = total ? Math.round((d.clicks / total) * 100) : 0;
              return (
                <div
                  key={d.date}
                  className="flex-1 min-w-[10px] h-full flex flex-col justify-end group relative"
                  title={`${d.date}: ${d.views} views, ${d.clicks} clicks, ${d.searches} searches`}
                >
                  <div
                    className="w-full rounded-t-sm overflow-hidden flex flex-col justify-end bg-slate-100 transition-all group-hover:opacity-85"
                    style={{ height: `${total === 0 ? 4 : hPct}%` }}
                  >
                    {total > 0 && (
                      <>
                        <div className="bg-sky-500 w-full" style={{ height: `${Math.max(0, 100 - viewPct - clickPct)}%` }} />
                        <div className="bg-[#F58220] w-full" style={{ height: `${clickPct}%` }} />
                        <div className="bg-[#238B3D] w-full" style={{ height: `${viewPct}%` }} />
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1.5">
            <span>{trend[Math.max(0, trend.length - 30)]?.date || ''}</span>
            <span>{trend[trend.length - 1]?.date || 'Today'}</span>
          </div>
        </div>

        {/* Device Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-4 h-4 text-[#F58220]" />
              <h3 className="font-extrabold text-sm text-slate-900">Visitor Devices</h3>
            </div>
            {summary && summary.devices.length > 0 ? (
              <div className="space-y-3.5">
                {summary.devices.map((dev) => {
                  const Icon =
                    dev.device === 'mobile'
                      ? Smartphone
                      : dev.device === 'tablet'
                      ? Tablet
                      : Monitor;
                  return (
                    <div key={dev.device} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="flex items-center gap-2 capitalize text-slate-700">
                          <Icon className="w-4 h-4 text-slate-500" />
                          {dev.device}
                        </span>
                        <span className="text-slate-900 font-bold">
                          {dev.percent}% <span className="text-slate-400 font-normal">({dev.count})</span>
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#238B3D] rounded-full"
                          style={{ width: `${dev.percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Browse the storefront to start collecting live device telemetry.
              </p>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 text-[11px] text-slate-500 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-[#238B3D] shrink-0 mt-0.5" />
            <span>
              Privacy-first tracking: IP addresses are one-way SHA-256 hashed before storage. Zero third-party ad trackers.
            </span>
          </div>
        </div>
      </div>

      {/* Top Pages Clicked, Top Products Searched, Most Viewed Products */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Top Pages Viewed & Clicked */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
              <MousePointerClick className="w-4 h-4 text-indigo-600" />
              Top Pages Viewed & Clicked
            </h3>
            <span className="text-[11px] font-bold text-slate-400">
              {summary?.topPages.length || 0} pages
            </span>
          </div>
          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {summary && summary.topPages.length > 0 ? (
              summary.topPages.map((pg) => (
                <div key={pg.path} className="px-5 py-3 flex items-center justify-between gap-2 text-xs hover:bg-slate-50">
                  <div className="min-w-0">
                    <p className="font-bold text-slate-800 truncate">{pg.label}</p>
                    <p className="text-[11px] font-mono text-slate-400 truncate">{pg.path}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-[11px] font-bold">
                    <span className="px-2 py-0.5 rounded-md bg-sky-50 text-sky-700">
                      {pg.views} views
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700">
                      {pg.clicks} clicks
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="p-5 text-xs text-slate-400">No page views recorded in this range yet.</p>
            )}
          </div>
        </div>

        {/* Top Products Searched */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
              <Search className="w-4 h-4 text-amber-600" />
              Top Products Searched
            </h3>
            <span className="text-[11px] font-bold text-slate-400">
              {summary?.topSearches.length || 0} queries
            </span>
          </div>
          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {summary && summary.topSearches.length > 0 ? (
              summary.topSearches.map((s) => (
                <div key={s.query} className="px-5 py-3 flex items-center justify-between gap-2 text-xs hover:bg-slate-50">
                  <div className="min-w-0">
                    <p className="font-bold text-slate-800 truncate">"{s.query}"</p>
                    <p className="text-[10px] text-slate-400 font-mono">
                      Last: {s.lastSearched.replace('T', ' ').slice(0, 16)}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-extrabold shrink-0">
                    {s.count}×
                  </span>
                </div>
              ))
            ) : (
              <p className="p-5 text-xs text-slate-400">
                No product searches yet. Searches from the Header & Shop bars appear here automatically.
              </p>
            )}
          </div>
        </div>

        {/* Most Viewed & Added Products */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
              <Package className="w-4 h-4 text-emerald-600" />
              Most Viewed Products
            </h3>
            <span className="text-[11px] font-bold text-slate-400">
              {summary?.topProducts.length || 0} items
            </span>
          </div>
          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {summary && summary.topProducts.length > 0 ? (
              summary.topProducts.map((prod) => (
                <div
                  key={`${prod.productId}-${prod.productName}`}
                  className="px-5 py-3 flex items-center justify-between gap-2 text-xs hover:bg-slate-50"
                >
                  <p className="font-bold text-slate-800 truncate">{prod.productName}</p>
                  <div className="flex items-center gap-1.5 shrink-0 text-[11px] font-bold">
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700">
                      {prod.views} views
                    </span>
                    {prod.cartAdds > 0 && (
                      <span className="px-2 py-0.5 rounded-md bg-orange-50 text-orange-700">
                        {prod.cartAdds} cart
                      </span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="p-5 text-xs text-slate-400">No product views recorded yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Google Analytics 4 & Google Search Console Connector (Site Kit Replacement) */}
      <form
        onSubmit={handleSaveConfig}
        className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#238B3D]" />
            <div>
              <h3 className="font-extrabold text-sm text-slate-900">
                Google Analytics 4 (GA4) & Google Search Console Connector
              </h3>
              <p className="text-xs text-slate-500">
                Because this site runs on Node.js + MySQL (not WordPress), connect your official GA4 Measurement ID and Search Console tag directly here — no WP Site Kit plugin needed.
              </p>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={config.tracking_enabled}
              onChange={(e) => setConfig((prev) => ({ ...prev, tracking_enabled: e.target.checked }))}
              className="w-4 h-4 accent-[#238B3D] rounded cursor-pointer"
            />
            Enable Site Tracking
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Google Analytics 4 Measurement ID
            </label>
            <input
              type="text"
              value={config.ga4_measurement_id}
              onChange={(e) => setConfig((prev) => ({ ...prev, ga4_measurement_id: e.target.value }))}
              placeholder="e.g. G-XXXXXXXXXX"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-[#238B3D]/30 focus:border-[#238B3D] outline-none"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Automatically injects official Google gtag.js and forwards page_view, search, view_item, and add_to_cart events.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Google Search Console HTML Verification Code
            </label>
            <input
              type="text"
              value={config.gsc_verification_code}
              onChange={(e) => setConfig((prev) => ({ ...prev, gsc_verification_code: e.target.value }))}
              placeholder="Paste the content value from Google Search Console meta tag"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-[#238B3D]/30 focus:border-[#238B3D] outline-none"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Automatically injects <code className="bg-slate-100 px-1 rounded">&lt;meta name="google-site-verification"&gt;</code> into the storefront head.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <div className="text-xs font-semibold text-[#238B3D] flex items-center gap-1.5">
            {saveMessage && (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>{saveMessage}</span>
              </>
            )}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-[#238B3D] hover:bg-[#1c7031] text-white text-xs font-extrabold transition-colors cursor-pointer disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Analytics & Google Site Kit Config'}
          </button>
        </div>
      </form>

      {/* Live Recent Activity Feed */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500" />
            Recent Live Visitor Activity
          </h3>
          <span className="text-[11px] font-semibold text-slate-400">Latest 40 events</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase text-slate-500 border-b border-slate-100">
              <tr>
                <th className="py-2.5 px-4">Time (UTC)</th>
                <th className="py-2.5 px-4">Event</th>
                <th className="py-2.5 px-4">Page / Query / Product</th>
                <th className="py-2.5 px-4">Path</th>
                <th className="py-2.5 px-4">Device</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {summary && summary.recentEvents.length > 0 ? (
                summary.recentEvents.map((ev) => {
                  const badge = formatEventBadge(ev.eventType);
                  return (
                    <tr key={ev.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        {ev.createdAt.replace('T', ' ').slice(0, 19)}
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-slate-800 max-w-xs truncate">
                        {ev.searchQuery
                          ? `Searched: "${ev.searchQuery}"`
                          : ev.productName || ev.label || ev.path}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-[11px] text-slate-500 max-w-xs truncate">
                        {ev.path}
                      </td>
                      <td className="py-2.5 px-4 capitalize text-slate-600">{ev.deviceType}</td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-6 px-4 text-center text-slate-400">
                    No visitor events captured yet. Visit pages or search products on the storefront and click Refresh.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
