
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom'

import PatientProvider from './context/PatientProvider'

import DashboardLayout from './layouts/DashboardLayout'
import Dashboard from './pages/Dashboard'
import Patients from './pages/Patients'
import PatientDetails from './pages/PatientDetails'
import Worklist from './pages/Worklist'

import ModulePlaceholder from './components/common/ModulePlaceholder'

export default function App() {
  return (
    <PatientProvider>
      <BrowserRouter>
        <Routes>

          <Route
            path="/"
            element={<Navigate to="/dashboard" replace />}
          />

          <Route element={<DashboardLayout />}>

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
              element={
                <ModulePlaceholder
                  title="Clinical Review"
                  description="Review risk assessments and interventions."
                />
                
              }
            />

            <Route
              path="/follow-ups"
              element={
                <ModulePlaceholder
                  title="Follow-up Tracking"
                  description="Manage approved post-discharge activities."
                />
              }
            />

          </Route>
          

          <Route
            path="*"
            element={<Navigate to="/dashboard" replace />}
          />

        </Routes>
      </BrowserRouter>
    </PatientProvider>
  )
}
