import { useEffect, type ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { useAccountStore } from '../../store/accountStore';

export function AppShell({ children }: { children: ReactNode }) {
  const fetchAccounts = useAccountStore((s) => s.fetchAccounts);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
