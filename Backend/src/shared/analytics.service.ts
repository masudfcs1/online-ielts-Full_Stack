import { prisma } from '@/database';

export interface PlatformAnalyticsRow {
  totalUsers: number;
  activeUsers: number;
  newRegistrations30d: number;
  totalAttempts: number;
  completedMockTests: number;
  readingAttempts: number;
  listeningAttempts: number;
  writingSubmissions: number;
  speakingSubmissions: number;
  publishedTests: number;
  activeSubscriptions: number;
  revenueBdt30d: number;
}

export const queryPlatformAnalytics = async (): Promise<PlatformAnalyticsRow> => {
  const cutoff = new Date(Date.now() - 30 * 86_400_000);
  const rows = await prisma.$queryRaw<PlatformAnalyticsRow[]>`
    SELECT
      (SELECT COUNT(*)::int FROM users WHERE "deletedAt" IS NULL) AS "totalUsers",
      (SELECT COUNT(*)::int FROM users WHERE "deletedAt" IS NULL AND status = 'ACTIVE'::"UserStatus") AS "activeUsers",
      (SELECT COUNT(*)::int FROM users WHERE "deletedAt" IS NULL AND "createdAt" >= ${cutoff}) AS "newRegistrations30d",
      (SELECT COUNT(*)::int FROM test_attempts) AS "totalAttempts",
      (
        SELECT COUNT(*)::int FROM test_attempts ta
        JOIN ielts_tests it ON it.id = ta."testId"
        WHERE ta.status IN ('SUBMITTED'::"AttemptStatus", 'EVALUATED'::"AttemptStatus")
          AND it.skill = 'FULL_MOCK'::"IeltsSkill"
      ) AS "completedMockTests",
      (
        SELECT COUNT(*)::int FROM test_attempts ta
        JOIN ielts_tests it ON it.id = ta."testId"
        WHERE it.skill = 'READING'::"IeltsSkill"
      ) AS "readingAttempts",
      (
        SELECT COUNT(*)::int FROM test_attempts ta
        JOIN ielts_tests it ON it.id = ta."testId"
        WHERE it.skill = 'LISTENING'::"IeltsSkill"
      ) AS "listeningAttempts",
      (SELECT COUNT(*)::int FROM writing_submissions) AS "writingSubmissions",
      (SELECT COUNT(*)::int FROM speaking_attempts) AS "speakingSubmissions",
      (SELECT COUNT(*)::int FROM ielts_tests WHERE status = 'PUBLISHED'::"PublishStatus") AS "publishedTests",
      (SELECT COUNT(*)::int FROM user_subscriptions WHERE status = 'ACTIVE'::"SubscriptionStatus") AS "activeSubscriptions",
      (
        SELECT COALESCE(SUM(amount), 0)::float8 FROM payment_transactions
        WHERE status = 'COMPLETED'::"PaymentStatus"
          AND currency = 'BDT'
          AND "createdAt" >= ${cutoff}
      ) AS "revenueBdt30d"
  `;

  const row = rows[0];
  return {
    totalUsers: Number(row?.totalUsers ?? 0),
    activeUsers: Number(row?.activeUsers ?? 0),
    newRegistrations30d: Number(row?.newRegistrations30d ?? 0),
    totalAttempts: Number(row?.totalAttempts ?? 0),
    completedMockTests: Number(row?.completedMockTests ?? 0),
    readingAttempts: Number(row?.readingAttempts ?? 0),
    listeningAttempts: Number(row?.listeningAttempts ?? 0),
    writingSubmissions: Number(row?.writingSubmissions ?? 0),
    speakingSubmissions: Number(row?.speakingSubmissions ?? 0),
    publishedTests: Number(row?.publishedTests ?? 0),
    activeSubscriptions: Number(row?.activeSubscriptions ?? 0),
    revenueBdt30d: Number(row?.revenueBdt30d ?? 0),
  };
};

