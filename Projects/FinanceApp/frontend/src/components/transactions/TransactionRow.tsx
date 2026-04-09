import { useState } from 'react';
import { transactionsApi } from '../../api/transactions';
import { CurrencyDisplay } from '../shared/CurrencyDisplay';
import { Modal } from '../shared/Modal';
import { ConfirmDialog } from '../shared/ConfirmDialog';
import { TransactionForm } from './TransactionForm';
import type { Transaction } from '../../types';

interface Props {
  transaction: Transaction;
  onUpdate: (t: Transaction) => void;
  onDelete: (id: number) => void;
}

const typeColor: Record<string, string> = {
  Income: 'bg-emerald-100 text-emerald-700',
  Expense: 'bg-red-100 text-red-600',
  Transfer: 'bg-blue-100 text-blue-600',
};

export function TransactionRow({ transaction: t, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const handleDelete = async () => {
    await transactionsApi.delete(t.id);
    onDelete(t.id);
    setConfirming(false);
  };

  const signedAmount = t.type === 'Income' ? t.amount : -t.amount;

  return (
    <>
      <div
        className={`flex items-center gap-3 px-4 py-3 border-b border-slate-100 hover:bg-slate-50 transition-colors ${!t.isFullyAllocated ? 'border-l-2 border-l-amber-400' : ''}`}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeColor[t.type]}`}>{t.type}</span>
            <span className="font-medium text-slate-800 text-sm truncate">{t.payee}</span>
            {t.isReconciled && <span className="text-emerald-500 text-xs">✓</span>}
            {!t.isFullyAllocated && <span className="text-amber-500 text-xs" title="Not fully allocated">⚠</span>}
          </div>
          {t.description && <p className="text-xs text-slate-400 mt-0.5 truncate">{t.description}</p>}
          {t.allocations.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {t.allocations.map((a) => (
                <span key={a.id} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full cursor-pointer"
                  onClick={() => setExpanded(!expanded)}>
                  {a.envelopeName}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="text-right shrink-0">
          <CurrencyDisplay amount={signedAmount} colored className="text-sm font-semibold" />
          <div className="text-xs text-slate-400 mt-0.5">
            {new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </div>
        </div>

        <div className="flex gap-1 shrink-0">
          <button onClick={() => setEditing(true)} className="p-1 text-slate-400 hover:text-blue-500 cursor-pointer" title="Edit">✏️</button>
          <button onClick={() => setConfirming(true)} className="p-1 text-slate-400 hover:text-red-500 cursor-pointer" title="Delete">🗑️</button>
        </div>
      </div>

      {expanded && t.allocations.length > 0 && (
        <div className="bg-slate-50 px-6 py-2 border-b border-slate-100 text-xs text-slate-500 space-y-0.5">
          {t.allocations.map((a) => (
            <div key={a.id} className="flex justify-between">
              <span>{a.envelopeName}{a.note ? ` — ${a.note}` : ''}</span>
              <CurrencyDisplay amount={a.amount} />
            </div>
          ))}
        </div>
      )}

      {editing && (
        <Modal title="Edit Transaction" onClose={() => setEditing(false)} size="lg">
          <TransactionForm
            accountId={t.accountId}
            existing={t}
            onDone={(updated) => { onUpdate(updated); setEditing(false); }}
            onCancel={() => setEditing(false)}
          />
        </Modal>
      )}

      {confirming && (
        <ConfirmDialog
          message={`Delete transaction "${t.payee}" for $${t.amount.toFixed(2)}?`}
          onConfirm={handleDelete}
          onCancel={() => setConfirming(false)}
        />
      )}
    </>
  );
}
