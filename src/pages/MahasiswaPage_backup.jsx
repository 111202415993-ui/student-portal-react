
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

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

function MahasiswaPage() {
  const [mahasiswa, setMahasiswa] = useState(() => {
    const dataTersimpan = localStorage.getItem("dataMahasiswa");

    return dataTersimpan
      ? JSON.parse(dataTersimpan)
      : dataAwal;
  });

  const [isOpen, setIsOpen] = useState(false);
  const [editNim, setEditNim] = useState(null);
  const [nim, setNim] = useState("");
  const [nama, setNama] = useState("");
  const [error, setError] = useState("");

  // Menyimpan perubahan data ke localStorage
  useEffect(() => {
    localStorage.setItem(
      "dataMahasiswa",
      JSON.stringify(mahasiswa)
    );
  }, [mahasiswa]);

  // Membuka modal tambah mahasiswa
  function bukaTambah() {
    setEditNim(null);
    setNim("");
    setNama("");
    setError("");
    setIsOpen(true);
  }

  // Membuka modal edit mahasiswa
  function bukaEdit(data) {
    setEditNim(data.nim);
    setNim(data.nim);
    setNama(data.nama);
    setError("");
    setIsOpen(true);
  }

  // Menyimpan data mahasiswa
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

    if (editNim !== null) {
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
    setEditNim(null);
    setError("");
  }

  // Menghapus data mahasiswa
  function hapusMahasiswa(targetNim) {
    const konfirmasi = window.confirm(
      "Yakin ingin menghapus mahasiswa ini?"
    );

    if (konfirmasi) {
      setMahasiswa((prev) =>
        prev.filter((m) => m.nim !== targetNim)
      );
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800">
          Data Mahasiswa
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Kelola data mahasiswa melalui halaman administrator.
        </p>
      </div>

      <Card className="p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-800">
              Daftar Mahasiswa
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Total {mahasiswa.length} mahasiswa terdaftar.
            </p>
          </div>

          <Button onClick={bukaTambah}>
            + Tambah Mahasiswa
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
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
                  <td className="px-4 py-3">
                    {index + 1}
                  </td>

                  <td className="px-4 py-3">
                    {m.nim}
                  </td>

                  <td className="px-4 py-3 font-medium">
                    {m.nama}
                  </td>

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

                      <Link
                        to={`/admin/mahasiswa/${m.nim}`}
                        className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                      >
                        Detail
                      </Link>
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
        title={editNim !== null ? "Edit Mahasiswa" : "Tambah Mahasiswa"}
        onClose={() => {
          setIsOpen(false);
          setError("");
        }}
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
          <p className="text-sm text-red-600">
            {error}
          </p>
        )}
      </Modal>
    </div>
  );
}

export default MahasiswaPage;
