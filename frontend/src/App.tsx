import { useEffect } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from 'react-router-dom'
import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { LoaderCircle } from 'lucide-react'

import { useAuthStore } from './stores/auth.store'

import AuthLayout from './layouts/AuthLayout'
import AppLayout from './layouts/AppLayout'

import ProtectedRoute from './routes/ProtectedRoute'

import LoginPage from './features/auth/LoginPage'
import RegisterPage from './features/auth/RegisterPage'
import DashboardPage from './features/dashboard/DashboardPage'
import PlaceholderPage from './pages/PlaceholderPage'

import ForgotPasswordPage from './features/auth/ForgotPasswordPage'
import ResetPasswordPage from './features/auth/ResetPasswordPage'
import SecurityPage from './features/settings/SecurityPage'

import ProfilePage from './features/profile/ProfilePage'
import ResumePage from './features/resume/ResumePage'
import AnalysisPage from './features/analysis/AnalysisPage'
import JobsPage from './features/jobs/JobsPage'

import JobDetailsPage from './features/jobs/JobDetailsPage'
import SavedJobsPage from './features/jobs/SavedJobsPage'

import ApplicationsPage from './features/applications/ApplicationsPage'
import NotificationsPage from './features/notifications/NotificationsPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

function PublicRoute() {
  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated,
  )

  const isLoading = useAuthStore(
    (state) => state.isLoading,
  )

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoaderCircle className="animate-spin text-indigo-400" size={32} />
      </div>
    )
  }

  return isAuthenticated
    ? <Navigate to="/dashboard" replace />
    : <Outlet />
}

function AppRoutes() {
  const initialize = useAuthStore((state) => state.initialize)

  useEffect(() => {
    void initialize()
  }, [initialize])

  return (
    <Routes>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route element={<PublicRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
      </Route>

      <Route element={<AuthLayout />}>
        <Route
          path="/forgot-password"
          element={<ForgotPasswordPage />}
        />

        <Route
          path="/reset-password"
          element={<ResetPasswordPage />}
        />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>

          <Route path="/dashboard" element={<DashboardPage />} />

          <Route path="/profile" element={<ProfilePage />} />

          <Route path="/resume" element={<ResumePage />} />

          <Route
            path="/ai-analysis"
            element={
              <AnalysisPage key="ai" mode="ai" />
            }
          />

          <Route
            path="/ats"
            element={
              <AnalysisPage key="ats" mode="ats" />
            }
          />

          <Route path="/jobs" element={<JobsPage />} />

          <Route
            path="/jobs/:jobId"
            element={<JobDetailsPage />}
          />

          <Route
            path="/saved-jobs"
            element={<SavedJobsPage />}
          />

          <Route
            path="/applications"
            element={<ApplicationsPage />}
          />

          <Route
            path="/notifications"
            element={<NotificationsPage />}
          />

          <Route path="/interviews" element={<PlaceholderPage title="AI Interview Simulator" />} />

          <Route path="/roadmap" element={<PlaceholderPage title="Learning Roadmap" />} />

          <Route path="/analytics" element={<PlaceholderPage title="Career Analytics" />} />

          <Route path="/assistant" element={<PlaceholderPage title="AI Career Assistant" />} />

          <Route path="/settings" element={<SecurityPage />} />

          <Route path="/settings/security" element={<SecurityPage />} />

        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />

    </Routes>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>

      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>

      <Toaster
        theme="dark"
        position="top-right"
        richColors
        closeButton
      />

    </QueryClientProvider>
  )
}