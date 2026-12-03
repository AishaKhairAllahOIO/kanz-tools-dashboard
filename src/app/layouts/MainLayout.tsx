import { Outlet } from "react-router";
import { useNavigate } from "react-router";
import Sidebar from "../../shared/sidebar";
import { logout } from "@/features/auth/api/authApi";
import { useAuthSession } from "@/features/auth/useAuthSession";
import { getStoredRefreshToken } from "@/shared/auth/sessionStorage";

export default function MainLayout() {
  const navigate = useNavigate();
  const { clearSession } = useAuthSession();

  async function handleLogout() {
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
  }

  return (
    // <AdminGuard>
      <div className="flex min-h-screen flex-col bg-canvas lg:h-screen lg:flex-row lg:overflow-hidden" dir="rtl">
        <Sidebar onLogout={() => void handleLogout()} />
        <main className="relative isolate min-w-0 flex-1 overflow-y-auto bg-canvas p-5 lg:p-8">
          <div className="relative z-10">
            <Outlet />
          </div>
        </main>
      </div>
    // </AdminGuard>
  );
}
