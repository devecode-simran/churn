import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import LoadingState from './components/LoadingState'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const ChurnRadar = lazy(() => import('./pages/ChurnRadar'))
const Customer360 = lazy(() => import('./pages/Customer360'))
const RevenueRisk = lazy(() => import('./pages/RevenueRisk'))
const Simulator = lazy(() => import('./pages/Simulator'))
const NotFound = lazy(() => import('./pages/NotFound'))

function PageFallback() {
  return (
    <div className="mx-auto max-w-7xl">
      <LoadingState variant="dashboard" label="Loading workspace" />
    </div>
  )
}

function SuspenseOutlet() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Outlet />
    </Suspense>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route element={<SuspenseOutlet />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/churn-radar" element={<ChurnRadar mode="radar" />} />
            <Route path="/customers" element={<ChurnRadar mode="customers" />} />
            <Route path="/customers/:id" element={<Customer360 />} />
            <Route path="/revenue-risk" element={<RevenueRisk />} />
            <Route path="/simulator" element={<Simulator />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
