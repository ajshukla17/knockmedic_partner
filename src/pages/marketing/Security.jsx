import MarketingLayout, {
  TwoTone, IconBadge, TEAL, NAVY, TEAL_TINT, TEAL_HOVER,
} from '../../features/marketing/MarketingLayout';

const SECURITY_EMAIL = 'security@knockmedic.com'; // placeholder — confirm the real address

const PRACTICES = [
  { title: 'Encryption in transit & at rest', desc: 'Traffic is served over HTTPS/TLS, and data is stored on encrypted infrastructure.', icon: Lock },
  { title: 'Secure authentication', desc: 'Sign-in is handled by Firebase Authentication (Google & phone OTP) — we never store raw passwords.', icon: Key },
  { title: 'Role-based access control', desc: 'Doctor, lab and admin roles are separated; each account only sees what its role permits.', icon: Users },
  { title: 'Payment security', desc: 'Payments run through Razorpay’s PCI-DSS compliant gateway — card data never touches our servers.', icon: Card },
  { title: 'Regular backups', desc: 'Databases are backed up on a routine schedule to support recovery and continuity.', icon: Backup },
  { title: 'Audit logging', desc: 'Sensitive actions — verification changes, payouts, referral credits — are logged for review.', icon: Log },
];

export default function Security() {
  return (
    <MarketingLayout>
      <main className="mx-auto max-w-6xl px-5 pb-8">
        <div className="mx-auto max-w-3xl text-center">
          <TwoTone dark="Built with security" teal="at the core." />
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-gray-500">
            KnockMedic handles sensitive healthcare and payment data. We treat that responsibility
            seriously, with layered safeguards across authentication, access, storage and payments.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-4xl gap-4 sm:grid-cols-2">
          {PRACTICES.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="flex gap-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_2px_12px_rgba(11,18,32,0.04)]">
                <IconBadge bg={TEAL}><Icon /></IconBadge>
                <div>
                  <h3 className="font-bold" style={{ color: NAVY }}>{p.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-gray-500">{p.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Compliance — aligned-with, not certified */}
        <div className="mx-auto mt-8 max-w-4xl rounded-2xl border p-8" style={{ borderColor: '#cfe9df', background: TEAL_TINT }}>
          <h2 className="text-lg font-bold" style={{ color: NAVY }}>Compliance posture</h2>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: '#2c4a41' }}>
            Our practices are <strong>aligned with HIPAA and ISO 27001 principles</strong> for handling
            protected health information and information-security management. These describe the standards
            we design toward — they are not a claim of formal certification. Where local regulation applies
            (including India’s DPDP Act), we aim to meet or exceed its requirements.
          </p>
          <p className="mt-3 text-xs" style={{ color: TEAL_HOVER }}>
            Pursuing a formal certification badge? Confirm with us before publishing any certified claim.
          </p>
        </div>

        {/* Report a vulnerability */}
        <div className="mx-auto mt-8 max-w-4xl rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-[0_2px_12px_rgba(11,18,32,0.05)]">
          <h2 className="text-lg font-bold" style={{ color: NAVY }}>Found a security issue?</h2>
          <p className="mt-2 text-sm text-gray-500">
            We appreciate responsible disclosure. Report vulnerabilities privately and we’ll respond promptly.
          </p>
          <a
            href={`mailto:${SECURITY_EMAIL}`}
            className="mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-95"
            style={{ background: NAVY }}
          >
            Report to {SECURITY_EMAIL}
          </a>
        </div>
      </main>
    </MarketingLayout>
  );
}

function I(props) { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props} />; }
function Lock() { return <I><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></I>; }
function Key() { return <I><circle cx="7.5" cy="15.5" r="4.5" /><path d="M10.5 12.5 21 2l-3 3 2 2-3 3" /></I>; }
function Users() { return <I><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /></I>; }
function Card() { return <I><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></I>; }
function Backup() { return <I><path d="M21 12a9 9 0 1 1-3-6.7" /><path d="M21 3v5h-5" /></I>; }
function Log() { return <I><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M9 13h6M9 17h6" /></I>; }
