import { Prisma, PublishStatus, QuestionType, Role } from '@prisma/client';
import { prisma } from '@/database';
import { AppError } from '@/helpers/error.helper';
import { calculateMeta, calculatePagination } from '@/utils/pagination';
import { fullTestInclude, toTestResponseDTO } from './dto';
import { GetTestsQuery } from './validation';

const isAdminRole = (role?: Role): boolean =>
  role === Role.SUPER_ADMIN || role === Role.ADMIN || role === Role.MANAGER;

export class TestsService {
  async findAll(query: GetTestsQuery, actor?: { id: number; role: Role }) {
    const { page, limit, skip } = calculatePagination(query);
    const admin = isAdminRole(actor?.role);

    const effectiveSkill = query.skill ?? query.module;
    const effectiveStatus: PublishStatus | undefined = admin
      ? query.status
      : PublishStatus.PUBLISHED;

    const where: Prisma.IeltsTestWhereInput = {
      ...(effectiveStatus && { status: effectiveStatus }),
      ...(effectiveSkill && { skill: effectiveSkill }),
      ...(query.track && query.track !== 'BOTH' && { track: { in: [query.track, 'BOTH'] } }),
      ...(query.collectionType && { collectionType: query.collectionType }),
      ...(query.difficulty && { difficulty: query.difficulty }),
      ...(query.isFree !== undefined && { isFree: query.isFree }),
      ...(query.year && { year: query.year }),
      ...(query.search && {
        OR: [
          { title: { contains: query.search, mode: 'insensitive' } },
          { subtitle: { contains: query.search, mode: 'insensitive' } },
          { sourceLabel: { contains: query.search, mode: 'insensitive' } },
        ],
      }),
      ...(query.questionType && {
        sections: {
          some: {
            questionGroups: {
              some: { type: query.questionType as QuestionType },
            },
          },
        },
      }),
    };

    const [tests, total] = await prisma.$transaction([
      prisma.ieltsTest.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [query.sortBy]: query.sortOrder },
        include: fullTestInclude,
      }),
      prisma.ieltsTest.count({ where }),
    ]);

    const userAttempts = actor?.id
      ? await prisma.testAttempt.findMany({
          where: { userId: actor.id, testId: { in: tests.map((t) => t.id) } },
          select: { id: true, testId: true, status: true, estimatedBand: true },
        })
      : [];

    const data = tests.map((t) => {
      const attempts = userAttempts.filter((a) => a.testId === t.id);
      const completed = attempts.filter(
        (a) => a.status === 'SUBMITTED' || a.status === 'EVALUATED'
      );
      const bestBand = completed.reduce<number | undefined>((max, a) => {
        const val = a.estimatedBand ? Number(a.estimatedBand) : undefined;
        if (val === undefined) return max;
        return max === undefined || val > max ? val : max;
      }, undefined);
      const inProgress = attempts.find((a) => a.status === 'IN_PROGRESS');

      return toTestResponseDTO(t, {
        includeAnswers: admin,
        hasCompleted: completed.length > 0,
        bestBand,
        inProgressAttemptId: inProgress?.id,
      });
    });

    return { data, meta: calculateMeta(page, limit, total) };
  }

  async findById(
    idOrSlug: string,
    actor?: { id: number; role: Role },
    forceStudentPreview = false
  ) {
    const admin = !forceStudentPreview && isAdminRole(actor?.role);
    const test = await prisma.ieltsTest.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
        ...(!admin ? { status: PublishStatus.PUBLISHED } : {}),
      },
      include: fullTestInclude,
    });
    if (!test) throw AppError.notFound('Test not found');

    return toTestResponseDTO(test, { includeAnswers: admin });
  }

  async getCategories() {
    const categories = await prisma.testCategory.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
      include: { _count: { select: { tests: true } } },
    });

    return categories.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description,
      skill: c.skill,
      track: c.track,
      testsCount: c._count.tests,
      isActive: c.isActive,
    }));
  }

  async getQuestionTypesSummary() {
    const groups = await prisma.questionGroup.groupBy({
      by: ['type'],
      _count: { id: true },
    });
    return groups.map((g) => ({ type: g.type, groupsCount: g._count.id }));
  }
}

export const testsService = new TestsService();
