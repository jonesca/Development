import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { transactionsApi } from '../api/transactions';
import { useAccountStore } from '../store/accountStore';
import { TransactionRow } from '../components/transactions/TransactionRow';
import { CurrencyDisplay } from '../components/shared/CurrencyDisplay';
import type { Transaction, TransactionType } from '../types';

export function TransactionsPage() {
  const { accounts } = useAccountStore();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TransactionType | ''>('');

  useEffect(() => {
    if (accounts.length === 0) return;
    setLoading(true);
    Promise.all(
      accounts.map((a) =>
        transactionsApi.getByAccount(a.id, {
          pageSize: 50,
          search: search || undefined,
          type: typeFilter || undefined,
        })
      )
    ).then((results) => {
      const all = results.flatMap((r) => r.items);
      all.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setTransactions(all);
    }).finally(() => setLoading(false));
  }, [accounts, search, typeFilter]);

  const handleUpdate = (updated: Transaction) =>
    setTransactions((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  const handleDelete = (id: number) =>
    setTransactions((prev) => prev.filter((t) => t.id !== id));

  const accountName = (id: number) => accounts.find((a) => a.id === id)?.name ?? '';

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">All Transactions</h1>
        {transactions.length > 0 && (
          <span className="text-slate-500 text-sm">{transactions.length} transactions</span>
        )}
      </div>

      <div className="flex gap-3 mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search payee…"
          className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as TransactionType | '')}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none"
        >
          <option value="">All Types</option>
          <option>Income</option>
          <option>Expense</option>
          <option>Transfer</option>
        </select>
      </div>

      {accounts.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <p>No accounts yet. <Link to="/" className="text-blue-600 hover:underline">Create one</Link> first.</p>
        </div>
      ) : loading ? (
        <div className="text-center py-16 text-slate-400">Loading…</div>
      ) : transactions.length === 0 ? (
        <div className="text-center py-16 text-slate-400">No transactions found.</div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {transactions.map((t) => (
            <div key={t.id}>
              <div className="px-4 pt-2 pb-0 text-xs text-slate-400">
                <Link to={`/accounts/${t.accountId}`} className="hover:text-blue-500">
                  {accountName(t.accountId)}
                </Link>
              </div>
              <TransactionRow transaction={t} onUpdate={handleUpdate} onDelete={handleDelete} />
            </div>
          ))}
        </div>
      )}

      {transactions.length > 0 && (
        <div className="mt-4 flex justify-between text-sm text-slate-500 px-1">
          <span>
            Total in: <CurrencyDisplay amount={transactions.filter(t => t.type === 'Income').reduce((s, t) => s + t.amount, 0)} colored />
          </span>
          <span>
            Total out: <CurrencyDisplay amount={-transactions.filter(t => t.type === 'Expense').reduce((s, t) => s + t.amount, 0)} colored />
          </span>
        </div>
      )}
    </div>
  );
}
