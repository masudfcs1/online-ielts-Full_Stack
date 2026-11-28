import { useEffect, type ReactNode } from 'react';
import { useLazyGetProfileQuery } from '@/services/api/authApi';
import { useAppDispatch, useAppSelector } from '@/app/hooks/redux';
import { markAuthInitialized } from '@/app/store/authSlice';

export function AuthBootstrap({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const isInitialized = useAppSelector((state) => state.auth.isInitialized);
  const [fetchProfile] = useLazyGetProfileQuery();

  useEffect(() => {
    if (isInitialized) return;
    void fetchProfile()
      .unwrap()
      .catch(() => {
        dispatch(markAuthInitialized());
      });
  }, [isInitialized, fetchProfile, dispatch]);

  return <>{children}</>;
}
