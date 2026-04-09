import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAccountStore } from '../store/accountStore';
import { AccountForm } from '../components/accounts/AccountForm';
import { EnvelopeList } from '../components/envelopes/EnvelopeList';
import { TransactionList } from '../components/transactions/TransactionList';
import { Modal } from '../components/shared/Modal';
import { CurrencyDisplay } from '../components/shared/CurrencyDisplay';

const TYPE_ICONS: Record<string, string> = {
  Checking: '🏦', Savings: '💰', Cash: '💵', CreditCard: '💳',
};

export function AccountDetailPage() {
  const { id } = useParams<{ id: string }>();
  const accountId = Number(id);
  const navigate = useNavigate();
  const { fetchAccount, selectedAccount, fetchAccounts } = useAccountStore();
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    fetchAccount(accountId);
  }, [accountId, fetchAccount]);

  if (!selectedAccount || selectedAccount.id !== accountId) {
    return <div className="p-8 text-slate-400">Loading…</div>;
  }

  const a = selectedAccount;

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto">
      <button onClick={() => navigate('/')} className="text-sm text-slate-400 hover:text-slate-600 mb-4 cursor-pointer min-h-[44px] flex items-center">
        ← Back to Dashboard
      </button>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-6 mb-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-3xl shrink-0">{TYPE_ICONS[a.type] ?? '🏦'}</span>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-800 truncate">{a.name}</h1>
              <p className="text-slate-400 text-sm">{a.type}</p>
              {a.notes && <p className="text-slate-500 text-sm mt-0.5">{a.notes}</p>}
            </div>
          </div>
          <div className="text-right shrink-0">
            <CurrencyDisplay amount={a.balance} colored className="text-2xl sm:text-3xl font-bold" />
            <p className="text-slate-400 text-xs mt-1">Current Balance</p>
            <button
              onClick={() => setEditing(true)}
              className="mt-2 text-sm text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              Edit
            </button>
          </div>
        </div>
      </div>

      <div className="mb-8">
        <EnvelopeList accountId={accountId} />
      </div>

      <TransactionList accountId={accountId} />

      {editing && (
        <Modal title="Edit Account" onClose={() => setEditing(false)}>
          <AccountForm
            existing={{ ...a, envelopeCount: a.envelopes.length, unallocatedTransactionCount: 0 }}
            onDone={() => {
              setEditing(false);
              fetchAccount(accountId);
              fetchAccounts();
            }}
          />
        </Modal>
      )}
    </div>
  );
}
