import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExamWorkspaceShell } from '@/components/exam/ExamWorkspaceShell';
import { DEMO_READING_TEST } from '@/fixtures/publicDemoData';

describe('ExamWorkspaceShell & Dynamic Question Rendering', () => {
  it('renders reading passage, hides answers in practice mode, and submits answers', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <ExamWorkspaceShell
        test={DEMO_READING_TEST}
        mode="PRACTICE"
        showAnswers={false}
        onSubmit={onSubmit}
      />
    );

    expect(screen.getByText(/Designing Cool Cities/i)).toBeInTheDocument();
    expect(screen.queryByText(/Admin Answer Key/i)).not.toBeInTheDocument();

    // Answer Question 4 (TRUE / FALSE / NOT GIVEN)
    const falseButtons = screen.getAllByRole('button', { name: 'FALSE' });
    await user.click(falseButtons[0]);

    // Answer Question 7 (Summary Completion)
    const blankInput = screen.getByLabelText('Answer for question 7');
    await user.type(blankInput, 'heatwaves');

    // Submit flow
    await user.click(screen.getByRole('button', { name: /Submit \(2\/8\)/i }));
    expect(screen.getByText(/Confirm Test Submission/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Confirm & Submit/i }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].answers['rq-4'].value).toBe('FALSE');
    expect(onSubmit.mock.calls[0][0].answers['rq-7'].value).toBe('heatwaves');
  });

  it('reveals accepted answers and explanations in Admin Answer Preview mode', () => {
    render(
      <ExamWorkspaceShell
        test={DEMO_READING_TEST}
        mode="PRACTICE"
        readOnly
        showAnswers
        onSubmit={vi.fn()}
      />
    );

    expect(screen.getAllByText(/Admin Answer Key/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Accepted: heatwaves/i)).toBeInTheDocument();
  });
});
