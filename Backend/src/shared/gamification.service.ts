import { Prisma, PrismaClient } from '@prisma/client';

type TxClient = Prisma.TransactionClient | PrismaClient;

export class GamificationService {
  async awardXp(
    db: TxClient,
    params: {
      userId: number;
      amount: number;
      sourceType: string;
      sourceId: string;
      description: string;
    }
  ): Promise<{ awarded: boolean; amount: number }> {
    const idempotencyKey = `${params.userId}:${params.sourceType}:${params.sourceId}`;

    const existing = await db.xPTransaction.findUnique({ where: { idempotencyKey } });
    if (existing) {
      return { awarded: false, amount: 0 };
    }

    await db.xPTransaction.create({
      data: {
        userId: params.userId,
        amount: params.amount,
        sourceType: params.sourceType,
        sourceId: params.sourceId,
        idempotencyKey,
        description: params.description,
      },
    });

    await this.touchStreak(db, params.userId);
    await this.evaluateMilestones(db, params.userId);

    return { awarded: true, amount: params.amount };
  }

  async touchStreak(db: TxClient, userId: number): Promise<void> {
    const now = new Date();
    const todayKey = now.toISOString().slice(0, 10);
    const existing = await db.userStreak.findUnique({ where: { userId } });

    if (!existing) {
      await db.userStreak.create({
        data: {
          userId,
          currentStreak: 1,
          longestStreak: 1,
          lastActivityDate: now,
        },
      });
      return;
    }

    const prevKey = existing.lastActivityDate?.toISOString().slice(0, 10);
    if (prevKey === todayKey) return;

    const yesterday = new Date(now.getTime() - 86_400_000).toISOString().slice(0, 10);
    const nextStreak = prevKey === yesterday ? existing.currentStreak + 1 : 1;

    await db.userStreak.update({
      where: { userId },
      data: {
        currentStreak: nextStreak,
        longestStreak: Math.max(existing.longestStreak, nextStreak),
        lastActivityDate: now,
      },
    });
  }

  async evaluateMilestones(db: TxClient, userId: number): Promise<void> {
    const completedAttempts = await db.testAttempt.count({
      where: { userId, status: { in: ['SUBMITTED', 'EVALUATED'] } },
    });
    const streak = await db.userStreak.findUnique({ where: { userId } });
    const writingCount = await db.writingSubmission.count({ where: { userId } });
    const achievements = await db.achievement.findMany();

    for (const ach of achievements) {
      let progress = 0;
      if (ach.code === 'FIRST_MOCK') progress = Math.min(ach.progressTarget, completedAttempts);
      else if (ach.code === 'STREAK_7') {
        progress = Math.min(ach.progressTarget, streak?.currentStreak ?? 0);
      } else if (ach.code === 'WRITING_PRO') {
        progress = Math.min(ach.progressTarget, writingCount);
      } else {
        continue;
      }

      const unlocked = progress >= ach.progressTarget;
      await db.userAchievement.upsert({
        where: { userId_achievementId: { userId, achievementId: ach.id } },
        create: {
          userId,
          achievementId: ach.id,
          progressCurrent: progress,
          unlocked,
          unlockedAt: unlocked ? new Date() : null,
        },
        update: {
          progressCurrent: progress,
          unlocked,
          ...(unlocked ? { unlockedAt: new Date() } : {}),
        },
      });
    }
  }
}

export const gamificationService = new GamificationService();
