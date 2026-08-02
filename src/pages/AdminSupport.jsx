import { useCallback, useEffect, useState } from 'react';
import { getAdminThreads, getAdminThread, sendAdminReply, setThreadStatus } from '../lib/supportApi';
import { ROUTES } from '../lib/routing';
import DashboardShell from '../features/dashboard/DashboardShell';
import { Skeleton } from '../features/profile/primitives';
import ChatThread from '../features/support/ChatThread';
import { useRealtime } from '../features/management/useRealtime';
import { formatDayShortIST, formatTimeIST } from '../lib/datetime';

const NAV = [{ label: 'Support', to: ROUTES.ADMIN_SUPPORT }];

export default function AdminSupport() {
  const [threads, setThreads] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [convo, setConvo] = useState({ thread: null, messages: [] });
  const [loadingList, setLoadingList] = useState(true);
  const [loadingConvo, setLoadingConvo] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const loadThreads = useCallback(async () => {
    try { setThreads(await getAdminThreads()); }
    catch (e) { setError(e?.response?.data?.message || 'Could not load threads.'); }
    finally { setLoadingList(false); }
  }, []);

  const openThread = useCallback(async (id) => {
    setActiveId(id);
    setLoadingConvo(true);
    try {
      setConvo(await getAdminThread(id));
      setThreads((ts) => ts.map((t) => (t._id === id ? { ...t, unreadCountForAdmin: 0 } : t)));
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not open the thread.');
    } finally {
      setLoadingConvo(false);
    }
  }, []);

  useEffect(() => { loadThreads(); }, [loadThreads]);

  useRealtime('support:message', (p) => {
    if (p?.scope !== 'admin') return;
    loadThreads();
    if (p.threadId && p.threadId === activeId) openThread(activeId);
  });

  const onSend = async (text) => {
    setSending(true);
    try {
      const res = await sendAdminReply(activeId, text);
      if (res?.message) setConvo((c) => ({ ...c, messages: [...c.messages, res.message] }));
      loadThreads();
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not send the reply.');
    } finally {
      setSending(false);
    }
  };

  const toggleResolve = async () => {
    const next = convo.thread?.status === 'resolved' ? 'open' : 'resolved';
    const t = await setThreadStatus(activeId, next).catch(() => null);
    if (t) { setConvo((c) => ({ ...c, thread: t })); loadThreads(); }
  };

  return (
    <DashboardShell title="Support inbox" subtitle="Doctor support threads." nav={NAV}>
      {error && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">{error}</div>}

      <div className="grid h-[calc(100vh-13rem)] grid-cols-1 gap-4 lg:grid-cols-[320px_1fr]">
        {/* Thread list */}
        <aside className="overflow-y-auto rounded-2xl bg-white p-2 shadow-xl ring-1 ring-border/60">
          {loadingList ? (
            <div className="space-y-2 p-2"><Skeleton className="h-16" /><Skeleton className="h-16" /><Skeleton className="h-16" /></div>
          ) : threads.length === 0 ? (
            <p className="p-6 text-center text-sm text-slate">No support threads yet.</p>
          ) : (
            <ul className="space-y-1">
              {threads.map((t) => (
                <li key={t._id}>
                  <button type="button" onClick={() => openThread(t._id)}
                    className={`w-full rounded-xl px-3 py-2.5 text-left transition ${activeId === t._id ? 'bg-sky-tint/40' : 'hover:bg-cloud-gray/60'}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium text-obsidian">Dr. {t.doctorName || 'Doctor'}</span>
                      {t.unreadCountForAdmin > 0 && (
                        <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-surgical-blue px-1 text-[10px] font-semibold text-white">{t.unreadCountForAdmin}</span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-charcoal">{t.lastMessagePreview || '—'}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-[10px] text-slate">{formatDayShortIST(t.lastMessageAt)} · {formatTimeIST(t.lastMessageAt)}</span>
                      {t.status === 'resolved' && <span className="rounded-pill bg-cloud-gray px-2 py-0.5 text-[10px] font-medium text-slate">Resolved</span>}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        {/* Conversation */}
        <section className="flex min-h-0 flex-col rounded-2xl bg-white p-5 shadow-xl ring-1 ring-border/60">
          {!activeId ? (
            <div className="flex flex-1 items-center justify-center text-center">
              <p className="text-sm text-slate">Select a thread to view the conversation.</p>
            </div>
          ) : (
            <>
              <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
                <h3 className="font-display text-base font-semibold tracking-[0.01em] text-obsidian">Dr. {convo.thread?.doctorName || 'Doctor'}</h3>
                <button type="button" onClick={toggleResolve}
                  className="rounded-pill border border-[#e1e9f0] px-3 py-1.5 text-xs font-medium text-charcoal transition hover:border-slate hover:text-obsidian">
                  {convo.thread?.status === 'resolved' ? 'Reopen' : 'Mark resolved'}
                </button>
              </div>
              {loadingConvo ? (
                <div className="space-y-3"><Skeleton className="h-12 w-2/3" /><Skeleton className="ml-auto h-12 w-1/2" /></div>
              ) : (
                <ChatThread messages={convo.messages} meType="admin" onSend={onSend} sending={sending} />
              )}
            </>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
