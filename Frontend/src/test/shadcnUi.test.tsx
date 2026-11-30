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
import { DataTable, type DataTableColumn } from '@/components/tables/DataTable';
import { useState } from 'react';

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

    // ModuleExplorer Radix Tabs
    await user.click(screen.getByRole('tab', { name: /02.*IELTS Listening/i }));
    expect(screen.getByText(/Audio Player & Synchronized Transcripts/i)).toBeInTheDocument();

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
});
