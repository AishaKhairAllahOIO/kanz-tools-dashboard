import { Outlet } from 'react-router'

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen bg-white dark:bg-gray-900">
      {/* Left decorative panel — hidden on small screens */}
      <div className="hidden flex-col justify-between bg-gradient-to-br from-blue-600 to-blue-800 p-12 lg:flex lg:w-1/2">
        <div>
          <span className="text-2xl font-bold text-white tracking-tight">Kanz Tools</span>
        </div>
        <div>
          <blockquote className="text-xl font-medium leading-relaxed text-white/90">
            "The tools you need to manage your business, all in one place."
          </blockquote>
          <p className="mt-4 text-sm text-blue-200">Kanz Tools Dashboard</p>
        </div>
        <div className="text-xs text-blue-300">
          © {new Date().getFullYear()} Kanz Tools. All rights reserved.
        </div>
      </div>

      {/* Right content panel */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 lg:px-16">
        {/* Mobile logo */}
        <div className="mb-8 lg:hidden">
          <span className="text-2xl font-bold text-blue-600">Kanz Tools</span>
        </div>
        <Outlet />
      </div>
    </div>
  )
}
