import { useState } from 'react';
import { envelopesApi } from '../../api/envelopes';
import { CurrencyDisplay } from '../shared/CurrencyDisplay';
import { EnvelopeProgressBar } from './EnvelopeProgressBar';
import { EnvelopeForm } from './EnvelopeForm';
import { Modal } from '../shared/Modal';
import { ConfirmDialog } from '../shared/ConfirmDialog';
import type { Envelope } from '../../types';

interface Props {
  envelope: Envelope;
  onUpdate: (e: Envelope) => void;
  onDelete: (id: number) => void;
}

export function EnvelopeCard({ envelope, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const handleDelete = async () => {
    await envelopesApi.delete(envelope.id);
    onDelete(envelope.id);
    setConfirming(false);
  };

  return (
    <>
      <div className={`bg-white rounded-xl border border-slate-200 p-4 ${!envelope.isActive ? 'opacity-60' : ''}`}>
        <div className="flex items-start justify-between mb-2">
          <div>
            <h4 className="font-medium text-slate-800 text-sm">{envelope.name}</h4>
            {!envelope.isActive && <span className="text-xs text-slate-400">Inactive</span>}
          </div>
          <div className="flex gap-1">
            <button onClick={() => setEditing(true)} className="p-1 text-slate-400 hover:text-blue-500 cursor-pointer" title="Edit">
              ✏️
            </button>
            <button onClick={() => setConfirming(true)} className="p-1 text-slate-400 hover:text-red-500 cursor-pointer" title="Delete">
              🗑️
            </button>
          </div>
        </div>

        <EnvelopeProgressBar budgeted={envelope.budgetedAmount} spent={envelope.spent} />

        <div className="flex justify-between mt-2 text-xs text-slate-500">
          <span><CurrencyDisplay amount={envelope.spent} /> spent</span>
          <span>of <CurrencyDisplay amount={envelope.budgetedAmount} /></span>
        </div>

        <div className="mt-1 text-sm font-medium">
          <CurrencyDisplay
            amount={envelope.remaining}
            colored
            className={envelope.remaining < 0 ? 'text-red-500' : 'text-emerald-600'}
          />
          <span className="text-slate-400 text-xs ml-1">remaining</span>
        </div>
      </div>

      {editing && (
        <Modal title="Edit Envelope" onClose={() => setEditing(false)}>
          <EnvelopeForm
            accountId={envelope.accountId}
            existing={envelope}
            onDone={(e) => { onUpdate(e); setEditing(false); }}
            onCancel={() => setEditing(false)}
          />
        </Modal>
      )}

      {confirming && (
        <ConfirmDialog
          message={`Delete envelope "${envelope.name}"? This will remove all allocations.`}
          onConfirm={handleDelete}
          onCancel={() => setConfirming(false)}
        />
      )}
    </>
  );
}
