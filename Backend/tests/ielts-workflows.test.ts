import assert from 'node:assert/strict';
import test from 'node:test';
import { Role } from '@prisma/client';
import app from '../src/app';
import { prisma } from '../src/database';
import { generateAccessToken } from '../src/utils/jwt';
import { hashPassword } from '../src/utils/password';

void test('end-to-end IELTS workflows: RBAC, Admin Builder, Attempt Grading, Writing, Speaking & Study Plan', async () => {
  const server = app.listen(0);
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const baseUrl = `http://127.0.0.1:${address.port}/api/v1`;

  const ts = Date.now();
  const pwd = await hashPassword('Workflow!Pass1');

  const superAdmin = await prisma.user.create({
    data: {
      name: 'Test Superadmin',
      email: `test-sa-${ts}@example.com`,
      username: `test_sa_${ts}`,
      password: pwd,
      role: Role.SUPER_ADMIN,
      status: 'ACTIVE',
      isVerified: true,
    },
  });

  const admin = await prisma.user.create({
    data: {
      name: 'Test Admin',
      email: `test-admin-${ts}@example.com`,
      username: `test_admin_${ts}`,
      password: pwd,
      role: Role.ADMIN,
      status: 'ACTIVE',
      isVerified: true,
    },
  });

  const student = await prisma.user.create({
    data: {
      name: 'Test Student',
      email: `test-student-${ts}@example.com`,
      username: `test_student_${ts}`,
      password: pwd,
      role: Role.USER,
      status: 'ACTIVE',
      isVerified: true,
    },
  });

  const saToken = generateAccessToken({
    userId: superAdmin.id,
    uuid: superAdmin.uuid,
    email: superAdmin.email,
    role: superAdmin.role,
  });
  const adminToken = generateAccessToken({
    userId: admin.id,
    uuid: admin.uuid,
    email: admin.email,
    role: admin.role,
  });
  const studentToken = generateAccessToken({
    userId: student.id,
    uuid: student.uuid,
    email: student.email,
    role: student.role,
  });

  let createdTestId: string | undefined;

  try {
    // 1. RBAC Verification
    const unauthAdmin = await fetch(`${baseUrl}/admin/analytics/overview`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(unauthAdmin.status, 403);

    const adminSuper = await fetch(`${baseUrl}/superadmin/analytics`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminSuper.status, 403);

    const saOk = await fetch(`${baseUrl}/superadmin/analytics`, {
      headers: { Authorization: `Bearer ${saToken}` },
    });
    assert.equal(saOk.status, 200);

    // 2. Admin creates and publishes a Reading Test
    const createRes = await fetch(`${baseUrl}/admin/tests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: `Workflow Reading Test ${ts}`,
        skill: 'READING',
        track: 'ACADEMIC',
        collectionType: 'PRACTICE_TEST',
        difficulty: 'INTERMEDIATE',
        durationMinutes: 20,
        isFree: true,
        status: 'DRAFT',
        tags: ['E2E'],
        sections: [
          {
            order: 1,
            title: 'Passage 1',
            skill: 'READING',
            instructions: 'Answer Question 1.',
            durationMinutes: 20,
            passageTitle: 'Green Roofs',
            paragraphs: [{ label: 'A', text: 'Green roofs cool urban buildings by 5 degrees.' }],
            questionGroups: [
              {
                title: 'TFNG',
                instruction: 'Choose TRUE, FALSE, or NOT GIVEN',
                type: 'TRUE_FALSE_NOT_GIVEN',
                startNumber: 1,
                endNumber: 1,
                questions: [
                  {
                    questionNumber: 1,
                    type: 'TRUE_FALSE_NOT_GIVEN',
                    prompt: 'Green roofs cool urban buildings.',
                    correctAnswers: ['TRUE'],
                    explanation: 'Paragraph A explicitly says green roofs cool urban buildings.',
                    evidenceParagraph: 'A',
                    marks: 1,
                  },
                ],
              },
            ],
          },
        ],
      }),
    });
    assert.equal(createRes.status, 201);
    const createdJson = (await createRes.json()) as {
      data: {
        id: string;
        sections: Array<{ questionGroups: Array<{ questions: Array<{ id: string }> }> }>;
      };
    };
    createdTestId = createdJson.data.id;
    const questionId = createdJson.data.sections[0].questionGroups[0].questions[0].id;

    // Draft test must not appear in student library
    const draftCheck = await fetch(`${baseUrl}/tests/${createdTestId}`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(draftCheck.status, 404);

    // Publish test
    const pubRes = await fetch(`${baseUrl}/admin/tests/${createdTestId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: 'PUBLISHED' }),
    });
    assert.equal(pubRes.status, 200);

    // 3. Student fetches test — answer keys MUST NOT be exposed
    const studentFetch = await fetch(`${baseUrl}/tests/${createdTestId}`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(studentFetch.status, 200);
    const studentTestJson = (await studentFetch.json()) as {
      data: {
        sections: Array<{
          questionGroups: Array<{ questions: Array<Record<string, unknown>> }>;
        }>;
      };
    };
    const studentQuestion = studentTestJson.data.sections[0].questionGroups[0].questions[0];
    assert.equal('correctAnswers' in studentQuestion, false);

    // 4. Student starts attempt, saves progress, submits, and receives graded result + XP
    const startRes = await fetch(`${baseUrl}/attempts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({ testId: createdTestId, mode: 'PRACTICE', track: 'ACADEMIC' }),
    });
    assert.equal(startRes.status, 201);
    const attemptJson = (await startRes.json()) as { data: { id: string } };
    const attemptId = attemptJson.data.id;

    const progressRes = await fetch(`${baseUrl}/attempts/${attemptId}/progress`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        answers: { [questionId]: { questionId, value: 'TRUE', flagged: false } },
        remainingSeconds: 1100,
      }),
    });
    assert.equal(progressRes.status, 200);

    const submitRes = await fetch(`${baseUrl}/attempts/${attemptId}/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        answers: { [questionId]: { questionId, value: 'TRUE' } },
        durationTakenSeconds: 100,
      }),
    });
    assert.equal(submitRes.status, 200);
    const resultJson = (await submitRes.json()) as {
      data: { correctCount: number; totalQuestions: number; xpEarned: number };
    };
    assert.equal(resultJson.data.correctCount, 1);
    assert.equal(resultJson.data.totalQuestions, 1);
    assert.equal(resultJson.data.xpEarned, 100);

    // Duplicate submission must be idempotent without awarding duplicate XP
    const dupRes = await fetch(`${baseUrl}/attempts/${attemptId}/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        answers: { [questionId]: { questionId, value: 'TRUE' } },
        durationTakenSeconds: 100,
      }),
    });
    assert.equal(dupRes.status, 200);

    // 5. Study plan & Dashboard overview reflect real DB state
    const planRes = await fetch(`${baseUrl}/study-plan/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        currentBand: 6.5,
        targetBand: 7.5,
        track: 'ACADEMIC',
        examDate: '2027-03-01',
        dailyMinutes: 60,
        preferredSkills: ['READING', 'WRITING'],
      }),
    });
    assert.equal(planRes.status, 201);

    const dashRes = await fetch(`${baseUrl}/dashboard/overview`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(dashRes.status, 200);
    const dashJson = (await dashRes.json()) as {
      data: { testsCompleted: number; xpTotal: number };
    };
    assert.equal(dashJson.data.testsCompleted, 1);
    assert.equal(dashJson.data.xpTotal, 100);

    // 6. Writing prompt -> save draft -> submit essay to PostgreSQL
    const promptsRes = await fetch(`${baseUrl}/writing/prompts`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(promptsRes.status, 200);
    const promptsJson = (await promptsRes.json()) as { data: Array<{ id: string }> };
    assert.ok(promptsJson.data.length > 0);
    const promptId = promptsJson.data[0].id;

    const draftRes = await fetch(`${baseUrl}/writing/drafts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        promptId,
        contentHtml: '<p>Public rail investment reduces congestion.</p>',
        plainText: 'Public rail investment reduces congestion.',
        wordCount: 6,
        durationSeconds: 30,
      }),
    });
    assert.equal(draftRes.status, 200);

    const evalWritingRes = await fetch(`${baseUrl}/writing/evaluate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        promptId,
        contentHtml: '<p>Public rail investment reduces urban gridlock significantly.</p>',
        plainText: 'Public rail investment reduces urban gridlock significantly.',
        wordCount: 7,
        durationSeconds: 45,
        requestAiEvaluation: false,
      }),
    });
    assert.equal(evalWritingRes.status, 201);

    // 7. Speaking topics -> multipart audio upload saved securely to disk & PostgreSQL
    const spkTopicsRes = await fetch(`${baseUrl}/speaking/topics`);
    assert.equal(spkTopicsRes.status, 200);
    const spkTopicsJson = (await spkTopicsRes.json()) as { data: Array<{ id: string }> };
    assert.ok(spkTopicsJson.data.length > 0);

    const form = new FormData();
    form.append(
      'audio',
      new Blob([new Uint8Array([1, 2, 3, 4])], { type: 'audio/webm' }),
      'sample.webm'
    );
    form.append('topicId', spkTopicsJson.data[0].id);
    form.append('part', '1');
    form.append('durationSeconds', '12');

    const spkSubmitRes = await fetch(`${baseUrl}/speaking/evaluate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentToken}` },
      body: form,
    });
    assert.equal(spkSubmitRes.status, 201);

    // 8. Admin Reports, Admin AI Evaluations & Superadmin Payments endpoints + RBAC
    const adminReportsRes = await fetch(`${baseUrl}/admin/reports`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminReportsRes.status, 200);
    const reportsJson = (await adminReportsRes.json()) as {
      data: { totalUsers: number; totalTests: number };
    };
    assert.ok(reportsJson.data.totalUsers >= 3);

    const adminAiRes = await fetch(`${baseUrl}/admin/ai-evaluations`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminAiRes.status, 200);
    const adminAiJson = (await adminAiRes.json()) as {
      data: { summary: { totalEvaluations: number }; evaluations: Array<{ id: string }> };
    };
    assert.ok(Array.isArray(adminAiJson.data.evaluations));

    const forbiddenPaymentsRes = await fetch(`${baseUrl}/superadmin/payments`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(forbiddenPaymentsRes.status, 403);

    const saPaymentsRes = await fetch(`${baseUrl}/superadmin/payments`, {
      headers: { Authorization: `Bearer ${saToken}` },
    });
    assert.equal(saPaymentsRes.status, 200);
    const saPaymentsJson = (await saPaymentsRes.json()) as {
      data: {
        summary: { gateways: Array<{ provider: string }> };
        transactions: Array<{ id: string }>;
      };
    };
    assert.ok(saPaymentsJson.data.summary.gateways.length >= 3);
    assert.ok(Array.isArray(saPaymentsJson.data.transactions));
  } finally {
    try {
      if (createdTestId) {
        await prisma.ieltsTest.deleteMany({ where: { id: createdTestId } });
      }
      await prisma.user.deleteMany({
        where: { id: { in: [superAdmin.id, admin.id, student.id] } },
      });
    } finally {
      await new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
      await prisma.$disconnect();
    }
  }
});
