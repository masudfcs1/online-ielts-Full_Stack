import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import authReducer from '@/app/store/authSlice';
import uiReducer from '@/app/store/uiSlice';
import { baseApi } from '@/services/api/baseApi';
import { LandingPage } from '@/pages/public/LandingPage';
import { AudioPlayer } from '@/components/exam/AudioPlayer';
import { BrandLogo, BrandMark } from '@/components/common';
import { Hero3DStage } from '@/components/landing/Hero3DStage';
import { HeroExamWorkbench } from '@/components/landing/HeroExamWorkbench';
import { ExamWorkspaceShell } from '@/components/exam/ExamWorkspaceShell';
import { DataTable, type DataTableColumn } from '@/components/tables/DataTable';
import { DEMO_READING_TEST } from '@/fixtures/publicDemoData';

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

describe('shadcn/ui interactive components & controls', () => {
  it('switches HeroExamWorkbench and ModuleExplorer Radix tabs cleanly', async () => {
    const user = userEvent.setup();
    const store = createStore();

    render(
      <Provider store={store}>
        <MemoryRouter>
          <LandingPage />
        </MemoryRouter>
      </Provider>
    );

    // Hero workbench Radix Tabs
    await user.click(screen.getByRole('tab', { name: /AI Writing Grader/i }));
    expect(screen.getByText(/Inline Candidate Draft vs AI Upgrade/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Speaking Studio/i }));
    expect(
      screen.getByText(/Describe a skill you learned online that proved useful/i)
    ).toBeInTheDocument();

    // Return to Reading tab and verify TFNG interactive button state
    await user.click(screen.getByRole('tab', { name: /Split-Screen Reading/i }));
    await user.click(screen.getByRole('button', { name: 'TRUE' }));
    expect(screen.getByText(/Re-check Paragraph A\./i)).toBeInTheDocument();

    // ModuleExplorer Radix Tabs: ensure inactive panels use data-[state=inactive]:hidden class
    const listeningTab = screen.getByRole('tab', { name: /IELTS Listening/i });
    await user.click(listeningTab);
    expect(listeningTab).toHaveAttribute('data-state', 'active');
    const activePanel = screen
      .getByText(/Audio Player & Synchronized Transcripts/i)
      .closest('[role="tabpanel"]');
    expect(activePanel).toHaveAttribute('data-state', 'active');
    expect(activePanel).toHaveClass('data-[state=inactive]:hidden');

    const readingTab = screen.getByRole('tab', { name: /IELTS Reading/i });
    expect(readingTab).toHaveAttribute('data-state', 'inactive');
    const inactiveReadingPanel = document.getElementById(
      readingTab.getAttribute('aria-controls') || ''
    );
    expect(inactiveReadingPanel).toHaveAttribute('data-state', 'inactive');
    expect(inactiveReadingPanel).toHaveAttribute('hidden');

    // Band Target Slider accessibility
    expect(screen.getByRole('slider', { name: 'Target Band Score' })).toBeInTheDocument();

    // Flashcard flip & Radix Accordion interaction
    await user.click(screen.getByRole('button', { name: /Flip Card/i }));
    expect(screen.getByRole('button', { name: /Word/i })).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', {
        name: /Are AI Writing and Speaking band estimates official IELTS scores\?/i,
      })
    );
    expect(
      screen.getByText(/Only official IELTS test centres issue certified scores\./i)
    ).toBeInTheDocument();
  });

  it('supports AudioPlayer shadcn speed controls and Radix sliders', async () => {
    const user = userEvent.setup();

    render(
      <AudioPlayer
        accent="Australian English"
        transcript={[
          { speaker: 'Coordinator', timestamp: '00:05', text: 'Welcome to orientation.' },
        ]}
      />
    );

    await user.click(screen.getByRole('button', { name: '1.25x' }));
    expect(screen.getByRole('slider', { name: 'Audio progress' })).toBeInTheDocument();
    expect(screen.getByRole('slider', { name: 'Audio volume' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Mute/i }));
    expect(screen.getByRole('button', { name: /Unmute/i })).toBeInTheDocument();
  });

  it('supports DataTable shadcn Checkbox row selection and column sorting', async () => {
    const user = userEvent.setup();
    const onSort = vi.fn();

    interface Row {
      id: number;
      title: string;
    }

    const rows: Row[] = [
      { id: 1, title: 'Academic Reading Practice 01' },
      { id: 2, title: 'Listening Simulation 02' },
    ];
    const columns: DataTableColumn<Row>[] = [
      { key: 'title', header: 'Test Title', sortable: true, render: (r) => r.title },
    ];

    function StatefulTable() {
      const [selected, setSelected] = useState<Array<string | number>>([]);
      return (
        <DataTable
          data={rows}
          columns={columns}
          rowKey={(r) => r.id}
          selectable
          selectedKeys={selected}
          onSelectionChange={setSelected}
          onSortChange={onSort}
        />
      );
    }

    render(<StatefulTable />);

    await user.click(screen.getByRole('checkbox', { name: 'Select row 1' }));
    expect(screen.getByRole('checkbox', { name: 'Select row 1' })).toBeChecked();

    await user.click(screen.getByRole('checkbox', { name: 'Select all rows' }));
    expect(screen.getByRole('checkbox', { name: 'Select row 2' })).toBeChecked();

    await user.click(screen.getByRole('button', { name: /Test Title/i }));
    expect(onSort).toHaveBeenCalledWith('title');
  });

  it('supports ExamWorkspaceShell mobile pane switcher between Passage and Questions', async () => {
    const user = userEvent.setup();

    render(
      <ExamWorkspaceShell
        test={DEMO_READING_TEST}
        mode="PRACTICE"
        onSubmit={vi.fn()}
      />
    );

    const questionsBtn = screen.getByRole('button', { name: /Questions \(8\)/i });
    await user.click(questionsBtn);
    const passageHeading = screen.getByText(/Designing Cool Cities/i);
    const passageContainer = passageHeading.closest('.lg\\:col-span-6');
    expect(passageContainer).toHaveClass('hidden', 'lg:flex');

    await user.click(screen.getByRole('button', { name: 'Split Stack' }));
    expect(passageContainer).not.toHaveClass('hidden');
  });

  it('renders ScholarBand IELTS crest mark, gradient wordmark, and IELTS badge', () => {
    const { container } = render(
      <div>
        <BrandLogo showSubtext />
        <BrandMark data-testid="standalone-mark" />
      </div>
    );

    expect(screen.getByText('4-Skill IELTS Studio')).toBeInTheDocument();
    expect(screen.getByText('IELTS')).toBeInTheDocument();
    expect(container.textContent).toContain('ScholarBand');
    const svg = screen.getByTestId('standalone-mark');
    expect(svg.tagName.toLowerCase()).toBe('svg');
    expect(svg.querySelectorAll('path').length).toBeGreaterThanOrEqual(5);
  });

  it('renders Hero3DStage with layered depth badges and interactive workbench tabs', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Hero3DStage>
          <HeroExamWorkbench />
        </Hero3DStage>
      </MemoryRouter>
    );

    expect(screen.getByText('Band 8.0 Target')).toBeInTheDocument();
    expect(screen.getByText('+1.0 Score Jump')).toBeInTheDocument();
    expect(screen.getAllByText('Speaking Studio').length).toBeGreaterThanOrEqual(1);

    await user.hover(screen.getByText('Band 8.0 Target'));
    await user.click(screen.getByRole('tab', { name: /AI Writing Grader/i }));
    expect(screen.getByText(/Inline Candidate Draft vs AI Upgrade/i)).toBeInTheDocument();
  });
});
