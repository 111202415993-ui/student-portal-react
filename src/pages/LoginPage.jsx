import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../utils/axios";
import { successToast, errorToast } from "../helpers/toastHelper";

import Card from "../components/molecules/Card";
import Form from "../components/molecules/Form";
import Input from "../components/atoms/Input";
import Label from "../components/atoms/Label";
import Button from "../components/atoms/Button";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      // Ambil semua data user dari json-server
      const response = await api.get("/users");
      const user = response.data.find(
        (item) =>
          item.email === email &&
          String(item.password) === String(password)
      );

      if (!user) {
        setError("Email atau password salah.");
        errorToast("Login gagal! Email atau password salah.");
        return;
      }

      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("userEmail", user.email);
      localStorage.setItem("userName", user.name || "Admin");
      localStorage.setItem("userRole", user.role || "user");
      localStorage.setItem(
        "userPermissions",
        JSON.stringify(user.permissions || ["read"])
      );

      if (remember) {
        localStorage.setItem("rememberEmail", user.email);
      } else {
        localStorage.removeItem("rememberEmail");
      }

      successToast("Login berhasil! Selamat datang.");
      navigate("/admin/dashboard");
    } catch (err) {
      setError("Gagal terhubung ke server.");
      errorToast("Terjadi kesalahan! Pastikan json-server aktif.");
    }
  }

  return (
    <Card className="p-8 sm:p-10">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-blue-600">Login</h1>
        <p className="mt-2 text-sm text-slate-500">
          Silakan masuk ke akun administrator
        </p>
      </div>

      <Form onSubmit={handleSubmit}>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="Masukkan email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="Masukkan password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        <div className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
            className="size-4 accent-blue-600"
          />
          Ingat saya
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <Button type="submit" className="w-full">
          Login
        </Button>

        <p className="mt-4 text-center text-sm text-slate-600">
          Belum punya akun?{" "}
          <Link
            to="/register"
            className="font-semibold text-blue-600 hover:underline"
          >
            Daftar di sini
          </Link>
        </p>
      </Form>
    </Card>
  );
}

export default LoginPage;