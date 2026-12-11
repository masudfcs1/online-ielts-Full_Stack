import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import authReducer from '@/app/store/authSlice';
import uiReducer from '@/app/store/uiSlice';
import { baseApi } from '@/services/api/baseApi';
import { AiQuestionSetBuilderPage } from '@/pages/user/AiQuestionSetBuilderPage';
import { FloatingAiQuestionWidget } from '@/components/common/FloatingAiQuestionWidget';

function createStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      ui: uiReducer,
      [baseApi.reducerPath]: baseApi.reducer,
    },
    middleware: (getDefault) => getDefault().concat(baseApi.middleware),
  });
}

describe('AiQuestionSetBuilderPage', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        return new Response(
          JSON.stringify({
            success: true,
            message: 'AI IELTS question set generated',
            data: {
              title: 'Urban Vertical Farming Practice Set',
              subtitle: 'Generated Reading & Writing set',
              skill: 'FULL_MOCK',
              track: 'ACADEMIC',
              difficulty: 'INTERMEDIATE',
              durationMinutes: 45,
              assistantSummary: 'Generated a 2-page Reading and Writing set.',
              sections: [
                {
                  id: 'sec-reading-1',
                  order: 1,
                  title: 'Reading Passage 1: Vertical Farms',
                  skill: 'READING',
                  instructions: 'Read the passage and answer Questions 1.',
                  durationMinutes: 20,
                  passageTitle: 'Vertical Farming in Megacities',
                  paragraphs: [
                    {
                      label: 'A',
                      text: 'Indoor vertical farms use 95% less water than conventional open-field agriculture.',
                    },
                  ],
                  questionGroups: [
                    {
                      id: 'grp-1',
                      title: 'True / False / Not Given',
                      instruction: 'Choose TRUE, FALSE, or NOT GIVEN.',
                      type: 'TRUE_FALSE_NOT_GIVEN',
                      startNumber: 1,
                      endNumber: 1,
                      questions: [
                        {
                          id: 'q-1',
                          questionNumber: 1,
                          type: 'TRUE_FALSE_NOT_GIVEN',
                          prompt: 'Vertical farms consume significantly less water than traditional farms.',
                          correctAnswers: ['TRUE'],
                          explanation: 'Paragraph A states indoor vertical farms use 95% less water.',
                          evidenceParagraph: 'A',
                          marks: 1,
                        },
                      ],
                    },
                  ],
                },
                {
                  id: 'sec-writing-2',
                  order: 2,
                  title: 'Writing Task 2: Urban Food Policy',
                  skill: 'WRITING',
                  instructions: 'Write at least 250 words.',
                  durationMinutes: 40,
                  writingTaskType: 'TASK_2',
                  writingPrompt: 'Should cities subsidize indoor vertical farming?',
                  minWords: 250,
                  modelAnswer: 'Urban authorities should invest in vertical farming infrastructure...',
                  questionGroups: [],
                },
              ],
            },
          }),
          { status: 201, headers: { 'Content-Type': 'application/json' } }
        );
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('generates a multi-page question set from topic chat and supports page-wise answering', async () => {
    const user = userEvent.setup();
    const store = createStore();

    render(
      <Provider store={store}>
        <MemoryRouter>
          <AiQuestionSetBuilderPage />
        </MemoryRouter>
      </Provider>
    );

    const input = screen.getByLabelText(/Topic or refinement prompt/i);
    await user.type(input, 'Urban vertical farming');
    await user.click(screen.getByRole('button', { name: /^Generate$/i }));

    expect(await screen.findByText('Urban Vertical Farming Practice Set')).toBeInTheDocument();
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();
    expect(screen.getByText(/Vertical Farming in Megacities/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'TRUE' }));
    await user.click(screen.getByRole('button', { name: /Check Page Answers/i }));
    expect(screen.getByText(/Page Score: 1 \/ 1/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Next/i }));
    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument();
    expect(screen.getByText(/Should cities subsidize indoor vertical farming\?/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Auto-Fill Page/i }));
    expect(
      screen.getByPlaceholderText(/Write your IELTS essay response here/i)
    ).toHaveValue('Urban authorities should invest in vertical farming infrastructure...');

    await user.click(screen.getByRole('button', { name: /Send Answer/i }));
    expect(screen.getByText('Band 8.5 Model Answer')).toBeInTheDocument();
  });

  it('opens bottom-right floating AI Question Studio widget and generates paged set', async () => {
    const user = userEvent.setup();
    const store = createStore();

    render(
      <Provider store={store}>
        <MemoryRouter>
          <FloatingAiQuestionWidget />
        </MemoryRouter>
      </Provider>
    );

    await user.click(screen.getByRole('button', { name: /Open AI Question-Set Chatbot/i }));
    const promptInput = screen.getByLabelText(/Floating chatbot topic prompt/i);
    await user.type(promptInput, 'Urban vertical farming');
    await user.click(screen.getByRole('button', { name: /^Generate$/i }));

    expect(await screen.findByText('Page 1 of 2')).toBeInTheDocument();
  });
});
