
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import Card from "../components/molecules/Card";
import Modal from "../components/molecules/Modal";
import Input from "../components/atoms/Input";
import Label from "../components/atoms/Label";
import Button from "../components/atoms/Button";

const dataAwal = [
  { nim: "20211001", nama: "Rina Amelia", status: true },
  { nim: "20211002", nama: "Andi Pratama", status: true },
  { nim: "20211003", nama: "Siti Rahma", status: false },
  { nim: "20211004", nama: "Budi Santoso", status: true },
  { nim: "20211005", nama: "Dewi Anggraini", status: false }
];

function MahasiswaPage() {
  const [mahasiswa, setMahasiswa] = useState(() => {
    const dataTersimpan = localStorage.getItem("dataMahasiswa");

    if (dataTersimpan) {
      const data = JSON.parse(dataTersimpan);

      // Menambahkan status untuk data lama dari Tugas 4
      return data.map((m) => ({
        ...m,
        status: typeof m.status === "boolean" ? m.status : true
      }));
    }

    return dataAwal;
  });

  const [isModalOpen, setModalOpen] = useState(false);
  const [editNim, setEditNim] = useState(null);

  const [formData, setFormData] = useState({
    nim: "",
    nama: "",
    status: true
  });

  const [error, setError] = useState("");

  // Menyimpan data mahasiswa ke localStorage
  useEffect(() => {
    localStorage.setItem(
      "dataMahasiswa",
      JSON.stringify(mahasiswa)
    );
  }, [mahasiswa]);

  // Menangkap perubahan input
  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  }

  // Membuka modal tambah
  function bukaTambah() {
    setEditNim(null);

    setFormData({
      nim: "",
      nama: "",
      status: true
    });

    setError("");
    setModalOpen(true);
  }

  // Membuka modal edit
  function bukaEdit(data) {
    setEditNim(data.nim);

    setFormData({
      nim: data.nim,
      nama: data.nama,
      status: data.status
    });

    setError("");
    setModalOpen(true);
  }

  // Menambah dan memperbarui data
  function handleSubmit(event) {
    event.preventDefault();

    const nimBersih = formData.nim.trim();
    const namaBersih = formData.nama.trim();

    // Validasi data wajib diisi
    if (!nimBersih || !namaBersih) {
      setError("NIM dan nama wajib diisi.");
      return;
    }

    // Validasi NIM unik
    const nimDuplikat = mahasiswa.some(
      (m) => m.nim === nimBersih && m.nim !== editNim
    );

    if (nimDuplikat) {
      setError("NIM sudah terdaftar. Gunakan NIM lain.");
      return;
    }

    const dataBaru = {
      nim: nimBersih,
      nama: namaBersih,
      status: formData.status
    };

    // Konfirmasi ketika mengedit
    if (editNim !== null) {
      const konfirmasi = window.confirm(
        "Apakah Anda yakin ingin memperbarui data mahasiswa ini?"
      );

      if (!konfirmasi) return;

      setMahasiswa((prev) =>
        prev.map((m) =>
          m.nim === editNim ? dataBaru : m
        )
      );
    } else {
      // Menambahkan mahasiswa baru
      setMahasiswa((prev) => [...prev, dataBaru]);
    }

    setModalOpen(false);
    setEditNim(null);
    setError("");
  }

  // Menghapus mahasiswa
  function hapusMahasiswa(targetNim) {
    const konfirmasi = window.confirm(
      "Apakah Anda yakin ingin menghapus data mahasiswa ini?"
    );

    if (!konfirmasi) return;

    setMahasiswa((prev) =>
      prev.filter((m) => m.nim !== targetNim)
    );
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
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead className="bg-blue-950 text-white">
              <tr>
                <th className="px-4 py-3">No.</th>
                <th className="px-4 py-3">NIM</th>
                <th className="px-4 py-3">Nama</th>
                <th className="px-4 py-3">Status</th>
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
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        m.status
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {m.status ? "Aktif" : "Tidak Aktif"}
                    </span>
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
        isOpen={isModalOpen}
        title={editNim !== null ? "Edit Mahasiswa" : "Tambah Mahasiswa"}
        onClose={() => {
          setModalOpen(false);
          setError("");
        }}
        onSubmit={handleSubmit}
      >
        <div>
          <Label htmlFor="nim">NIM</Label>
          <Input
            id="nim"
            name="nim"
            value={formData.nim}
            onChange={handleChange}
            placeholder="Masukkan NIM"
            required
          />
        </div>

        <div>
          <Label htmlFor="nama">Nama Mahasiswa</Label>
          <Input
            id="nama"
            name="nama"
            value={formData.nama}
            onChange={handleChange}
            placeholder="Masukkan nama mahasiswa"
            required
          />
        </div>

        <div>
          <Label htmlFor="status">Status Mahasiswa</Label>
          <select
            id="status"
            name="status"
            value={String(formData.status)}
            onChange={(event) =>
              setFormData((prev) => ({
                ...prev,
                status: event.target.value === "true"
              }))
            }
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
          >
            <option value="true">Aktif</option>
            <option value="false">Tidak Aktif</option>
          </select>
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
