import MarketingLayout from '../../features/marketing/MarketingLayout';
import { LegalDisclaimer, LegalSection, LegalPage } from './LegalPage';

const UPDATED = 'Last updated: 24 July 2026';

export default function Terms() {
  return (
    <MarketingLayout>
      <LegalPage title="Terms of Service" updated={UPDATED}>
        <LegalDisclaimer />

        <p>
          These Terms govern your access to and use of the KnockMedic platform as a doctor, diagnostic lab,
          or administrator. Please read them carefully.
        </p>

        <LegalSection title="Acceptance of terms">
          <p>By creating an account or using KnockMedic, you agree to these Terms and our Privacy Policy. If you do not agree, do not use the service.</p>
        </LegalSection>

        <LegalSection title="Description of service">
          <p>
            KnockMedic provides software tools for clinicians and diagnostic labs — including appointments and
            video consultations, prescriptions, referrals, test catalogues, sample/report tracking, wallet and
            payouts, and support messaging. Features may change, expand or be discontinued over time.
          </p>
        </LegalSection>

        <LegalSection title="User responsibilities">
          <ul>
            <li>You are responsible for the accuracy of your professional details and for maintaining any licences or registrations required to practise.</li>
            <li>You are responsible for the clinical decisions, prescriptions, diagnoses and results you create or deliver through the platform.</li>
            <li>You must keep your account credentials secure and comply with applicable medical, data-protection and consumer laws.</li>
          </ul>
        </LegalSection>

        <LegalSection title="Payment & wallet terms">
          <p>
            Payments are processed through our third-party payment provider. Earnings, referral wallet credits
            and payouts are reflected in your wallet/ledger. Referral credits are granted only when a referred
            patient completes the qualifying visit, and may be adjusted or reversed in cases of error, dispute
            or suspected abuse. Withdrawals are subject to verification of your bank details.
          </p>
        </LegalSection>

        <LegalSection title="Prohibited uses">
          <ul>
            <li>Misrepresenting your identity, credentials or role.</li>
            <li>Uploading unlawful content, or using the platform to violate any person’s rights or applicable law.</li>
            <li>Attempting to disrupt, reverse-engineer, or gain unauthorized access to the service or others’ data.</li>
            <li>Abusing the referral or wallet system, including fraudulent or reciprocal referral schemes.</li>
          </ul>
        </LegalSection>

        <LegalSection title="Limitation of liability">
          <p>
            KnockMedic provides software tools and is not a medical provider. To the maximum extent permitted
            by law, we are not liable for clinical outcomes or for indirect, incidental or consequential
            damages arising from your use of the service.
          </p>
        </LegalSection>

        <LegalSection title="Termination">
          <p>We may suspend or terminate access for breach of these Terms or applicable law. You may stop using the service at any time.</p>
        </LegalSection>

        <LegalSection title="Governing law">
          <p>These Terms are governed by the laws of India, without regard to conflict-of-laws principles.</p>
        </LegalSection>

        <LegalSection title="Changes to terms">
          <p>We may update these Terms from time to time. Material changes will be communicated, and continued use after changes take effect constitutes acceptance.</p>
        </LegalSection>

        <LegalSection title="Contact">
          <p>Questions about these Terms? Contact <a href="mailto:legal@knockmedic.com">legal@knockmedic.com</a> (placeholder — please confirm the correct address).</p>
        </LegalSection>
      </LegalPage>
    </MarketingLayout>
  );
}
