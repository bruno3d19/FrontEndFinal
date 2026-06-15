import { Injectable, computed, signal } from '@angular/core';

export type UserRole = 'client' | 'admin' | 'kitchen' | 'delivery';

export interface AuthSession {
  email: string;
  name: string;
  role: UserRole;
}

export interface StoredAccount extends AuthSession {
  password: string;
}

export interface AuthResult {
  ok: boolean;
  error?: string;
}

export interface SendPasswordRecoveryResult {
  ok: boolean;
  code: 'email_sent' | 'email_not_found' | 'generic_error';
}

interface AuthGateway {
  sendPasswordRecovery(email: string): Promise<SendPasswordRecoveryResult>;
}

class MockAuthGateway implements AuthGateway {
  private readonly knownEmails = new Set([
    'vitortozeti@gmail.com',
    'cliente@teste.com',
    'demo@bomrango.com',
  ]);

  async sendPasswordRecovery(email: string): Promise<SendPasswordRecoveryResult> {
    await new Promise((resolve) => setTimeout(resolve, 1200));

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      return { ok: false, code: 'generic_error' };
    }

    if (this.knownEmails.has(normalizedEmail) || this.hasRegisteredAccount(normalizedEmail)) {
      return { ok: true, code: 'email_sent' };
    }

    return { ok: false, code: 'email_not_found' };
  }

  private hasRegisteredAccount(email: string): boolean {
    const raw = localStorage.getItem('bomrango_accounts');
    if (!raw) return false;

    try {
      const accounts = JSON.parse(raw) as StoredAccount[];
      return accounts.some((account) => account.email === email);
    } catch {
      return false;
    }
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly sessionStorageKey = 'bomrango_session';
  private readonly accountsStorageKey = 'bomrango_accounts';
  private readonly gateway: AuthGateway = new MockAuthGateway();

  private readonly session = signal<AuthSession | null>(this.readSession());

  readonly currentUser = this.session.asReadonly();
  readonly isAuthenticated = computed(() => this.currentUser() !== null);

  sendPasswordRecovery(email: string): Promise<SendPasswordRecoveryResult> {
    return this.gateway.sendPasswordRecovery(email);
  }

  login(email: string, password: string): AuthResult {
    const normalizedEmail = this.normalizeEmail(email);
    if (!normalizedEmail) {
      return { ok: false, error: 'Informe um email valido.' };
    }

    const account = this.findAccount(normalizedEmail);
    if (account) {
      if (account.password !== password) {
        return { ok: false, error: 'Senha incorreta.' };
      }

      this.setSession({
        email: account.email,
        name: account.name,
        role: account.role,
      });
      return { ok: true };
    }

    this.setSession({
      email: normalizedEmail,
      name: this.nameFromEmail(normalizedEmail),
      role: 'client',
    });
    return { ok: true };
  }

  signup(email: string, password: string, role: UserRole): AuthResult {
    const normalizedEmail = this.normalizeEmail(email);
    if (!normalizedEmail) {
      return { ok: false, error: 'Informe um email valido.' };
    }

    if (this.findAccount(normalizedEmail)) {
      return { ok: false, error: 'Este email ja esta cadastrado.' };
    }

    const account: StoredAccount = {
      email: normalizedEmail,
      name: this.nameFromEmail(normalizedEmail),
      role,
      password,
    };

    this.saveAccount(account);
    this.setSession({
      email: account.email,
      name: account.name,
      role: account.role,
    });

    return { ok: true };
  }

  logout(): void {
    this.setSession(null);
  }

  private setSession(session: AuthSession | null): void {
    this.session.set(session);

    if (session) {
      sessionStorage.setItem(this.sessionStorageKey, JSON.stringify(session));
      return;
    }

    sessionStorage.removeItem(this.sessionStorageKey);
  }

  private readSession(): AuthSession | null {
    const raw = sessionStorage.getItem(this.sessionStorageKey);
    if (!raw) return null;

    try {
      const session = JSON.parse(raw) as AuthSession;
      if (!session.email) return null;
      return {
        email: this.normalizeEmail(session.email),
        name: session.name || this.nameFromEmail(session.email),
        role: session.role ?? 'client',
      };
    } catch {
      return null;
    }
  }

  private readAccounts(): StoredAccount[] {
    const raw = localStorage.getItem(this.accountsStorageKey);
    if (!raw) return [];

    try {
      return JSON.parse(raw) as StoredAccount[];
    } catch {
      return [];
    }
  }

  private saveAccount(account: StoredAccount): void {
    const accounts = this.readAccounts().filter((item) => item.email !== account.email);
    accounts.push(account);
    localStorage.setItem(this.accountsStorageKey, JSON.stringify(accounts));
  }

  private findAccount(email: string): StoredAccount | undefined {
    return this.readAccounts().find((account) => account.email === email);
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  private nameFromEmail(email: string): string {
    const localPart = email.split('@')[0] ?? email;
    return localPart.replace(/[._-]+/g, ' ').trim() || email;
  }
}
