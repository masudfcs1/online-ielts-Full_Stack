import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DynamicQuestionBuilder } from '@/components/questions/DynamicQuestionBuilder';

describe('Admin DynamicQuestionBuilder workflow', () => {
  it('adds question groups, switches to Student & Answer previews, and publishes', async () => {
    const user = userEvent.setup();
    const onSaveDraft = vi.fn();
    const onPublish = vi.fn();

    render(
      <DynamicQuestionBuilder
        onSaveDraft={onSaveDraft}
        onPublish={onPublish}
      />
    );

    // Add a Multiple Choice group dynamically
    await user.click(screen.getByRole('button', { name: 'Multiple Choice' }));
    expect(screen.getByText(/Question Groups \(2\)/i)).toBeInTheDocument();

    // Switch to Student Preview
    await user.click(screen.getByRole('button', { name: /2\. Student Preview/i }));
    expect(screen.getByText(/Passage 1/i)).toBeInTheDocument();

    // Switch to Admin Answer Preview
    await user.click(screen.getByRole('button', { name: /3\. Admin Answer Preview/i }));
    expect(screen.getAllByText(/Admin Answer Key/i).length).toBeGreaterThan(0);

    // Publish
    await user.click(screen.getByRole('button', { name: /Publish Test/i }));
    expect(onPublish).toHaveBeenCalledTimes(1);
    expect(onPublish.mock.calls[0][0].status).toBe('PUBLISHED');
  });
});
