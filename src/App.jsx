import { Navigate, Route, Routes } from 'react-router-dom'
import AdminDashboardPage from './admin/AdminDashboardPage'
import AdminLogin from './admin/AdminLogin'
import FindBookingPage from './pages/FindBookingPage'
import HomePage from './pages/HomePage'
import RoomsPage from './pages/RoomsPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/rooms" element={<RoomsPage />} />
      <Route path="/find-booking" element={<FindBookingPage />} />
      <Route path="/admin" element={<AdminLogin />} />
      <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
