import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'info' | 'warning';
}

interface UiState {
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  currency: 'BDT' | 'USD';
  toasts: ToastItem[];
}

const initialState: UiState = {
  sidebarCollapsed: false,
  mobileNavOpen: false,
  currency: 'BDT',
  toasts: [],
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setMobileNavOpen: (state, action: PayloadAction<boolean>) => {
      state.mobileNavOpen = action.payload;
    },
    setCurrency: (state, action: PayloadAction<'BDT' | 'USD'>) => {
      state.currency = action.payload;
    },
    pushToast: (state, action: PayloadAction<Omit<ToastItem, 'id'>>) => {
      state.toasts.push({
        ...action.payload,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      });
    },
    dismissToast: (state, action: PayloadAction<string>) => {
      state.toasts = state.toasts.filter((item) => item.id !== action.payload);
    },
  },
});

export const { toggleSidebar, setMobileNavOpen, setCurrency, pushToast, dismissToast } = uiSlice.actions;
export default uiSlice.reducer;
