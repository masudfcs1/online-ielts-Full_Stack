import { Prisma, Role } from '@prisma/client';
import { prisma } from '@/database';
import { queryPlatformAnalytics } from '@/shared/analytics.service';
import { recordAuditLog } from '@/shared/audit.service';

const DEFAULT_ROLE_PERMISSIONS: Record<Role, string[]> = {
  SUPER_ADMIN: ['*'],
  ADMIN: [
    'users:manage_lower',
    'content:crud',
    'tests:publish',
    'ai_evals:review',
    'support:manage',
  ],
  MANAGER: ['users:read', 'content:draft', 'reports:read'],
  EMPLOYEE: ['grading:assist', 'support:reply'],
  USER: ['tests:attempt', 'writing:submit', 'speaking:submit', 'study_plan:manage', 'ai_tutor:use'],
};

const DEFAULT_SETTINGS: Record<string, unknown> = {
  platform: {
    brandName: 'ScholarBand IELTS',
    supportEmail: 'support@scholarband.example',
    defaultLanguage: 'bilingual',
    allowPublicDemos: true,
    maintenanceMode: false,
    enableAiTutor: true,
    enableAiWriting: true,
    enableAiSpeaking: true,
    xpPerPracticeTest: 100,
    xpPerMockTest: 250,
    maxDailyFreeEvaluations: 2,
  },
  ai: {
    provider: 'Gemini / OpenAI Compatible',
    writingModel: 'gemini-2.5-flash',
    speakingModel: 'gemini-2.5-flash',
    tutorModel: 'gemini-2.5-flash',
    temperature: 0.3,
    bilingualNotesEnabled: true,
    strictCambridgeRubric: true,
  },
  security: {
    enforceEmailVerification: true,
    enableOtpLogin: true,
    sessionTimeoutMinutes: 15,
    maxLoginAttempts: 5,
    requireStrongPasswords: true,
  },
};

export class SuperadminService {
  async getAnalytics() {
    const start = Date.now();
    const summary = await queryPlatformAnalytics();
    return {
      ...summary,
      apiLatencyMs: Date.now() - start,
    };
  }

  async getPermissions() {
    const rows = await prisma.rolePermission.findMany();
    const map = new Map(rows.map((r) => [r.role, r.permissions]));
    return (Object.keys(DEFAULT_ROLE_PERMISSIONS) as Role[]).map((role) => ({
      role,
      permissions: map.get(role) ?? DEFAULT_ROLE_PERMISSIONS[role],
    }));
  }

  async updatePermissions(
    role: Role,
    permissions: string[],
    actor: { id: number; email: string; role: string }
  ) {
    const updated = await prisma.rolePermission.upsert({
      where: { role },
      create: { role, permissions },
      update: { permissions },
    });
    await recordAuditLog({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: 'ROLE_PERMISSIONS_UPDATED',
      resource: 'role_permissions',
      resourceId: role,
      details: `Updated ${permissions.length} permissions`,
    });
    return { role: updated.role, permissions: updated.permissions };
  }

  async savePlan(
    input: {
      id?: string;
      code?: string;
      name: string;
      description: string;
      priceUsd: number;
      priceBdt: number;
      billingCycleDays: number;
      isPopular: boolean;
      features: string[];
      limits: Record<string, unknown>;
      isActive: boolean;
    },
    actor: { id: number; email: string; role: string }
  ) {
    const code = (input.code || input.name.toUpperCase().replace(/[^A-Z0-9]+/g, '_')).slice(0, 32);
    const plan = input.id
      ? await prisma.subscriptionPlan.update({
          where: { id: input.id },
          data: {
            name: input.name,
            description: input.description,
            priceUsd: input.priceUsd,
            priceBdt: input.priceBdt,
            billingCycleDays: input.billingCycleDays,
            isPopular: input.isPopular,
            features: input.features,
            limitsJson: input.limits as Prisma.InputJsonValue,
            isActive: input.isActive,
          },
        })
      : await prisma.subscriptionPlan.create({
          data: {
            code,
            name: input.name,
            description: input.description,
            priceUsd: input.priceUsd,
            priceBdt: input.priceBdt,
            billingCycleDays: input.billingCycleDays,
            isPopular: input.isPopular,
            features: input.features,
            limitsJson: input.limits as Prisma.InputJsonValue,
            isActive: input.isActive,
          },
        });

    await recordAuditLog({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: input.id ? 'SUBSCRIPTION_PLAN_UPDATED' : 'SUBSCRIPTION_PLAN_CREATED',
      resource: 'subscription_plans',
      resourceId: plan.id,
    });
    return plan;
  }

  async getAuditLogs(limit = 50) {
    return prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: Math.min(100, limit),
    });
  }

  async getPayments(limit = 100) {
    const [transactions, paidAgg] = await Promise.all([
      prisma.paymentTransaction.findMany({
        include: {
          user: { select: { name: true, email: true } },
          plan: { select: { code: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: Math.min(100, limit),
      }),
      prisma.paymentTransaction.aggregate({
        where: { status: 'COMPLETED' },
        _sum: { amount: true },
        _count: true,
      }),
    ]);

    return {
      summary: {
        totalTransactions: transactions.length,
        paidCount: paidAgg._count,
        totalRevenueBdt: Number(paidAgg._sum.amount ?? 0),
        gateways: [
          { provider: 'bKash', status: 'CONFIGURED', currency: 'BDT' },
          { provider: 'Nagad', status: 'CONFIGURED', currency: 'BDT' },
          { provider: 'SSLCommerz / Card', status: 'CONFIGURED', currency: 'BDT' },
          { provider: 'Paddle', status: 'STANDBY', currency: 'USD' },
        ],
      },
      transactions: transactions.map((t) => ({
        id: t.id,
        reference: t.reference,
        userName: t.user.name,
        userEmail: t.user.email,
        planCode: t.plan.code,
        planName: t.plan.name,
        amount: Number(t.amount),
        currency: t.currency,
        provider: t.provider,
        status: t.status,
        createdAt: t.createdAt,
      })),
    };
  }

  async getSetting(key: string) {
    const row = await prisma.platformSetting.findUnique({ where: { key } });
    return row?.valueJson ?? DEFAULT_SETTINGS[key] ?? {};
  }

  async updateSetting(
    key: string,
    patch: Record<string, unknown>,
    actor: { id: number; email: string; role: string }
  ) {
    const existing = await this.getSetting(key);
    const merged = {
      ...(typeof existing === 'object' && existing !== null ? existing : {}),
      ...patch,
    };
    const row = await prisma.platformSetting.upsert({
      where: { key },
      create: {
        key,
        valueJson: merged as Prisma.InputJsonValue,
        updatedById: actor.id,
      },
      update: {
        valueJson: merged as Prisma.InputJsonValue,
        updatedById: actor.id,
      },
    });
    await recordAuditLog({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: 'PLATFORM_SETTING_UPDATED',
      resource: 'platform_settings',
      resourceId: key,
    });
    return row.valueJson;
  }
}

export const superadminService = new SuperadminService();
