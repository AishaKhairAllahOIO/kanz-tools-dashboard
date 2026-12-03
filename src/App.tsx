import { RouterProvider } from 'react-router';
import { AuthSessionProvider } from './features/auth/authSession';
import { router } from './app/router';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';

export default function App() {
  return (
    <ThemeProvider>
      <AuthSessionProvider>
        <RouterProvider router={router} />
      </AuthSessionProvider>
    </ThemeProvider>
  );
}