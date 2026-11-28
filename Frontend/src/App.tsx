import { Provider } from 'react-redux';
import { MotionConfig } from 'framer-motion';
import { store } from '@/app/store';
import { AuthBootstrap } from '@/features/auth/AuthBootstrap';
import { AppRouter } from '@/routes/AppRouter';
import { ToastContainer } from '@/components/common';

export function App() {
  return (
    <Provider store={store}>
      <MotionConfig reducedMotion="user">
        <AuthBootstrap>
          <AppRouter />
          <ToastContainer />
        </AuthBootstrap>
      </MotionConfig>
    </Provider>
  );
}

export default App;
