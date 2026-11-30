import { IeltsSkill } from '@prisma/client';
import { prisma } from '@/database';
import { roundIeltsBand } from '@/shared/scoring.service';

export class DashboardService {
  async getUserOverview(userId: number, range?: string) {
    const daysBack = range === '7d' ? 7 : range === '90d' ? 90 : range === 'all' ? 3650 : 30;
    const since = new Date(Date.now() - daysBack * 86_400_000);
    const weekAgo = new Date(Date.now() - 7 * 86_400_000);

    const [attempts, xpAgg, weeklyXpAgg, streak, evals, plan] = await Promise.all([
      prisma.testAttempt.findMany({
        where: {
          userId,
          status: { in: ['SUBMITTED', 'EVALUATED'] },
          submittedAt: { gte: since },
        },
        include: {
          responses: {
            include: { testQuestion: { include: { question: true } } },
          },
          test: true,
        },
        orderBy: { submittedAt: 'asc' },
      }),
      prisma.xPTransaction.aggregate({
        where: { userId },
        _sum: { amount: true },
      }),
      prisma.xPTransaction.aggregate({
        where: { userId, createdAt: { gte: weekAgo } },
        _sum: { amount: true },
      }),
      prisma.userStreak.findUnique({ where: { userId } }),
      prisma.aIEvaluation.findMany({
        where: { userId, overallEstimatedBand: { not: null } },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
      prisma.studyPlan.findFirst({
        where: { userId, status: 'ACTIVE' },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const avgForSkill = (skill: IeltsSkill): number => {
      const attemptScores = attempts
        .filter((a) => a.test.skill === skill && a.estimatedBand !== null)
        .map((a) => Number(a.estimatedBand));
      const evalScores = evals
        .filter((e) => e.module === skill && e.overallEstimatedBand !== null)
        .map((e) => Number(e.overallEstimatedBand));
      const combined = [...attemptScores, ...evalScores];
      if (combined.length === 0) return 0;
      return roundIeltsBand(combined.reduce((s, v) => s + v, 0) / combined.length);
    };

    const readingBand = avgForSkill('READING');
    const listeningBand = avgForSkill('LISTENING');
    const writingBand = avgForSkill('WRITING');
    const speakingBand = avgForSkill('SPEAKING');

    const activeSkillBands = [readingBand, listeningBand, writingBand, speakingBand].filter(
      (v) => v > 0
    );
    const currentEstimatedBand =
      activeSkillBands.length > 0
        ? roundIeltsBand(activeSkillBands.reduce((a, b) => a + b, 0) / activeSkillBands.length)
        : 0;

    const totalSeconds = attempts.reduce((sum, a) => sum + a.durationTakenSeconds, 0);
    const practiceHours = Number((totalSeconds / 3600).toFixed(1));
    const xpTotal = xpAgg._sum.amount ?? 0;
    const weeklyXp = weeklyXpAgg._sum.amount ?? 0;

    // Group weak question types from responses
    const qTypeStats = new Map<string, { correct: number; total: number }>();
    for (const attempt of attempts) {
      for (const resp of attempt.responses) {
        const type = resp.testQuestion.question.type;
        const curr = qTypeStats.get(type) ?? { correct: 0, total: 0 };
        curr.total += 1;
        if (resp.isCorrect) curr.correct += 1;
        qTypeStats.set(type, curr);
      }
    }

    const weakQuestionTypes = Array.from(qTypeStats.entries())
      .map(([type, stat]) => ({
        type,
        accuracyPercent: stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0,
        attempts: stat.total,
      }))
      .sort((a, b) => a.accuracyPercent - b.accuracyPercent)
      .slice(0, 5);

    const bandHistory = attempts.slice(-10).map((a, idx) => {
      const b = Number(a.estimatedBand ?? 0);
      return {
        date: a.submittedAt ? a.submittedAt.toISOString().slice(5, 10) : `#${idx + 1}`,
        overall: b,
        reading: a.test.skill === 'READING' ? b : readingBand,
        listening: a.test.skill === 'LISTENING' ? b : listeningBand,
        writing: a.test.skill === 'WRITING' ? b : writingBand,
        speaking: a.test.skill === 'SPEAKING' ? b : speakingBand,
      };
    });

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyMap = new Map<string, { minutes: number; xp: number }>();
    for (const d of days) weeklyMap.set(d, { minutes: 0, xp: 0 });
    for (const a of attempts) {
      if (!a.submittedAt || a.submittedAt < weekAgo) continue;
      const label = days[a.submittedAt.getDay()];
      const entry = weeklyMap.get(label);
      if (entry) {
        entry.minutes += Math.round(a.durationTakenSeconds / 60);
        entry.xp += 100;
      }
    }

    return {
      currentEstimatedBand,
      targetBand: plan ? Number(plan.targetBand) : 7.5,
      testsCompleted: attempts.length,
      practiceHours,
      streakDays: streak?.currentStreak ?? 0,
      xpTotal,
      weeklyXp,
      weeklyGoalPercent: Math.min(100, Math.round((weeklyXp / 500) * 100)),
      leagueName:
        xpTotal >= 2000 ? 'Sapphire League' : xpTotal >= 500 ? 'Emerald League' : 'Starter League',
      skillBands: {
        reading: readingBand,
        listening: listeningBand,
        writing: writingBand,
        speaking: speakingBand,
      },
      bandHistory,
      weeklyActivity: Array.from(weeklyMap.entries()).map(([day, val]) => ({
        day,
        minutes: val.minutes,
        xp: val.xp,
      })),
      weakQuestionTypes,
      recentResults: attempts
        .slice(-5)
        .reverse()
        .map((a) => a.resultSummaryJson)
        .filter(Boolean),
      recommendedPractice:
        weakQuestionTypes.length > 0
          ? weakQuestionTypes.slice(0, 2).map((w) => ({
              title: `${w.type.replace(/_/g, ' ')} Practice Drill`,
              reason: `Current accuracy is ${w.accuracyPercent}% across ${w.attempts} questions`,
              route: '/app/drills',
              estimatedMinutes: 15,
            }))
          : [
              {
                title: 'Start First Diagnostic Reading Test',
                reason: 'Establish your baseline band score across Reading question types',
                route: '/app/reading',
                estimatedMinutes: 20,
              },
            ],
    };
  }

  async getLeaderboard(currentUserId: number, scope: 'weekly' | 'global' = 'weekly') {
    const since = scope === 'weekly' ? new Date(Date.now() - 7 * 86_400_000) : undefined;
    const grouped = await prisma.xPTransaction.groupBy({
      by: ['userId'],
      ...(since ? { where: { createdAt: { gte: since } } } : {}),
      _sum: { amount: true },
      orderBy: { _sum: { amount: 'desc' } },
      take: 25,
    });

    const userIds = grouped.map((g) => g.userId);
    const [users, streaks, bestBands] = await Promise.all([
      prisma.user.findMany({
        where: { id: { in: userIds }, deletedAt: null },
        select: { id: true, name: true, username: true, avatar: true },
      }),
      prisma.userStreak.findMany({ where: { userId: { in: userIds } } }),
      prisma.testAttempt.groupBy({
        by: ['userId'],
        where: { userId: { in: userIds }, estimatedBand: { not: null } },
        _max: { estimatedBand: true },
      }),
    ]);

    const userMap = new Map(users.map((u) => [u.id, u]));
    const streakMap = new Map(streaks.map((s) => [s.userId, s.currentStreak]));
    const bandMap = new Map(bestBands.map((b) => [b.userId, Number(b._max.estimatedBand ?? 0)]));

    return grouped.flatMap((g, idx) => {
      const u = userMap.get(g.userId);
      if (!u) return [];
      const xp = g._sum.amount ?? 0;
      return [
        {
          rank: idx + 1,
          userId: u.id,
          name: u.name || u.username || `Candidate #${u.id}`,
          username: u.username ?? undefined,
          avatar: u.avatar,
          xp,
          streakDays: streakMap.get(u.id) ?? 0,
          league: xp >= 2000 ? 'Sapphire League' : xp >= 500 ? 'Emerald League' : 'Starter League',
          estimatedBand: bandMap.get(u.id) ?? 0,
          isCurrentUser: u.id === currentUserId,
        },
      ];
    });
  }

  async getAchievements(userId: number) {
    const [all, userRows] = await Promise.all([
      prisma.achievement.findMany({ orderBy: { xpReward: 'asc' } }),
      prisma.userAchievement.findMany({ where: { userId } }),
    ]);
    const userMap = new Map(userRows.map((r) => [r.achievementId, r]));

    return all.map((a) => {
      const ua = userMap.get(a.id);
      return {
        id: a.id,
        code: a.code,
        title: a.title,
        description: a.description,
        xpReward: a.xpReward,
        category: a.category,
        unlocked: ua?.unlocked ?? false,
        unlockedAt: ua?.unlockedAt ?? undefined,
        progressCurrent: ua?.progressCurrent ?? 0,
        progressTarget: a.progressTarget,
      };
    });
  }
}

export const dashboardService = new DashboardService();
