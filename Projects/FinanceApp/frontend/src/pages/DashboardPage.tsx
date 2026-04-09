import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { summaryApi } from '../api/summary';
import { accountsApi } from '../api/accounts';
import { useAccountStore } from '../store/accountStore';
import { AccountForm } from '../components/accounts/AccountForm';
import { Modal } from '../components/shared/Modal';
import { CurrencyDisplay } from '../components/shared/CurrencyDisplay';
import { EnvelopeProgressBar } from '../components/envelopes/EnvelopeProgressBar';
import type { DashboardSummary } from '../types';

export function DashboardPage() {
  const { accounts, fetchAccounts, removeAccount } = useAccountStore();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    summaryApi.getDashboard().then(setSummary);
  }, [accounts]);

  const handleDeleteAccount = async (id: number) => {
    if (!confirm('Delete this account and all its data?')) return;
    await accountsApi.delete(id);
    removeAccount(id);
    fetchAccounts();
  };

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
          {summary && (
            <p className="text-slate-500 text-sm mt-1">
              {summary.totalAccounts} accounts · Total balance:{' '}
              <CurrencyDisplay amount={summary.totalBalance} colored />
              {summary.unallocatedTransactions > 0 && (
                <span className="ml-2 text-amber-600">
                  · {summary.unallocatedTransactions} unallocated
                </span>
              )}
            </p>
          )}
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 cursor-pointer min-h-[44px] flex items-center"
        >
          + New Account
        </button>
      </div>

      {accounts.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <div className="text-5xl mb-4">🏦</div>
          <p className="text-lg font-medium text-slate-600">No accounts yet</p>
          <p className="text-sm mt-1">Create your first account to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(summary?.accounts ?? accounts.map((a) => ({ ...a, envelopes: [], unallocatedCount: a.unallocatedTransactionCount }))).map((acct) => (
            <div key={acct.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 flex items-start justify-between border-b border-slate-100">
                <div>
                  <Link to={`/accounts/${acct.id}`} className="font-semibold text-slate-800 hover:text-blue-600 text-lg">
                    {acct.name}
                  </Link>
                  <p className="text-xs text-slate-400 mt-0.5">{acct.type}</p>
                </div>
                <div className="text-right">
                  <CurrencyDisplay amount={acct.balance} colored className="text-xl font-bold" />
                  {acct.unallocatedCount > 0 && (
                    <span className="block text-xs text-amber-600 mt-0.5">
                      {acct.unallocatedCount} unallocated
                    </span>
                  )}
                </div>
              </div>

              {'envelopes' in acct && acct.envelopes.length > 0 && (
                <div className="px-5 py-3 space-y-2">
                  {acct.envelopes.slice(0, 4).map((env) => (
                    <div key={env.id}>
                      <div className="flex justify-between text-xs text-slate-500 mb-1">
                        <span>{env.name}</span>
                        <span>
                          <CurrencyDisplay amount={env.spent} /> / <CurrencyDisplay amount={env.budgeted} />
                        </span>
                      </div>
                      <EnvelopeProgressBar budgeted={env.budgeted} spent={env.spent} />
                    </div>
                  ))}
                  {acct.envelopes.length > 4 && (
                    <p className="text-xs text-slate-400 text-center pt-1">+{acct.envelopes.length - 4} more</p>
                  )}
                </div>
              )}

              <div className="px-5 py-3 bg-slate-50 flex gap-3">
                <Link to={`/accounts/${acct.id}`}
                  className="flex-1 text-center text-sm text-blue-600 hover:text-blue-700 font-medium">
                  View Account →
                </Link>
                <button onClick={() => handleDeleteAccount(acct.id)}
                  className="text-sm text-red-400 hover:text-red-600 cursor-pointer">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <Modal title="New Account" onClose={() => setShowAdd(false)}>
          <AccountForm onDone={() => { setShowAdd(false); fetchAccounts(); }} />
        </Modal>
      )}
    </div>
  );
}
