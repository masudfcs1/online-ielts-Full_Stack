import { useCallback } from 'react';
import { useAppDispatch } from '@/app/hooks/redux';
import { pushToast } from '@/app/store/uiSlice';

export function useToast() {
  const dispatch = useAppDispatch();

  const notify = useCallback(
    (title: string, description?: string, variant: 'success' | 'error' | 'info' | 'warning' = 'info') => {
      dispatch(pushToast({ title, description, variant }));
    },
    [dispatch]
  );

  return {
    success: (title: string, description?: string) => notify(title, description, 'success'),
    error: (title: string, description?: string) => notify(title, description, 'error'),
    info: (title: string, description?: string) => notify(title, description, 'info'),
    warning: (title: string, description?: string) => notify(title, description, 'warning'),
  };
}
