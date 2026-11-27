
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet
} from 'react-router-dom'

import AuthProvider from './context/AuthProvider'
import PatientProvider from './context/PatientProvider'
import CareProvider from './context/CareProvider'
import DischargeProvider from './context/DischargeProvider'

import useAuth from './hooks/useAuth'

import ProtectedRoute from './routes/ProtectedRoute'
import DashboardLayout from './layouts/DashboardLayout'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Patients from './pages/Patients'
import PatientDetails from './pages/PatientDetails'
import Worklist from './pages/Worklist'
import Reviews from './pages/Reviews'
import FollowUps from './pages/FollowUps'

function WorkspaceProviders() {
  const { user } = useAuth()

  return (
    <PatientProvider key={user.id}>
      <CareProvider>
        <DischargeProvider>
          <Outlet />
        </DischargeProvider>
      </CareProvider>
    </PatientProvider>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* Public Routes */}

          <Route
            path="/login"
            element={<Login />}
          />

          {/* Protected Routes */}

          <Route element={<ProtectedRoute />}>

            <Route element={<WorkspaceProviders />}>

              <Route element={<DashboardLayout />}>

                <Route
                  path="/"
                  element={
                    <Navigate to="/dashboard" replace />
                  }
                />

                <Route
                  path="/dashboard"
                  element={<Dashboard />}
                />

                <Route
                  path="/patients"
                  element={<Patients />}
                />

                <Route
                  path="/patients/:id"
                  element={<PatientDetails />}
                />

                <Route
                  path="/worklist"
                  element={<Worklist />}
                />

                <Route
                  path="/reviews"
                  element={<Reviews />}
                />

                <Route
                  path="/follow-ups"
                  element={<FollowUps />}
                />

              </Route>

            </Route>

          </Route>

          {/* Fallback Route */}

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
