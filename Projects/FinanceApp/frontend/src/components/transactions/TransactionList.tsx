import { useEffect, useState } from 'react';
import { transactionsApi } from '../../api/transactions';
import { TransactionRow } from './TransactionRow';
import { TransactionForm } from './TransactionForm';
import { Modal } from '../shared/Modal';
import type { Transaction, TransactionType } from '../../types';

interface Props {
  accountId: number;
}

export function TransactionList({ accountId }: Props) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TransactionType | ''>('');
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState(true);

  const pageSize = 25;

  useEffect(() => {
    setLoading(true);
    transactionsApi.getByAccount(accountId, {
      page,
      pageSize,
      search: search || undefined,
      type: typeFilter || undefined,
    }).then((result) => {
      setTransactions(result.items);
      setTotalCount(result.totalCount);
    }).finally(() => setLoading(false));
  }, [accountId, page, search, typeFilter]);

  const handleUpdate = (updated: Transaction) =>
    setTransactions((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));

  const handleDelete = (id: number) =>
    setTransactions((prev) => prev.filter((t) => t.id !== id));

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-slate-700">Transactions</h3>
        <button
          onClick={() => setShowAdd(true)}
          className="text-sm bg-blue-600 text-white px-3 py-2.5 rounded-lg hover:bg-blue-700 cursor-pointer min-h-[44px] flex items-center"
        >
          + Add Transaction
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-2 mb-3">
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search payee…"
          className="flex-1 border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px]"
        />
        <select
          value={typeFilter}
          onChange={(e) => { setTypeFilter(e.target.value as TransactionType | ''); setPage(1); }}
          className="border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px]"
        >
          <option value="">All Types</option>
          <option>Income</option>
          <option>Expense</option>
          <option>Transfer</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="py-8 text-center text-slate-400 text-sm">Loading…</div>
        ) : transactions.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-sm">No transactions found.</div>
        ) : (
          transactions.map((t) => (
            <TransactionRow key={t.id} transaction={t} onUpdate={handleUpdate} onDelete={handleDelete} />
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-3 text-sm text-slate-500">
          <span>{totalCount} transactions</span>
          <div className="flex gap-2">
            <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1 rounded border border-slate-200 disabled:opacity-40 cursor-pointer hover:bg-slate-50">
              ‹ Prev
            </button>
            <span className="px-3 py-1">{page} / {totalPages}</span>
            <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 rounded border border-slate-200 disabled:opacity-40 cursor-pointer hover:bg-slate-50">
              Next ›
            </button>
          </div>
        </div>
      )}

      {showAdd && (
        <Modal title="Add Transaction" onClose={() => setShowAdd(false)} size="lg">
          <TransactionForm
            accountId={accountId}
            onDone={(t) => { setTransactions((prev) => [t, ...prev]); setShowAdd(false); }}
            onCancel={() => setShowAdd(false)}
          />
        </Modal>
      )}
    </div>
  );
}
