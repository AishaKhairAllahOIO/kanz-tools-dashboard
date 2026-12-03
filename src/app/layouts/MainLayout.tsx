import { Outlet, useLocation, useNavigate } from "react-router";
import { Suspense, useCallback } from "react";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import Sidebar from "../../shared/sidebar";
import { logout } from "@/features/auth/api/authApi";
import { useAuthSession } from "@/features/auth/useAuthSession";
import { getStoredRefreshToken } from "@/shared/auth/sessionStorage";

// Fallback shown while a lazy route chunk is being fetched.
function PageLoadingFallback() {
  return (
    <LoadingSpinner label="جارٍ تحميل الصفحة..." fullPage />
  );
}

export default function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { clearSession } = useAuthSession();

  // Stable reference — only changes if clearSession or navigate change identity,
  // which React Router and useAuthSession guarantee they don't across normal renders.
  const handleLogout = useCallback(async () => {
    let logoutError = false;
    try {
      await logout(getStoredRefreshToken());
    } catch {
      logoutError = true;
    } finally {
      clearSession();
      void navigate("/signin", {
        replace: true,
        state: logoutError ? { logoutError: true } : null,
      });
    }
  }, [clearSession, navigate]);

  return (
    // <AdminGuard>
      <div className="flex min-h-screen flex-col bg-canvas lg:h-screen lg:flex-row lg:overflow-hidden" dir="rtl">
        <Sidebar onLogout={handleLogout} />
        <main className="relative isolate min-w-0 flex-1 overflow-y-auto bg-canvas p-5 lg:p-8">
          <div key={location.pathname} className="page-enter relative z-10">
            {/* Suspense catches lazy-loaded route chunks */}
            <Suspense fallback={<PageLoadingFallback />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>
    // </AdminGuard>
  );
}
