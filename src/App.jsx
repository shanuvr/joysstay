import { Navigate, Route, Routes } from 'react-router-dom'
import AdminDashboardPage from './admin/AdminDashboardPage'
import AdminLogin from './admin/AdminLogin'
import HomePage from './pages/HomePage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/admin" element={<AdminLogin />} />
      <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
