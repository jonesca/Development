import { useEffect, useState } from 'react';
import { transactionsApi } from '../../api/transactions';
import { envelopesApi } from '../../api/envelopes';
import type {
  AllocationInput, CreateTransactionRequest, Envelope, Transaction, TransactionType
} from '../../types';

interface Props {
  accountId: number;
  existing?: Transaction;
  onDone: (t: Transaction) => void;
  onCancel: () => void;
}

const TYPES: TransactionType[] = ['Income', 'Expense', 'Transfer'];

interface AllocRow {
  envelopeId: number;
  amount: string;
  note: string;
}

export function TransactionForm({ accountId, existing, onDone, onCancel }: Props) {
  const [type, setType] = useState<TransactionType>(existing?.type ?? 'Expense');
  const [amount, setAmount] = useState(existing?.amount.toString() ?? '');
  const [payee, setPayee] = useState(existing?.payee ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [date, setDate] = useState(
    existing ? existing.date.slice(0, 10) : new Date().toISOString().slice(0, 10)
  );
  const [envelopes, setEnvelopes] = useState<Envelope[]>([]);
  const [rows, setRows] = useState<AllocRow[]>([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    envelopesApi.getByAccount(accountId).then((envs) => {
      setEnvelopes(envs.filter((e) => e.isActive));
      if (existing?.allocations.length) {
        setRows(existing.allocations.map((a) => ({
          envelopeId: a.envelopeId,
          amount: a.amount.toString(),
          note: a.note ?? '',
        })));
      } else if (envs.length > 0) {
        setRows([{ envelopeId: envs[0].id, amount: '', note: '' }]);
      }
    });
  }, [accountId, existing]);

  const totalAmount = parseFloat(amount) || 0;
  const allocatedTotal = rows.reduce((s, r) => s + (parseFloat(r.amount) || 0), 0);
  const remaining = Math.round((totalAmount - allocatedTotal) * 100) / 100;

  const updateRow = (i: number, field: keyof AllocRow, value: string) =>
    setRows((prev) => prev.map((r, idx) => idx === i ? { ...r, [field]: value } : r));

  const addRow = () => {
    const unusedEnv = envelopes.find((e) => !rows.some((r) => r.envelopeId === e.id));
    setRows((prev) => [...prev, { envelopeId: unusedEnv?.id ?? envelopes[0]?.id ?? 0, amount: '', note: '' }]);
  };

  const removeRow = (i: number) => setRows((prev) => prev.filter((_, idx) => idx !== i));

  const autoFill = () => {
    if (rows.length === 1) {
      setRows([{ ...rows[0], amount: totalAmount.toString() }]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(amount);
    if (!payee.trim()) { setError('Payee is required'); return; }
    if (isNaN(amountNum) || amountNum <= 0) { setError('Amount must be positive'); return; }
    if (rows.length > 0 && Math.abs(totalAmount - allocatedTotal) >= 0.01) {
      setError(`Allocations must sum to ${amountNum}. Remaining: $${remaining.toFixed(2)}`);
      return;
    }
    setSaving(true);
    setError('');
    try {
      const allocations: AllocationInput[] = rows.length > 0
        ? rows.map((r) => ({ envelopeId: r.envelopeId, amount: parseFloat(r.amount), note: r.note || undefined }))
        : undefined as unknown as AllocationInput[];

      const req: CreateTransactionRequest = {
        type, amount: amountNum, payee: payee.trim(),
        description: description || undefined, date,
        allocations: rows.length > 0 ? allocations : undefined,
      };

      let result: Transaction;
      if (existing) {
        result = await transactionsApi.update(existing.id, { ...req, isReconciled: existing.isReconciled });
        if (rows.length > 0) {
          await transactionsApi.replaceAllocations(existing.id, allocations);
          result = await transactionsApi.getById(existing.id);
        }
      } else {
        result = await transactionsApi.create(accountId, req);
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
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
          <select value={type} onChange={(e) => setType(e.target.value as TransactionType)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Amount ($)</label>
          <input type="number" min="0.01" step="0.01" value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0.00" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Payee</label>
        <input value={payee} onChange={(e) => setPayee(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g. Whole Foods" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
          <input value={description} onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Optional note" />
        </div>
      </div>

      {envelopes.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-slate-700">Allocate to Envelopes</label>
            {remaining !== 0 && rows.length === 1 && totalAmount > 0 && (
              <button type="button" onClick={autoFill}
                className="text-xs text-blue-600 hover:underline cursor-pointer">
                Fill ${totalAmount.toFixed(2)}
              </button>
            )}
          </div>

          <div className="space-y-2">
            {rows.map((row, i) => (
              <div key={i} className="flex gap-2 items-center">
                <select value={row.envelopeId}
                  onChange={(e) => updateRow(i, 'envelopeId', e.target.value)}
                  className="flex-1 border border-slate-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  {envelopes.map((env) => (
                    <option key={env.id} value={env.id}>{env.name}</option>
                  ))}
                </select>
                <input type="number" min="0.01" step="0.01" value={row.amount}
                  onChange={(e) => updateRow(i, 'amount', e.target.value)}
                  className="w-28 border border-slate-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00" />
                <button type="button" onClick={() => removeRow(i)}
                  className="text-slate-400 hover:text-red-500 text-lg leading-none cursor-pointer">&times;</button>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between mt-2">
            <button type="button" onClick={addRow}
              className="text-sm text-blue-600 hover:text-blue-700 cursor-pointer">
              + Add row
            </button>
            <span className={`text-sm font-medium ${Math.abs(remaining) < 0.01 ? 'text-emerald-600' : 'text-amber-600'}`}>
              {Math.abs(remaining) < 0.01 ? '✓ Fully allocated' : `$${remaining.toFixed(2)} remaining`}
            </span>
          </div>
        </div>
      )}

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <div className="flex gap-3 justify-end pt-2">
        <button type="button" onClick={onCancel}
          className="px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 cursor-pointer">
          Cancel
        </button>
        <button type="submit" disabled={saving}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700 disabled:opacity-50 cursor-pointer">
          {saving ? 'Saving…' : existing ? 'Update' : 'Add Transaction'}
        </button>
      </div>
    </form>
  );
}
