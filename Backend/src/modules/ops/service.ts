import { prisma } from '@/database';
import { AppError } from '@/helpers/error.helper';
import { generateUUID } from '@/utils/generators';

export class OpsService {
  async getPlans() {
    const plans = await prisma.subscriptionPlan.findMany({
      where: { isActive: true },
      orderBy: { priceBdt: 'asc' },
    });
    return plans.map((p) => ({
      id: p.id,
      code: p.code,
      name: p.name,
      description: p.description,
      priceUsd: Number(p.priceUsd),
      priceBdt: Number(p.priceBdt),
      billingCycleDays: p.billingCycleDays,
      isPopular: p.isPopular,
      features: p.features,
      limits: p.limitsJson,
      isActive: p.isActive,
    }));
  }

  async getCurrentSubscription(userId: number) {
    const sub = await prisma.userSubscription.findFirst({
      where: { userId, status: 'ACTIVE' },
      include: { plan: true },
      orderBy: { createdAt: 'desc' },
    });
    if (!sub) return null;
    return {
      id: sub.id,
      planCode: sub.plan.code,
      planName: sub.plan.name,
      status: sub.status,
      startedAt: sub.startedAt,
      expiresAt: sub.expiresAt,
      autoRenew: sub.autoRenew,
      paymentProvider: sub.paymentProvider ?? undefined,
    };
  }

  async getPaymentHistory(userId: number) {
    const rows = await prisma.paymentTransaction.findMany({
      where: { userId },
      include: { plan: true },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r) => ({
      id: r.id,
      planName: r.plan.name,
      amount: Number(r.amount),
      currency: r.currency,
      provider: r.provider,
      status: r.status,
      createdAt: r.createdAt,
      reference: r.reference,
    }));
  }

  async initiateCheckout(
    userId: number,
    input: { planId: string; paymentProvider: string; currency: 'BDT' | 'USD' }
  ) {
    const plan = await prisma.subscriptionPlan.findFirst({
      where: { OR: [{ id: input.planId }, { code: input.planId }], isActive: true },
    });
    if (!plan) throw AppError.notFound('Subscription plan not found');

    const amount = input.currency === 'BDT' ? Number(plan.priceBdt) : Number(plan.priceUsd);
    const reference = `TX-${generateUUID().slice(0, 8).toUpperCase()}`;

    if (amount === 0) {
      const sub = await prisma.userSubscription.create({
        data: {
          userId,
          planId: plan.id,
          status: 'ACTIVE',
          expiresAt: new Date(Date.now() + plan.billingCycleDays * 86_400_000),
          paymentProvider: 'free_tier',
        },
      });
      const tx = await prisma.paymentTransaction.create({
        data: {
          userId,
          subscriptionId: sub.id,
          planId: plan.id,
          amount: 0,
          currency: input.currency,
          provider: 'free_tier',
          status: 'COMPLETED',
          reference,
        },
      });
      return { transactionId: tx.id, status: tx.status };
    }

    // Paid external gateways require server-side gateway secrets; never fabricate completed payment
    const pendingTx = await prisma.paymentTransaction.create({
      data: {
        userId,
        planId: plan.id,
        amount,
        currency: input.currency,
        provider: input.paymentProvider,
        status: 'PENDING',
        reference,
        metadataJson: { awaitingGatewayConfiguration: true },
      },
    });

    return {
      transactionId: pendingTx.id,
      status: pendingTx.status,
      note: `Payment transaction ${reference} recorded as PENDING. Configure ${input.paymentProvider.toUpperCase()} merchant webhook credentials to redirect to live checkout.`,
    };
  }

  async getNotifications(userId: number) {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async markNotificationRead(userId: number, id: string) {
    const existing = await prisma.notification.findUnique({ where: { id } });
    if (!existing || existing.userId !== userId) {
      throw AppError.notFound('Notification not found');
    }
    await prisma.notification.update({ where: { id }, data: { isRead: true } });
  }

  async getAnnouncements() {
    return prisma.announcement.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  }
}

export const opsService = new OpsService();
