import { useEffect, useState } from 'react';
import { envelopesApi } from '../../api/envelopes';
import { EnvelopeCard } from './EnvelopeCard';
import { EnvelopeForm } from './EnvelopeForm';
import { Modal } from '../shared/Modal';
import type { Envelope } from '../../types';

interface Props {
  accountId: number;
}

export function EnvelopeList({ accountId }: Props) {
  const [envelopes, setEnvelopes] = useState<Envelope[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    envelopesApi.getByAccount(accountId)
      .then(setEnvelopes)
      .finally(() => setLoading(false));
  }, [accountId]);

  const handleUpdate = (updated: Envelope) =>
    setEnvelopes((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));

  const handleDelete = (id: number) =>
    setEnvelopes((prev) => prev.filter((e) => e.id !== id));

  if (loading) return <div className="text-slate-400 text-sm py-4">Loading envelopes…</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-slate-700">Envelopes</h3>
        <button
          onClick={() => setShowAdd(true)}
          className="text-sm text-blue-600 hover:text-blue-700 font-medium cursor-pointer"
        >
          + Add Envelope
        </button>
      </div>

      {envelopes.length === 0 ? (
        <p className="text-slate-400 text-sm py-4">No envelopes yet. Add one to start budgeting.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {envelopes.map((e) => (
            <EnvelopeCard
              key={e.id}
              envelope={e}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {showAdd && (
        <Modal title="Add Envelope" onClose={() => setShowAdd(false)}>
          <EnvelopeForm
            accountId={accountId}
            onDone={(e) => { setEnvelopes((prev) => [...prev, e]); setShowAdd(false); }}
            onCancel={() => setShowAdd(false)}
          />
        </Modal>
      )}
    </div>
  );
}
