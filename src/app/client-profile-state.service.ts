import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { CLIENT_PROFILE_API_MOCK } from './mocks/client-profile-api.mock';
import { ClientOrder, ClientProfileDto, OrderStatus } from './models/client-profile.model';
import { AuthService } from './services/auth.service';

interface ProfileState {
  id: string;
  name: string;
  email: string;
  orders: ClientOrder[];
}

@Injectable({ providedIn: 'root' })
export class ClientProfileStateService {
  private readonly authService = inject(AuthService);
  private readonly profile = signal<ProfileState>(this.emptyProfile());

  readonly clientName = computed(() => this.profile().name);
  readonly clientEmail = computed(() => this.profile().email);
  readonly isLoggedIn = computed(() => this.authService.isAuthenticated());

  readonly orders = computed(() =>
    [...this.profile().orders].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  );

  readonly totalOrders = computed(() => this.orders().length);
  readonly totalSpent = computed(() => this.orders().reduce((sum, order) => sum + order.total, 0));
  readonly averageTicket = computed(() => {
    const count = this.totalOrders();
    if (!count) return 0;
    return this.totalSpent() / count;
  });
  readonly lastOrderDate = computed(() => this.orders()[0]?.createdAt ?? null);

  readonly frequencyLabel = computed(() => {
    const count = this.totalOrders();
    if (count <= 1) return 'Cliente Novo';
    if (count <= 5) return 'Recorrente';
    return 'Fiel';
  });

  readonly vipLabel = computed(() => {
    const spent = this.totalSpent();
    if (spent >= 1000) return 'VIP Gold';
    if (spent >= 400) return 'VIP Silver';
    return 'Regular';
  });

  readonly daysFromLastActivity = computed(() => {
    const lastOrder = this.lastOrderDate();
    if (!lastOrder) return 0;
    const diffMs = Date.now() - lastOrder.getTime();
    return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
  });

  readonly activeOrdersCount = computed(
    () => this.orders().filter((order) => this.isActive(order.status)).length
  );

  constructor() {
    effect(() => {
      const user = this.authService.currentUser();
      this.profile.set(user ? this.loadProfileForUser(user.email, user.name) : this.emptyProfile());
    });
  }

  getOrderById(orderId: string): ClientOrder | undefined {
    return this.orders().find((order) => order.id === orderId);
  }

  isActive(status: OrderStatus): boolean {
    return status === 'aguardando' || status === 'em_preparo' || status === 'pronto';
  }

  getStatusLabel(status: OrderStatus): string {
    if (status === 'aguardando') return 'Aguardando';
    if (status === 'em_preparo') return 'Em preparo';
    if (status === 'pronto') return 'Pronto para entrega';
    if (status === 'entregue') return 'Entregue';
    return 'Cancelado';
  }

  addOrder(order: {
    id: string;
    total: number;
    items: ClientOrder['items'];
    status: OrderStatus;
    createdAt: Date;
  }) {
    const user = this.authService.currentUser();
    if (!user) return;

    const generatedCode = this.generateVerificationCode();
    const nextOrder: ClientOrder = {
      id: order.id,
      total: order.total,
      status: order.status,
      createdAt: order.createdAt,
      items: order.items,
      verificationCode: this.isActive(order.status) ? generatedCode : undefined,
      verificationCodeExpiresAtIso: this.isActive(order.status)
        ? new Date(Date.now() + 1000 * 60 * 90).toISOString()
        : undefined,
    };

    this.profile.update((current) => ({
      ...current,
      email: user.email,
      name: current.name || user.name,
      orders: [nextOrder, ...current.orders.filter((item) => item.id !== order.id)],
    }));
    this.persistCurrentProfile();
  }

  updateOrderStatus(orderId: string, status: OrderStatus) {
    const user = this.authService.currentUser();
    if (!user) return;

    this.profile.update((current) => {
      const nextOrders = current.orders.map((order) => {
        if (order.id !== orderId) {
          return order;
        }

        if (status === 'entregue' || status === 'cancelado') {
          return {
            ...order,
            status,
            verificationCode: undefined,
            verificationCodeExpiresAtIso: undefined,
          };
        }

        return {
          ...order,
          status,
        };
      });

      return { ...current, orders: nextOrders };
    });
    this.persistCurrentProfile();
  }

  updateDisplayName(name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;

    this.profile.update((current) => ({ ...current, name: trimmed }));
    this.persistCurrentProfile();
  }

  private loadProfileForUser(email: string, fallbackName: string): ProfileState {
    const storageKey = this.profileStorageKey(email);
    const raw = localStorage.getItem(storageKey);

    if (raw) {
      try {
        return this.fromApiDto(JSON.parse(raw) as ClientProfileDto);
      } catch {
        localStorage.removeItem(storageKey);
      }
    }

    if (email === CLIENT_PROFILE_API_MOCK.email) {
      const seeded = this.fromApiDto(CLIENT_PROFILE_API_MOCK);
      this.persistProfile(email, seeded);
      return seeded;
    }

    const freshProfile: ProfileState = {
      id: `client-${email}`,
      name: fallbackName,
      email,
      orders: [],
    };
    this.persistProfile(email, freshProfile);
    return freshProfile;
  }

  private persistCurrentProfile() {
    const current = this.profile();
    if (!current.email) return;
    this.persistProfile(current.email, current);
  }

  private persistProfile(email: string, profile: ProfileState) {
    localStorage.setItem(this.profileStorageKey(email), JSON.stringify(this.toApiDto(profile)));
  }

  private profileStorageKey(email: string): string {
    return `bomrango_profile_${email.trim().toLowerCase()}`;
  }

  private fromApiDto(dto: ClientProfileDto): ProfileState {
    return {
      id: dto.id,
      name: dto.name,
      email: dto.email,
      orders: dto.orders.map((order) => ({
        ...order,
        createdAt: new Date(order.createdAtIso),
      })),
    };
  }

  private toApiDto(profile: ProfileState): ClientProfileDto {
    return {
      id: profile.id,
      name: profile.name,
      email: profile.email,
      orders: profile.orders.map((order) => ({
        id: order.id,
        createdAtIso: order.createdAt.toISOString(),
        total: order.total,
        status: order.status,
        items: order.items,
        verificationCode: order.verificationCode,
        verificationCodeExpiresAtIso: order.verificationCodeExpiresAtIso,
      })),
    };
  }

  private emptyProfile(): ProfileState {
    return {
      id: '',
      name: '',
      email: '',
      orders: [],
    };
  }

  private generateVerificationCode(): string {
    return `${Math.floor(1000 + Math.random() * 9000)}`;
  }
}
