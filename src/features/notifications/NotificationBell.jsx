import { useEffect, useRef, useState } from 'react';
import {
  listNotifications, getUnreadCount, markNotificationRead, markAllNotificationsRead,
} from '../../lib/notificationApi';
import { useRealtime } from '../management/useRealtime';
import { timeAgo } from './timeAgo';

// Per-type icon + accent. 'system' (and admin broadcasts) get a distinct
// Sky-Tint highlight so they stand out from routine activity.
const TYPE_META = {
  appointment: { tint: 'text-surgical-blue bg-sky-tint/50', icon: CalendarIcon, highlight: false },
  lab:         { tint: 'text-surgical-blue bg-sky-tint/50', icon: FlaskIcon, highlight: false },
  payment:     { tint: 'text-emerald-600 bg-emerald-50', icon: RupeeIcon, highlight: false },
  prescription:{ tint: 'text-surgical-blue bg-sky-tint/50', icon: DocIcon, highlight: false },
  report:      { tint: 'text-surgical-blue bg-sky-tint/50', icon: DocIcon, highlight: false },
  system:      { tint: 'text-obsidian bg-sky-tint', icon: MegaphoneIcon, highlight: true },
  general:     { tint: 'text-charcoal bg-cloud-gray', icon: BellIcon, highlight: false },
};
const metaFor = (n) => {
  if (n?.data?.kind === 'admin' || n?.data?.kind === 'announcement') return TYPE_META.system;
  return TYPE_META[n?.type] || TYPE_META.general;
};

export default function NotificationBell({ light = false }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const ref = useRef(null);

  // Initial unread badge (without opening the panel).
  useEffect(() => {
    getUnreadCount().then(setUnread).catch(() => {});
  }, []);

  // Live: new notifications pushed over the socket.
  useRealtime('notification:new', (n) => {
    if (!n?._id) return;
    setItems((prev) => [n, ...prev.filter((x) => x._id !== n._id)]);
    setUnread((u) => u + 1);
  });

  const loadList = async () => {
    setLoading(true);
    try {
      const d = await listNotifications({ limit: 20 });
      setItems(d.notifications || []);
      setUnread(d.unreadCount || 0);
      setLoaded(true);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  };

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next) loadList();
  };

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  const onItem = async (n) => {
    if (n.isRead) return;
    setItems((prev) => prev.map((x) => (x._id === n._id ? { ...x, isRead: true } : x)));
    setUnread((u) => Math.max(0, u - 1));
    try { await markNotificationRead(n._id); } catch { /* ignore */ }
  };

  const onMarkAll = async () => {
    setItems((prev) => prev.map((x) => ({ ...x, isRead: true })));
    setUnread(0);
    try { await markAllNotificationsRead(); } catch { /* ignore */ }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={toggle}
        aria-label="Notifications"
        className={`relative rounded-xl border p-2 transition ${
          light
            ? 'border-border bg-white text-charcoal hover:bg-cloud-gray'
            : 'border-white/15 text-white/80 hover:bg-white/10'
        }`}
      >
        <BellIcon />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-surgical-blue px-1 text-[10px] font-semibold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-96 max-w-[92vw] overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-border">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <span className="font-display text-sm font-semibold tracking-[0.008em] text-obsidian">Notifications</span>
            {unread > 0 && (
              <button type="button" onClick={onMarkAll} className="text-xs font-medium text-surgical-blue hover:underline">
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-[26rem] overflow-y-auto">
            {loading && !loaded ? (
              <div className="space-y-2 p-3">
                <div className="h-14 animate-pulse rounded-xl bg-cloud-gray" />
                <div className="h-14 animate-pulse rounded-xl bg-cloud-gray" />
                <div className="h-14 animate-pulse rounded-xl bg-cloud-gray" />
              </div>
            ) : items.length === 0 ? (
              <p className="px-4 py-12 text-center text-sm text-slate">You’re all caught up</p>
            ) : (
              <ul className="divide-y divide-border">
                {items.map((n) => {
                  const meta = metaFor(n);
                  const Icon = meta.icon;
                  return (
                    <li key={n._id}>
                      <button
                        type="button"
                        onClick={() => onItem(n)}
                        className={`flex w-full gap-3 px-4 py-3 text-left transition hover:bg-cloud-gray/60 ${
                          !n.isRead && meta.highlight ? 'bg-sky-tint/25' : !n.isRead ? 'bg-cloud-gray/40' : ''
                        }`}
                      >
                        <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.tint}`}>
                          <Icon />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="block truncate text-sm font-medium text-obsidian">{n.title}</span>
                            {!n.isRead && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-surgical-blue" />}
                          </span>
                          {n.body && <span className="mt-0.5 block text-xs text-charcoal">{n.body}</span>}
                          <span className="mt-1 block text-[11px] text-slate">{timeAgo(n.createdAt)}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── icons ─────────────────────────────────────────────────────────────────────
function BellIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}
function CalendarIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M8 2v4M16 2v4M3 10h18" />
    </svg>
  );
}
function FlaskIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 3v6l-5 9a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-5-9V3" /><path d="M8 3h8M7 15h10" />
    </svg>
  );
}
function RupeeIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 4h12M6 8h12M6 12h6a4 4 0 0 1 0 8H8l7 0" /><path d="M6 12l8 8" />
    </svg>
  );
}
function DocIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M9 13h6M9 17h6" />
    </svg>
  );
}
function MegaphoneIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 11v2a1 1 0 0 0 1 1h2l4 4V6L6 10H4a1 1 0 0 0-1 1Z" /><path d="M14 8a4 4 0 0 1 0 8M18 5a8 8 0 0 1 0 14" />
    </svg>
  );
}
