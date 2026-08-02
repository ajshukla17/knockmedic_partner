import { ROUTES } from '../lib/routing';
import PayoutView from '../features/payout/PayoutView';
import { getLabWallet, getLabWalletLedger, getLabWalletWithdrawals, updateLabWalletBank, requestLabWalletWithdrawal } from '../lib/labApi';

const NAV = [
  { label: 'Dashboard', to: ROUTES.LAB_DASHBOARD },
  { label: 'Bookings', to: ROUTES.LAB_BOOKINGS },
  { label: 'Test Catalog', to: ROUTES.TEST_CATALOG },
  { label: 'Availability', to: ROUTES.LAB_AVAILABILITY },
  { label: 'Wallet', to: ROUTES.WALLET },
  { label: 'Profile', to: ROUTES.LAB_PROFILE },
];

const api = {
  getSummary: getLabWallet,
  getLedger: getLabWalletLedger,
  getWithdrawals: getLabWalletWithdrawals,
  updateBank: updateLabWalletBank,
  requestWithdrawal: requestLabWalletWithdrawal,
};

export default function LabWallet() {
  return <PayoutView api={api} title="Wallet" subtitle="Your revenue, bank account and withdrawals" nav={NAV} />;
}
