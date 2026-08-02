import { useCallback, useEffect, useState } from 'react';
import { getMySupportThread, sendSupportMessage } from '../lib/supportApi';
import { ROUTES } from '../lib/routing';
import DashboardShell from '../features/dashboard/DashboardShell';
import { Skeleton } from '../features/profile/primitives';
import ChatThread from '../features/support/ChatThread';
import { useRealtime } from '../features/management/useRealtime';

const NAV = [
  { label: 'Dashboard', to: ROUTES.DASHBOARD },
  { label: 'Appointments', to: ROUTES.APPOINTMENTS },
  { label: 'Referrals', to: ROUTES.REFERRALS },
  { label: 'Availability', to: ROUTES.AVAILABILITY },
  { label: 'Vault', to: ROUTES.VAULT },
  { label: 'Support', to: ROUTES.SUPPORT },
  { label: 'Profile', to: ROUTES.PROFILE },
];

export default function Support() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const { messages: msgs } = await getMySupportThread();
      setMessages(msgs || []);
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not load support.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Live: refetch when admin replies (socket event scoped to this doctor).
  useRealtime('support:message', (p) => { if (p?.scope === 'doctor') load(); });

  const onSend = async (text) => {
    setSending(true);
    setError('');
    try {
      const res = await sendSupportMessage(text);
      if (res?.message) setMessages((m) => [...m, res.message]);
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not send your message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <DashboardShell title="Support" subtitle="Message the KnockMedic team — we usually reply within a day." nav={NAV}>
      {error && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">{error}</div>}

      <div className="mx-auto flex h-[calc(100vh-13rem)] max-w-3xl flex-col rounded-2xl bg-white p-5 shadow-xl ring-1 ring-border/60 sm:p-6">
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-12 w-2/3" />
            <Skeleton className="ml-auto h-12 w-1/2" />
            <Skeleton className="h-16 w-3/4" />
          </div>
        ) : (
          <ChatThread
            messages={messages}
            meType="doctor"
            onSend={onSend}
            sending={sending}
            emptyHint="Start a conversation with KnockMedic support. Ask about payouts, verification, bookings — anything."
          />
        )}
      </div>
    </DashboardShell>
  );
}
