import { describe, expect, it } from 'vitest';
import {
  calculateOverallIeltsBand,
  computeLocalDemoEvaluation,
  evaluateAnswerMatch,
} from '@/utils/scoring';
import { convertRawScoreToBand } from '@/utils/format';
import {
  canAccessAdminPanel,
  canAccessSuperadminPanel,
  canManageTargetUser,
  rolesCreatableBy,
} from '@/utils/rbac';
import { sanitizeHtml } from '@/utils/sanitize';
import { DEMO_READING_TEST } from '@/fixtures/publicDemoData';

describe('IELTS scoring and band rounding utilities', () => {
  it('rounds overall band mean to nearest 0.5 per IELTS rules', () => {
    expect(calculateOverallIeltsBand([7.0, 7.0, 6.5, 6.5])).toBe(7.0); // 6.75 -> 7.0
    expect(calculateOverallIeltsBand([6.5, 6.5, 6.0, 6.0])).toBe(6.5); // 6.25 -> 6.5
    expect(calculateOverallIeltsBand([6.5, 6.0, 6.0, 6.0])).toBe(6.0); // 6.125 -> 6.0
  });

  it('converts raw score out of 40 into IELTS band score', () => {
    expect(convertRawScoreToBand(39, 40)).toBe(9.0);
    expect(convertRawScoreToBand(30, 40)).toBe(7.0);
    expect(convertRawScoreToBand(23, 40)).toBe(6.0);
  });

  it('matches text and multi-select answers case-insensitively', () => {
    expect(evaluateAnswerMatch('  HeatWaves ', ['heatwaves'])).toBe(true);
    expect(evaluateAnswerMatch(['B', 'A'], ['a', 'b'])).toBe(true);
    expect(evaluateAnswerMatch('TRUE', ['FALSE'])).toBe(false);
  });

  it('evaluates full demo test answers deterministically', () => {
    const result = computeLocalDemoEvaluation(
      DEMO_READING_TEST,
      {
        'rq-1': { questionId: 'rq-1', value: 'ii' },
        'rq-2': { questionId: 'rq-2', value: 'iii' },
        'rq-4': { questionId: 'rq-4', value: 'FALSE' },
      },
      120
    );
    expect(result.correctCount).toBe(3);
    expect(result.totalQuestions).toBe(8);
  });
});

describe('RBAC hierarchy & HTML sanitization', () => {
  it('enforces backend role hierarchy rules', () => {
    expect(canAccessAdminPanel('ADMIN')).toBe(true);
    expect(canAccessAdminPanel('USER')).toBe(false);
    expect(canAccessSuperadminPanel('SUPER_ADMIN')).toBe(true);
    expect(canAccessSuperadminPanel('ADMIN')).toBe(false);

    expect(canManageTargetUser(1, 'ADMIN', 2, 'USER')).toBe(true);
    expect(canManageTargetUser(1, 'ADMIN', 2, 'ADMIN')).toBe(false);
    expect(canManageTargetUser(1, 'ADMIN', 3, 'SUPER_ADMIN')).toBe(false);
    expect(canManageTargetUser(1, 'ADMIN', 1, 'USER')).toBe(false);
    expect(rolesCreatableBy('ADMIN')).toEqual(['MANAGER', 'EMPLOYEE', 'USER']);
  });

  it('strips unsafe scripts and event handlers from rich text', () => {
    const cleaned = sanitizeHtml('<p>Hello</p><script>alert(1)</script><img src=x onerror=alert(2)>');
    expect(cleaned).toContain('<p>Hello</p>');
    expect(cleaned).not.toContain('<script>');
    expect(cleaned).not.toContain('onerror');
  });
});
