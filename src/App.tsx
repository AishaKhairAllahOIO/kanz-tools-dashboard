import { RouterProvider } from 'react-router';
import { AuthSessionProvider } from './features/auth/authSession';
import { router } from './app/router';

export default function App() {
  return (
    <AuthSessionProvider>
      <RouterProvider router={router} />
    </AuthSessionProvider>
  );
}