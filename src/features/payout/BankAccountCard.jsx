import { useState } from 'react';

const inputCls = 'w-full rounded-lg border border-border px-3 py-2 text-sm text-navy outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20';

export default function BankAccountCard({ bank, onSave }) {
  const [editing, setEditing] = useState(!bank?.hasBank);
  const [f, setF] = useState({ accountNumber: '', ifscCode: bank?.ifsc || '', accountHolderName: bank?.accountHolderName || '', bankName: bank?.bankName || '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));

  const save = async () => {
    if (!/^\d{6,18}$/.test(f.accountNumber)) { setError('Enter a valid account number.'); return; }
    if (!/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/.test(f.ifscCode)) { setError('Enter a valid IFSC code.'); return; }
    if (!f.accountHolderName.trim()) { setError('Enter the account holder name.'); return; }
    setError(''); setSaving(true);
    try {
      await onSave({ accountNumber: f.accountNumber.trim(), ifscCode: f.ifscCode.trim().toUpperCase(), accountHolderName: f.accountHolderName.trim(), bankName: f.bankName.trim() });
      setEditing(false);
      setF((s) => ({ ...s, accountNumber: '' }));
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not save the bank account.');
    } finally { setSaving(false); }
  };

  return (
    <div className="rounded-2xl bg-white p-5 ring-1 ring-border">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-navy">Payout bank account</h3>
        {bank?.hasBank && !editing && (
          <button type="button" onClick={() => setEditing(true)} className="text-xs font-medium text-primary hover:underline">Edit</button>
        )}
      </div>

      {bank?.hasBank && !editing ? (
        <div className="space-y-1 text-sm">
          <p className="font-medium text-navy">{bank.accountHolderName}</p>
          <p className="text-text-secondary">{bank.accountNumberMasked} · {bank.ifsc}</p>
          {bank.bankName && <p className="text-text-tertiary">{bank.bankName}</p>}
        </div>
      ) : (
        <div className="space-y-3">
          {!bank?.hasBank && <p className="text-sm text-text-tertiary">Add a bank account to receive withdrawals.</p>}
          <input className={inputCls} placeholder="Account number" inputMode="numeric" value={f.accountNumber} onChange={(e) => set('accountNumber', e.target.value)} />
          <input className={inputCls} placeholder="IFSC code" value={f.ifscCode} onChange={(e) => set('ifscCode', e.target.value)} />
          <input className={inputCls} placeholder="Account holder name" value={f.accountHolderName} onChange={(e) => set('accountHolderName', e.target.value)} />
          <input className={inputCls} placeholder="Bank name (optional)" value={f.bankName} onChange={(e) => set('bankName', e.target.value)} />
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="flex gap-2">
            <button type="button" onClick={save} disabled={saving}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-hover disabled:opacity-60">
              {saving ? 'Saving…' : 'Save account'}
            </button>
            {bank?.hasBank && <button type="button" onClick={() => { setEditing(false); setError(''); }} className="rounded-lg px-4 py-2 text-sm text-text-secondary hover:bg-surface-secondary">Cancel</button>}
          </div>
        </div>
      )}
    </div>
  );
}
