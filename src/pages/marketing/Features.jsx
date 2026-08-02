import MarketingLayout, {
  TwoTone, PortalCTAs, IconBadge, TEAL, NAVY,
} from '../../features/marketing/MarketingLayout';

const CLINICIAN = [
  { title: 'Appointments & rescheduling', desc: 'A live queue for booked, confirmed and completed visits with one-tap status changes.', icon: Calendar },
  { title: 'Digital prescriptions', desc: 'Write, save and share prescriptions as PDFs — from clinic visits or mid video call.', icon: Rx },
  { title: 'Patient history & notes', desc: 'Every consultation, prescription and referral for a patient in one place.', icon: Folder },
  { title: 'Video consultations', desc: 'One-click Join for video appointments, with the prescription pad beside the call.', icon: Camera },
  { title: 'Referral network & wallet credits', desc: 'Refer patients to other doctors and earn wallet credit when the visit completes.', icon: Share },
  { title: 'Doctor–Admin support chat', desc: 'Message the KnockMedic team directly and get replies in real time.', icon: Chat },
];

const DIAGNOSTICS = [
  { title: 'Test catalogue & pricing', desc: 'Build your menu with categories, prices, sample types and turnaround times.', icon: List },
  { title: 'Sample & report tracking', desc: 'Move each booking through collection, processing and report-ready states.', icon: Beaker },
  { title: 'Instant result dispatch', desc: 'Deliver results the moment they’re ready, with a clear audit of every step.', icon: Send },
  { title: 'Wallet & payouts', desc: 'Track revenue, view a unified ledger and withdraw to your bank account.', icon: Wallet },
  { title: 'Booking management', desc: 'Incoming test bookings with home-collection details and status control.', icon: Clipboard },
  { title: 'Lab profile & accreditation', desc: 'Showcase your lab’s details, accreditations and operating hours.', icon: Shield },
];

export default function Features() {
  return (
    <MarketingLayout>
      <main className="mx-auto max-w-6xl px-5 pb-8">
        <div className="mx-auto max-w-3xl text-center">
          <TwoTone dark="Everything your practice needs." teal="Built around how you actually work." />
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-gray-500">
            The same platform, two focused workspaces — clinicians and diagnostic labs, each with tools
            tuned to their day, working together in real time.
          </p>
        </div>

        <Section title="For Clinicians" accent={TEAL} items={CLINICIAN} badge={TEAL} />
        <Section title="For Diagnostics" accent={NAVY} items={DIAGNOSTICS} badge={NAVY} />

        {/* CTA band */}
        <div className="mx-auto mt-14 max-w-3xl rounded-2xl border border-gray-100 bg-white p-10 text-center shadow-[0_2px_12px_rgba(11,18,32,0.05)]">
          <h2 className="text-2xl font-bold" style={{ color: NAVY }}>Ready to get started?</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
            Choose your portal and sign in — setup takes a couple of minutes.
          </p>
          <div className="mt-6"><PortalCTAs /></div>
        </div>
      </main>
    </MarketingLayout>
  );
}

function Section({ title, accent, items, badge }) {
  return (
    <section className="mt-14">
      <div className="mb-6 flex items-center gap-3">
        <span className="h-6 w-1.5 rounded-full" style={{ background: accent }} />
        <h2 className="text-xl font-bold" style={{ color: NAVY }}>{title}</h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.title} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_2px_12px_rgba(11,18,32,0.04)] transition hover:shadow-[0_8px_24px_rgba(11,18,32,0.08)]">
              <IconBadge bg={badge}><Icon /></IconBadge>
              <h3 className="mt-4 font-bold" style={{ color: NAVY }}>{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-gray-500">{f.desc}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// icons (stroke = currentColor → white inside the badge)
function I(props) { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props} />; }
function Calendar() { return <I><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M8 2v4M16 2v4M3 10h18" /></I>; }
function Rx() { return <I><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M9 13h6M9 17h6" /></I>; }
function Folder() { return <I><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7l-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2z" /></I>; }
function Camera() { return <I><path d="m23 7-7 5 7 5V7z" /><rect x="1" y="5" width="15" height="14" rx="2" /></I>; }
function Share() { return <I><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" /></I>; }
function Chat() { return <I><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></I>; }
function List() { return <I><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></I>; }
function Beaker() { return <I><path d="M9 3h6M10 3v5l-4 9a2 2 0 0 0 1.8 3h8.4a2 2 0 0 0 1.8-3l-4-9V3" /><path d="M7.5 15h9" /></I>; }
function Send() { return <I><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" /></I>; }
function Wallet() { return <I><path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" /><path d="M21 12a2 2 0 0 0-2-2h-4a2 2 0 0 0 0 4h4a2 2 0 0 0 2-2Z" /></I>; }
function Clipboard() { return <I><rect x="8" y="2" width="8" height="4" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /></I>; }
function Shield() { return <I><path d="M12 2 4 5v6c0 5 3.5 8.5 8 11 4.5-2.5 8-6 8-11V5z" /></I>; }
