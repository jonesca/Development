import { useState } from 'react';
import { envelopesApi } from '../../api/envelopes';
import type { Envelope, CreateEnvelopeRequest } from '../../types';

interface Props {
  accountId: number;
  existing?: Envelope;
  onDone: (envelope: Envelope) => void;
  onCancel: () => void;
}

export function EnvelopeForm({ accountId, existing, onDone, onCancel }: Props) {
  const [name, setName] = useState(existing?.name ?? '');
  const [budget, setBudget] = useState(existing?.budgetedAmount.toString() ?? '');
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const budgetNum = parseFloat(budget);
    if (!name.trim()) { setError('Name is required'); return; }
    if (isNaN(budgetNum) || budgetNum < 0) { setError('Budget must be a valid positive number'); return; }
    setSaving(true);
    try {
      const req: CreateEnvelopeRequest = { name: name.trim(), budgetedAmount: budgetNum, notes: notes || undefined };
      let result: Envelope;
      if (existing) {
        result = await envelopesApi.update(existing.id, { ...req, isActive: existing.isActive });
      } else {
        result = await envelopesApi.create(accountId, req);
      }
      onDone(result);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Envelope Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g. Groceries"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Monthly Budget ($)</label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="0.00"
        />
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
        <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 cursor-pointer">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700 disabled:opacity-50 cursor-pointer">
          {saving ? 'Saving…' : existing ? 'Update' : 'Add Envelope'}
        </button>
      </div>
    </form>
  );
}
