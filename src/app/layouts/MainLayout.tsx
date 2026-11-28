import { Outlet } from "react-router";
import Sidebar from "../../shared/sidebar";

export default function MainLayout() {
  return (
    // <AdminGuard>
      <div className="flex min-h-screen flex-col bg-canvas lg:h-screen lg:flex-row lg:overflow-hidden" dir="rtl">
        <Sidebar />
        <main className="relative isolate min-w-0 flex-1 overflow-y-auto bg-canvas p-5 lg:p-8">
          <div className="relative z-10">
            <Outlet />
          </div>
        </main>
      </div>
    // </AdminGuard>
  );
}
