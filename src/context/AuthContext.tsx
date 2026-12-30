import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Role, User } from '@/types';
import { services } from '@/services';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '@/constants';

interface AuthValue {
  users: Record<Role, User | null>;
  ready: boolean;
  login: (role: Role, email: string, password: string) => Promise<User>;
  loginDemo: (role: Role) => Promise<User>;
  register: typeof services.auth.register;
  logout: (role: Role) => Promise<void>;
}
const AuthContext = createContext<AuthValue | null>(null);

const ROLE_LIST: Role[] = ['customer', 'technician', 'admin'];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<AuthValue['users'] | null>(null);
  const put = (role: Role, user: User | null) => setUsers((u) => (u ? { ...u, [role]: user } : u));

  // Follows sessions changed by another tab, another pane or a demo reset.
  useEffect(() => {
    let run = 0;
    const load = async () => {
      const mine = ++run;
      const [customer, technician, admin] = await Promise.all(ROLE_LIST.map((r) => services.auth.currentUser(r)));
      if (mine === run) setUsers({ customer: customer ?? null, technician: technician ?? null, admin: admin ?? null });
    };
    void load();
    const stop = services.changes.subscribe(() => void load());
    return () => { run = -1; stop(); };
  }, []);

  // Sign-in and sign-out apply here at once, so route guards never see a stale session.
  const login = async (role: Role, email: string, password: string) => {
    const user = await services.auth.login({ role, email, password });
    put(role, user);
    return user;
  };
  const value: AuthValue = {
    users: users ?? { customer: null, technician: null, admin: null },
    ready: users !== null,
    login,
    loginDemo: (role) => login(role, DEMO_ACCOUNTS[role].email, DEMO_PASSWORD),
    register: async (input) => { const user = await services.auth.register(input); put('customer', user); return user; },
    logout: async (role) => { await services.auth.logout(role); put(role, null); },
  };
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}

/** The signed-in user for a role. Only use below a RequireRole guard. */
export function useCurrentUser(role: Role): User {
  const user = useAuth().users[role];
  if (!user) throw new Error(`No ${role} session`);
  return user;
}
