import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../utils/axios";
import { successToast, errorToast } from "../helpers/toastHelper";

import Card from "../components/molecules/Card";
import Form from "../components/molecules/Form";
import Input from "../components/atoms/Input";
import Label from "../components/atoms/Label";
import Button from "../components/atoms/Button";

function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Password dan konfirmasi password tidak cocok.");
      errorToast("Konfirmasi password tidak cocok!");
      return;
    }

    try {
      // Cek apakah email sudah terdaftar
      const cekEmail = await api.get(`/users?email=${email}`);
      if (cekEmail.data.length > 0) {
        setError("Email sudah terdaftar. Silakan gunakan email lain.");
        errorToast("Email sudah terdaftar!");
        return;
      }

      // Simpan user baru ke json-server via Axios POST
      await api.post("/users", {
        name,
        email,
        password,
        role: "user",
        permissions: ["read"],
      });

      successToast("Registrasi berhasil! Silakan login.");
      navigate("/login");
    } catch (err) {
      setError("Terjadi kesalahan pada server.");
      errorToast("Registrasi gagal! Pastikan json-server aktif.");
    }
  }

  return (
    <Card className="p-8 sm:p-10">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-blue-600">Registrasi</h1>
        <p className="mt-2 text-sm text-slate-500">
          Buat akun administrator baru
        </p>
      </div>

      <Form onSubmit={handleSubmit}>
        <div>
          <Label htmlFor="name">Nama Lengkap</Label>
          <Input
            id="name"
            type="text"
            placeholder="Masukkan nama lengkap"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </div>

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

        <div>
          <Label htmlFor="confirmPassword">Konfirmasi Password</Label>
          <Input
            id="confirmPassword"
            type="password"
            placeholder="Ulangi password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <Button type="submit" className="w-full">
          Daftar
        </Button>

        <p className="mt-4 text-center text-sm text-slate-600">
          Sudah punya akun?{" "}
          <Link
            to="/login"
            className="font-semibold text-blue-600 hover:underline"
          >
            Login di sini
          </Link>
        </p>
      </Form>
    </Card>
  );
}

export default RegisterPage;