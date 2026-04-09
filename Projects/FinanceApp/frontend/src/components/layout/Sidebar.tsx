import { Link, useLocation } from 'react-router-dom';
import { useAccountStore } from '../../store/accountStore';

const accountTypeIcon: Record<string, string> = {
  Checking: '🏦',
  Savings: '💰',
  Cash: '💵',
  CreditCard: '💳',
};

export function Sidebar() {
  const accounts = useAccountStore((s) => s.accounts);
  const { pathname } = useLocation();

  return (
    <aside className="w-64 bg-slate-900 text-slate-200 flex flex-col min-h-screen">
      <div className="px-6 py-5 border-b border-slate-700">
        <span className="text-xl font-bold text-white">EnvelopeVault</span>
      </div>

      <nav className="flex-1 py-4">
        <NavItem to="/" active={pathname === '/'} icon="📊">Dashboard</NavItem>
        <NavItem to="/transactions" active={pathname === '/transactions'} icon="📋">All Transactions</NavItem>

        {accounts.length > 0 && (
          <>
            <div className="px-4 pt-5 pb-1 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Accounts
            </div>
            {accounts.map((a) => (
              <NavItem
                key={a.id}
                to={`/accounts/${a.id}`}
                active={pathname === `/accounts/${a.id}`}
                icon={accountTypeIcon[a.type] ?? '🏦'}
              >
                <span className="truncate">{a.name}</span>
                {a.unallocatedTransactionCount > 0 && (
                  <span className="ml-auto bg-amber-500 text-white text-xs rounded-full px-1.5 py-0.5 shrink-0">
                    {a.unallocatedTransactionCount}
                  </span>
                )}
              </NavItem>
            ))}
          </>
        )}
      </nav>
    </aside>
  );
}

function NavItem({ to, active, icon, children }: {
  to: string; active: boolean; icon: string; children: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg text-sm transition-colors ${
        active ? 'bg-slate-700 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
      }`}
    >
      <span>{icon}</span>
      {children}
    </Link>
  );
}
