import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import AuthLayout from "./layouts/AuthLayout";
import AdminLayout from "./layouts/AdminLayout";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import Mahasiswa from "./pages/Mahasiswa";
import DetailMahasiswaPage from "./pages/DetailMahasiswaPage";
import DosenPage from "./pages/DosenPage";
import MataKuliahPage from "./pages/MataKuliahPage";
import KelasPage from "./pages/KelasPage";
import UserManagementPage from "./pages/UserManagementPage";

import ProtectedRoute from "./routes/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Layout Auth */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Layout Admin dengan Protected Route */}
        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="mahasiswa" element={<Mahasiswa />} />
            <Route
              path="mahasiswa/:nim"
              element={<DetailMahasiswaPage />}
            />
            <Route path="dosen" element={<DosenPage />} />
            <Route path="matakuliah" element={<MataKuliahPage />} />
            <Route path="kelas" element={<KelasPage />} />
            <Route path="users" element={<UserManagementPage />} />
          </Route>
        </Route>

        {/* Halaman awal */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;