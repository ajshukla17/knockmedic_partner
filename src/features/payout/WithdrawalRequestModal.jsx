import { useState } from 'react';
import Modal from '../ui/Modal';
import { formatINR } from '../dashboard/money';

const newKey = () => (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `wd_${Date.now()}_${Math.random().toString(36).slice(2)}`);

export default function WithdrawalRequestModal({ available, bank, onClose, onSubmit }) {
  const [amount, setAmount] = useState(String(available));
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const amt = Number(amount);
  const invalid = !amt || Number.isNaN(amt) || amt < 1 || amt > available;

  const proceed = () => {
    if (invalid) { setError(amt > available ? 'Amount exceeds available balance.' : 'Enter a valid amount.'); return; }
    setError(''); setConfirming(true);
  };

  const submit = async () => {
    setSubmitting(true);
    setError('');
    try {
      await onSubmit({ amount: amt, idempotencyKey: newKey() });
      onClose();
    } catch (e) {
      setError(e?.response?.data?.message || 'Withdrawal failed. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <Modal title={confirming ? 'Confirm withdrawal' : 'Request withdrawal'} onClose={onClose} maxWidth="max-w-md">
      {!confirming ? (
        <>
          <p className="mb-4 text-sm text-text-tertiary">Available: <span className="font-semibold text-navy">{formatINR(available)}</span></p>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-navy">Amount (₹)</span>
            <input type="number" min="1" max={available} autoFocus value={amount} onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-lg border border-border px-3 py-2 text-navy outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20" />
          </label>
          <div className="mt-2 flex gap-2">
            {[0.25, 0.5, 1].map((p) => (
              <button key={p} type="button" onClick={() => setAmount(String(Math.floor(available * p)))}
                className="rounded-lg border border-border px-2.5 py-1 text-xs text-text-secondary hover:bg-surface-secondary">
                {p === 1 ? 'Max' : `${p * 100}%`}
              </button>
            ))}
          </div>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 font-medium text-text-secondary hover:bg-surface-secondary">Cancel</button>
            <button type="button" onClick={proceed} disabled={invalid}
              className="rounded-xl bg-primary px-6 py-2.5 font-medium text-white shadow-sm transition hover:bg-primary-hover disabled:opacity-50">Continue</button>
          </div>
        </>
      ) : (
        <>
          <div className="rounded-xl border border-border bg-primary-lighter p-4">
            <div className="flex justify-between py-1 text-sm"><span className="text-text-tertiary">Amount</span><span className="font-semibold text-navy">{formatINR(amt)}</span></div>
            <div className="flex justify-between py-1 text-sm"><span className="text-text-tertiary">To account</span><span className="font-medium text-navy">{bank?.accountNumberMasked}</span></div>
            {bank?.accountHolderName && <div className="flex justify-between py-1 text-sm"><span className="text-text-tertiary">Holder</span><span className="text-navy">{bank.accountHolderName}</span></div>}
            {bank?.ifsc && <div className="flex justify-between py-1 text-sm"><span className="text-text-tertiary">IFSC</span><span className="text-navy">{bank.ifsc}</span></div>}
          </div>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={() => setConfirming(false)} disabled={submitting} className="rounded-xl px-4 py-2.5 font-medium text-text-secondary hover:bg-surface-secondary disabled:opacity-50">Back</button>
            <button type="button" onClick={submit} disabled={submitting}
              className="rounded-xl bg-primary px-6 py-2.5 font-medium text-white shadow-sm transition hover:bg-primary-hover disabled:opacity-60">
              {submitting ? 'Requesting…' : 'Confirm & request'}
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}
