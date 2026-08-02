import { NAVY } from '../../features/marketing/MarketingLayout';

// Calm, readable legal-page shell — narrow column, navy headings, gray body,
// generous line-height. Used by Privacy and Terms.
export function LegalPage({ title, updated, children }) {
  return (
    <main className="mx-auto max-w-[800px] px-5 pb-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold sm:text-4xl" style={{ color: NAVY }}>{title}</h1>
        {updated && <p className="mt-2 text-sm text-gray-400">{updated}</p>}
      </div>
      <div className="legal space-y-6 text-[15px] leading-7 text-gray-600">
        {children}
      </div>

      {/* scoped typography for the long-form content */}
      <style>{`
        .legal h2 { color: ${NAVY}; font-size: 1.125rem; font-weight: 700; margin-top: 2rem; margin-bottom: .5rem; }
        .legal p { margin: 0; }
        .legal ul { list-style: disc; padding-left: 1.25rem; margin-top: .5rem; display: flex; flex-direction: column; gap: .4rem; }
        .legal a { color: #0f8568; text-decoration: underline; }
        .legal strong { color: #334155; }
      `}</style>
    </main>
  );
}

export function LegalSection({ title, children }) {
  return (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

// Prominent, honest disclaimer — this content is a draft, not legal advice.
export function LegalDisclaimer() {
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
      <strong>Draft — not legal advice.</strong> This is a placeholder starting point based on common
      healthcare-app practices. It must be reviewed and finalized by a qualified legal or compliance
      professional before KnockMedic handles real user data or payments in production, especially given
      health data and financial transactions (India’s DPDP Act and applicable healthcare/financial
      regulations apply).
    </div>
  );
}
