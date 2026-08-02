import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../lib/routing';
import MarketingLayout, {
  TwoTone, TEAL, NAVY, TEAL_HOVER,
} from '../../features/marketing/MarketingLayout';

const SUPPORT_EMAIL = 'support@knockmedic.com'; // placeholder — confirm the real address

const FAQ = [
  {
    group: 'Getting Started',
    items: [
      ['How do I choose between the Doctor and Lab portal?', 'On the welcome screen pick “Continue as Doctor” or “Continue as Lab”. Your role is set when you complete onboarding, and returning users always land in the right portal.'],
      ['What do I need to complete onboarding?', 'Doctors provide their name, specialization, registration number and a few practice details; labs provide the lab name, registration/licence number and address. You can save a draft and resume anytime.'],
      ['How do I sign in?', 'Sign in with Google or a phone number (OTP). We never store raw passwords — authentication is handled securely by Firebase.'],
    ],
  },
  {
    group: 'Appointments & Video Consults',
    items: [
      ['How do I manage my appointment queue?', 'The Appointments page lists upcoming, today, past and all appointments. Confirm, complete, mark no-show or cancel with one tap.'],
      ['When can I join a video consultation?', 'The “Join Video Call” button activates from 10 minutes before the scheduled start through the appointment’s end time, shown in IST.'],
      ['Can I write a prescription during a video call?', 'Yes — a “Write Prescription” panel is available beside the live call, so you can prescribe without leaving the consultation.'],
    ],
  },
  {
    group: 'Prescriptions',
    items: [
      ['Where are prescriptions saved?', 'Every prescription links to its appointment and appears in the patient’s history and your past-prescriptions list, whether written in clinic or on a video call.'],
      ['Can I share a prescription as a PDF?', 'Yes — generate a PDF from any saved prescription to download or share with the patient.'],
    ],
  },
  {
    group: 'Wallet & Payments',
    items: [
      ['How do payouts work?', 'Your Vault/Wallet shows available and pending balances with a unified ledger. Add your bank details and request a withdrawal.'],
      ['Are payments secure?', 'Payments run through Razorpay’s PCI-DSS compliant gateway; card details never touch our servers.'],
      ['What are referral wallet credits?', 'When you refer a patient to another doctor and that visit completes, you earn a wallet credit that appears in your ledger.'],
    ],
  },
  {
    group: 'Referrals',
    items: [
      ['How do I refer a patient?', 'Open an appointment and choose “Refer Patient”, then search for the doctor to refer to. They see it under Referrals → Received.'],
      ['When do I earn the referral credit?', 'The credit is granted only when the referred patient completes their visit with the doctor you referred them to.'],
    ],
  },
  {
    group: 'Account & Profile',
    items: [
      ['How do I edit my profile?', 'Open the Profile page to update your details, photo, fees and more. Changing a verified registration number sends your profile for re-verification.'],
      ['How do I contact KnockMedic?', 'Use the in-app Support chat to message our team directly and get replies in real time.'],
    ],
  },
];

export default function Help() {
  const { user, backendUser } = useAuth();
  const [query, setQuery] = useState('');
  const loggedIn = !!(user && backendUser);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FAQ;
    return FAQ
      .map((g) => ({ ...g, items: g.items.filter(([qn, an]) => (qn + an).toLowerCase().includes(q)) }))
      .filter((g) => g.items.length);
  }, [query]);

  return (
    <MarketingLayout>
      <main className="mx-auto max-w-4xl px-5 pb-8">
        <div className="mx-auto max-w-2xl text-center">
          <TwoTone dark="How can we" teal="help?" />
          <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-gray-500">
            Search common questions, or reach our team directly — we usually reply within a day.
          </p>
          <div className="mx-auto mt-6 max-w-md">
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 shadow-sm focus-within:border-[#159f7c]">
              <Search />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search help articles…"
                className="w-full bg-transparent text-sm text-[#0b1220] outline-none placeholder:text-gray-400"
              />
            </div>
          </div>
        </div>

        <div className="mt-12 space-y-8">
          {groups.length === 0 ? (
            <p className="text-center text-sm text-gray-500">No results for “{query}”. Try a different term.</p>
          ) : (
            groups.map((g) => (
              <section key={g.group}>
                <h2 className="mb-3 text-sm font-bold uppercase tracking-wider" style={{ color: TEAL_HOVER }}>{g.group}</h2>
                <div className="divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_2px_12px_rgba(11,18,32,0.04)]">
                  {g.items.map(([q, a]) => <FaqRow key={q} q={q} a={a} />)}
                </div>
              </section>
            ))
          )}
        </div>

        {/* Still need help */}
        <div className="mt-12 rounded-2xl border border-gray-100 bg-white p-10 text-center shadow-[0_2px_12px_rgba(11,18,32,0.05)]">
          <h2 className="text-xl font-bold" style={{ color: NAVY }}>Still need help?</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
            {loggedIn ? 'Message our team from your Support inbox and get a reply in real time.'
                      : 'Reach out and we’ll get back to you as soon as we can.'}
          </p>
          {loggedIn ? (
            <Link to={ROUTES.SUPPORT}
              className="mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-95"
              style={{ background: TEAL }}>
              Contact support
            </Link>
          ) : (
            <a href={`mailto:${SUPPORT_EMAIL}`}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#0b1220] shadow-sm transition hover:border-gray-300">
              Email {SUPPORT_EMAIL}
            </a>
          )}
        </div>
      </main>
    </MarketingLayout>
  );
}

function FaqRow({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-gray-50">
        <span className="text-sm font-medium" style={{ color: NAVY }}>{q}</span>
        <span className={`shrink-0 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
        </span>
      </button>
      {open && <p className="px-5 pb-4 text-sm leading-relaxed text-gray-500">{a}</p>}
    </div>
  );
}

function Search() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>;
}
