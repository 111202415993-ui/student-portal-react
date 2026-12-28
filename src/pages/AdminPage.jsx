
import { useState } from "react";

import AdminLayout from "../layouts/AdminLayout";
import Card from "../components/molecules/Card";
import Modal from "../components/molecules/Modal";
import Input from "../components/atoms/Input";
import Label from "../components/atoms/Label";
import Button from "../components/atoms/Button";

const dataAwal = [
  { nim: "20211001", nama: "Rina Amelia" },
  { nim: "20211002", nama: "Andi Pratama" },
  { nim: "20211003", nama: "Siti Rahma" },
  { nim: "20211004", nama: "Budi Santoso" },
  { nim: "20211005", nama: "Dewi Anggraini" }
];

function AdminPage({ email, onLogout }) {
  const [mahasiswa, setMahasiswa] = useState(dataAwal);
  const [isOpen, setIsOpen] = useState(false);
  const [editNim, setEditNim] = useState(null);
  const [nim, setNim] = useState("");
  const [nama, setNama] = useState("");
  const [error, setError] = useState("");

  function bukaTambah() {
    setEditNim(null);
    setNim("");
    setNama("");
    setError("");
    setIsOpen(true);
  }

  function bukaEdit(data) {
    setEditNim(data.nim);
    setNim(data.nim);
    setNama(data.nama);
    setError("");
    setIsOpen(true);
  }

  function simpanMahasiswa(event) {
    event.preventDefault();

    const nimBersih = nim.trim();
    const namaBersih = nama.trim();

    if (!nimBersih || !namaBersih) {
      setError("NIM dan nama wajib diisi.");
      return;
    }

    const duplikat = mahasiswa.some(
      (m) => m.nim === nimBersih && m.nim !== editNim
    );

    if (duplikat) {
      setError("NIM sudah terdaftar.");
      return;
    }

    if (editNim) {
      setMahasiswa((prev) =>
        prev.map((m) =>
          m.nim === editNim
            ? { nim: nimBersih, nama: namaBersih }
            : m
        )
      );
    } else {
      setMahasiswa((prev) => [
        ...prev,
        { nim: nimBersih, nama: namaBersih }
      ]);
    }

    setIsOpen(false);
  }

  function hapusMahasiswa(targetNim) {
    if (window.confirm("Yakin ingin menghapus mahasiswa ini?")) {
      setMahasiswa((prev) =>
        prev.filter((m) => m.nim !== targetNim)
      );
    }
  }

  return (
    <AdminLayout
      title="Mahasiswa"
      email={email}
      activeMenu="Mahasiswa"
      onLogout={onLogout}
    >
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800">
          Dashboard Mahasiswa
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Kelola data mahasiswa melalui halaman administrator.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card>
          <p className="text-sm text-slate-500">
            Total Mahasiswa
          </p>
          <p className="mt-2 text-3xl font-bold text-blue-600">
            {mahasiswa.length}
          </p>
        </Card>

        <Card>
          <p className="text-sm text-slate-500">
            Administrator
          </p>
          <p className="mt-2 break-all text-lg font-bold text-slate-800">
            {email}
          </p>
        </Card>
      </div>

      <Card className="p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-800">
              Daftar Mahasiswa
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Data mahasiswa yang terdaftar.
            </p>
          </div>

          <Button onClick={bukaTambah}>
            + Tambah Mahasiswa
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="bg-blue-950 text-white">
              <tr>
                <th className="px-4 py-3">No.</th>
                <th className="px-4 py-3">NIM</th>
                <th className="px-4 py-3">Nama</th>
                <th className="px-4 py-3 text-center">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {mahasiswa.map((m, index) => (
                <tr key={m.nim} className="hover:bg-slate-50">
                  <td className="px-4 py-3">{index + 1}</td>
                  <td className="px-4 py-3">{m.nim}</td>
                  <td className="px-4 py-3 font-medium">{m.nama}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-center gap-2">
                      <Button
                        variant="secondary"
                        onClick={() => bukaEdit(m)}
                      >
                        Edit
                      </Button>

                      <Button
                        variant="danger"
                        onClick={() => hapusMahasiswa(m.nim)}
                      >
                        Hapus
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {mahasiswa.length === 0 && (
            <p className="py-8 text-center text-slate-500">
              Belum ada data mahasiswa.
            </p>
          )}
        </div>
      </Card>

      <Modal
        isOpen={isOpen}
        title={editNim ? "Edit Mahasiswa" : "Tambah Mahasiswa"}
        onClose={() => setIsOpen(false)}
        onSubmit={simpanMahasiswa}
      >
        <div>
          <Label htmlFor="nim">NIM</Label>
          <Input
            id="nim"
            value={nim}
            onChange={(e) => setNim(e.target.value)}
            placeholder="Masukkan NIM"
            required
          />
        </div>

        <div>
          <Label htmlFor="nama">Nama</Label>
          <Input
            id="nama"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Masukkan nama mahasiswa"
            required
          />
        </div>

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}
      </Modal>
    </AdminLayout>
  );
}

export default AdminPage;
