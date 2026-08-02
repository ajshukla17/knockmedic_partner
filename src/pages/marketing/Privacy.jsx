import MarketingLayout from '../../features/marketing/MarketingLayout';
import { LegalDisclaimer, LegalSection, LegalPage } from './LegalPage';

const UPDATED = 'Last updated: 24 July 2026';

export default function Privacy() {
  return (
    <MarketingLayout>
      <LegalPage title="Privacy Policy" updated={UPDATED}>
        <LegalDisclaimer />

        <p>
          This Privacy Policy explains how KnockMedic (“we”, “us”) collects, uses, shares and protects
          information when doctors and diagnostic labs use our platform. By using KnockMedic, you agree to
          the practices described here.
        </p>

        <LegalSection title="What data we collect">
          <p>Depending on how you use the service, we may collect:</p>
          <ul>
            <li><strong>Account &amp; identity data</strong> — name, email, phone number, role (doctor/lab), and authentication identifiers from Google or phone sign-in.</li>
            <li><strong>Professional &amp; profile data</strong> — specialization or lab type, registration/licence numbers, qualifications, clinic/lab details, and documents you upload for verification.</li>
            <li><strong>Operational data</strong> — appointments, bookings, prescriptions, referrals, test catalogues, messages to support, and related activity.</li>
            <li><strong>Payment data</strong> — bank details you add for payouts and transaction records. Card/payment credentials are processed by our payment provider and are not stored on our servers.</li>
            <li><strong>Technical data</strong> — device, log and usage information generated when you interact with the platform.</li>
          </ul>
        </LegalSection>

        <LegalSection title="How we use it">
          <ul>
            <li>To provide and operate the service — scheduling, consultations, prescriptions, lab workflows, referrals and payouts.</li>
            <li>To verify professional credentials and maintain trust and safety.</li>
            <li>To process payments and wallet transactions, including referral credits.</li>
            <li>To communicate with you, provide support, and send service notifications.</li>
            <li>To secure the platform, prevent abuse, and comply with legal obligations.</li>
          </ul>
        </LegalSection>

        <LegalSection title="Data sharing">
          <p>
            We do not sell your personal data. We share information only as needed to run the service — for
            example, with the counterpart in a booking or referral, with service providers acting on our
            behalf (such as authentication, hosting, cloud storage and payment processing), or where required
            by law.
          </p>
        </LegalSection>

        <LegalSection title="Data retention">
          <p>
            We retain data for as long as your account is active and as needed to provide the service, meet
            legal and regulatory requirements, resolve disputes and enforce agreements. Some records (for
            example, financial and audit logs) may be retained for longer where the law requires.
          </p>
        </LegalSection>

        <LegalSection title="Your rights">
          <p>
            Subject to applicable law (including India’s Digital Personal Data Protection Act), you may have
            rights to access, correct, update or delete your personal data, and to withdraw consent. To
            exercise these rights, contact us using the details below.
          </p>
        </LegalSection>

        <LegalSection title="Contact for privacy requests">
          <p>
            For privacy questions or requests, contact <a href="mailto:privacy@knockmedic.com">privacy@knockmedic.com</a>
            {' '}(placeholder — please confirm the correct address).
          </p>
        </LegalSection>
      </LegalPage>
    </MarketingLayout>
  );
}
