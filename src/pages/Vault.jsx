import { ROUTES } from '../lib/routing';
import PayoutView from '../features/payout/PayoutView';
import { getVault, getVaultLedger, getVaultWithdrawals, updateVaultBank, requestVaultWithdrawal } from '../lib/doctorApi';

const NAV = [
  { label: 'Dashboard', to: ROUTES.DASHBOARD },
  { label: 'Appointments', to: ROUTES.APPOINTMENTS },
  { label: 'Referrals', to: ROUTES.REFERRALS },
  { label: 'Availability', to: ROUTES.AVAILABILITY },
  { label: 'Vault', to: ROUTES.VAULT },
  { label: 'Profile', to: ROUTES.PROFILE }, 
  { label: 'Support', to: ROUTES.SUPPORT },
];

const api = {
  getSummary: getVault,
  getLedger: getVaultLedger,
  getWithdrawals: getVaultWithdrawals,
  updateBank: updateVaultBank,
  requestWithdrawal: requestVaultWithdrawal,
};

export default function Vault() {
  return <PayoutView api={api} title="Vault" subtitle="Your earnings, bank account and withdrawals" nav={NAV} />;
}
