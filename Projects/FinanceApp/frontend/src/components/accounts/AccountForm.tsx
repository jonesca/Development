import { useState } from 'react';
import { accountsApi } from '../../api/accounts';
import { useAccountStore } from '../../store/accountStore';
import type { Account, AccountType, CreateAccountRequest } from '../../types';

interface Props {
  existing?: Account;
  onDone: () => void;
}

const ACCOUNT_TYPES: AccountType[] = ['Checking', 'Savings', 'Cash', 'CreditCard'];

export function AccountForm({ existing, onDone }: Props) {
  const { addAccount, updateAccount } = useAccountStore();
  const [name, setName] = useState(existing?.name ?? '');
  const [type, setType] = useState<AccountType>(existing?.type ?? 'Checking');
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Name is required'); return; }
    setSaving(true);
    try {
      const req: CreateAccountRequest = { name: name.trim(), type, notes: notes || undefined };
      if (existing) {
        const updated = await accountsApi.update(existing.id, req);
        updateAccount(updated);
      } else {
        const created = await accountsApi.create(req);
        addAccount(created);
      }
      onDone();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Account Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g. Main Checking"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value as AccountType)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {ACCOUNT_TYPES.map((t) => (
            <option key={t} value={t}>{t === 'CreditCard' ? 'Credit Card' : t}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Notes (optional)</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
      </div>
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <div className="flex gap-3 justify-end pt-2">
        <button type="button" onClick={onDone} className="px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 cursor-pointer">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700 disabled:opacity-50 cursor-pointer">
          {saving ? 'Saving…' : existing ? 'Update' : 'Create Account'}
        </button>
      </div>
    </form>
  );
}
