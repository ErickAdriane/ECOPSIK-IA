import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './AppLayout'
import AdminLoginPage from './pages/AdminLoginPage'
import AdminsPage from './pages/AdminsPage'
import DevWellPage from './pages/DevWellPage'
import HomePage from './pages/HomePage'
import AiPage from './pages/AiPage'
import CadastroPage from './pages/CadastroPage'
import FeedPage from './pages/FeedPage'
import LoginPage from './pages/LoginPage'
import UploadPage from './pages/UploadPage'

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admins" element={<AdminsPage />} />
        <Route path="/devwell" element={<DevWellPage />} />
        <Route path="/" element={<HomePage />} />
        <Route path="/ai" element={<AiPage />} />
        <Route path="/cadastro" element={<CadastroPage />} />
        <Route path="/feed" element={<FeedPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
