import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ROUTES } from '../lib/routing';
import { startDoctorVideo, endDoctorVideo } from '../lib/doctorApi';
import PrescriptionForm from '../features/clinical/PrescriptionForm';

// Load the Jitsi External API script once (from the session's domain).
const loadJitsiScript = (domain) =>
  new Promise((resolve, reject) => {
    if (window.JitsiMeetExternalAPI) return resolve();
    const id = 'jitsi-external-api';
    if (document.getElementById(id)) {
      document.getElementById(id).addEventListener('load', () => resolve());
      return;
    }
    const s = document.createElement('script');
    s.id = id;
    s.src = `https://${domain}/external_api.js`;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Could not load the video engine.'));
    document.body.appendChild(s);
  });

export default function VideoConsult() {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const appointment = location.state?.appointment || { _id: appointmentId, patient: {} };

  const containerRef = useRef(null);
  const apiRef = useRef(null);
  const [status, setStatus] = useState('connecting'); // connecting | live | error
  const [error, setError] = useState('');
  const [showRx, setShowRx] = useState(false);

  const leave = useCallback(async () => {
    try { apiRef.current?.dispose?.(); } catch { /* ignore */ }
    apiRef.current = null;
    try { await endDoctorVideo(appointmentId); } catch { /* best effort */ }
    navigate(ROUTES.APPOINTMENTS);
  }, [appointmentId, navigate]);

  useEffect(() => {
    let disposed = false;
    (async () => {
      try {
        const data = await startDoctorVideo(appointmentId); // { session, video }
        const v = data?.video;
        if (!v?.roomName) throw new Error('No video room was returned.');
        await loadJitsiScript(v.domain || 'meet.jit.si');
        if (disposed || !containerRef.current) return;

        const api = new window.JitsiMeetExternalAPI(v.domain || 'meet.jit.si', {
          roomName: v.roomName,
          parentNode: containerRef.current,
          userInfo: { displayName: v.displayName || 'Doctor' },
          configOverwrite: { prejoinPageEnabled: false, disableDeepLinking: true },
          interfaceConfigOverwrite: { MOBILE_APP_PROMO: false },
        });
        apiRef.current = api;
        api.addEventListener('videoConferenceJoined', () => !disposed && setStatus('live'));
        api.addEventListener('readyToClose', () => leave());
        setStatus((s) => (s === 'error' ? s : 'live'));
      } catch (e) {
        if (!disposed) {
          setError(e?.response?.data?.message || e.message || 'Could not start the video consultation.');
          setStatus('error');
        }
      }
    })();
    return () => {
      disposed = true;
      try { apiRef.current?.dispose?.(); } catch { /* ignore */ }
      apiRef.current = null;
    };
  }, [appointmentId, leave]);

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-obsidian text-white">
      {/* Header */}
      <header className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-sm font-semibold">
            {appointment.patient?.name?.charAt(0) || 'P'}
          </span>
          <div>
            <p className="text-sm font-semibold">{appointment.patient?.name || 'Patient'}</p>
            <p className="text-xs text-white/50">
              {status === 'live' ? 'Video consultation · live' : status === 'connecting' ? 'Connecting…' : 'Not connected'}
            </p>
          </div>
        </div>
        <button type="button" onClick={leave}
          className="rounded-pill bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600">
          End call
        </button>
      </header>

      {/* Video stage */}
      <div className="relative flex-1 overflow-hidden">
        <div ref={containerRef} className="h-full w-full" />

        {status === 'connecting' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-obsidian">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white" />
            <p className="text-sm text-white/60">Setting up the video room…</p>
          </div>
        )}
        {status === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-obsidian px-6 text-center">
            <p className="text-sm text-white/80">{error}</p>
            <button type="button" onClick={() => navigate(ROUTES.APPOINTMENTS)}
              className="rounded-pill border border-white/20 px-4 py-2 text-sm font-medium text-white/80 hover:bg-white/10">
              Back to appointments
            </button>
          </div>
        )}

        {/* Persistent Write Prescription pill — stays visible during the call */}
        {status !== 'error' && (
          <button type="button" onClick={() => setShowRx(true)}
            className="absolute bottom-6 right-6 z-10 inline-flex items-center gap-2 rounded-pill bg-white px-5 py-3 text-sm font-semibold text-obsidian shadow-xl transition hover:bg-cloud-gray">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M9 13h6M9 17h6" />
            </svg>
            Write Prescription
          </button>
        )}
      </div>

      {/* Slide-over prescription drawer — doctor keeps the call running behind it */}
      {showRx && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowRx(false)} />
          <div className="relative flex h-full w-full max-w-xl flex-col bg-white text-obsidian shadow-2xl">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="font-display text-lg font-semibold tracking-[0.01em] text-obsidian">Write Prescription</h2>
              <button type="button" onClick={() => setShowRx(false)}
                className="rounded-lg p-1 text-slate transition hover:bg-cloud-gray hover:text-obsidian" aria-label="Close">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <PrescriptionForm appointment={appointment} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
