import { Link, useLocation } from 'react-router-dom';
import { useAccountStore } from '../../store/accountStore';

const accountTypeIcon: Record<string, string> = {
  Checking: '🏦',
  Savings: '💰',
  Cash: '💵',
  CreditCard: '💳',
};

interface Props {
  onClose?: () => void;
}

export function Sidebar({ onClose }: Props) {
  const accounts = useAccountStore((s) => s.accounts);
  const { pathname } = useLocation();

  return (
    <aside className="w-64 bg-slate-900 text-slate-200 flex flex-col h-full min-h-screen">
      <div className="px-6 py-5 border-b border-slate-700 flex items-center justify-between">
        <span className="text-xl font-bold text-white">EnvelopeVault</span>
        {/* Close button — mobile only */}
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-1 rounded text-slate-400 hover:text-white cursor-pointer"
            aria-label="Close menu"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"/>
            </svg>
          </button>
        )}
      </div>

      <nav className="flex-1 py-4 overflow-y-auto">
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

      <div className="px-4 py-3 border-t border-slate-700 text-xs text-slate-500 text-center">
        EnvelopeVault · Personal Finance
      </div>
    </aside>
  );
}

function NavItem({ to, active, icon, children }: {
  to: string; active: boolean; icon: string; children: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-3 px-4 py-3 mx-2 rounded-lg text-sm transition-colors min-h-[44px] ${
        active ? 'bg-slate-700 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
      }`}
    >
      <span className="shrink-0">{icon}</span>
      <span className="flex items-center gap-2 flex-1 min-w-0">{children}</span>
    </Link>
  );
}
