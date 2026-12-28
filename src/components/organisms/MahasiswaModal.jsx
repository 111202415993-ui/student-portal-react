
import { useEffect, useState } from "react";
import { errorToast } from "../../helpers/toastHelper";

function MahasiswaModal({
  isModalOpen,
  onClose,
  onSubmit,
  selectedMahasiswa
}) {
  const [form, setForm] = useState({
    nim: "",
    nama: "",
    status: true
  });

  const [error, setError] = useState("");

  useEffect(() => {
    if (selectedMahasiswa) {
      setForm({
        nim: selectedMahasiswa.nim,
        nama: selectedMahasiswa.nama,
        status: selectedMahasiswa.status
      });
    } else {
      setForm({
        nim: "",
        nama: "",
        status: true
      });
    }

    setError("");
  }, [selectedMahasiswa, isModalOpen]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        name === "status"
          ? value === "true"
          : value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nimBersih = form.nim.trim();
    const namaBersih = form.nama.trim();

    if (!nimBersih || !namaBersih) {
      setError("NIM dan nama mahasiswa wajib diisi.");
      errorToast("Gagal menyimpan! NIM dan nama wajib diisi.");
      return;
    }

    if (!/^\d+$/.test(nimBersih)) {
      setError("NIM harus berupa angka.");
      errorToast("Gagal menyimpan! NIM harus berupa angka.");
      return;
    }

    const dataMahasiswa = {
      nim: nimBersih,
      nama: namaBersih,
      status: form.status
    };

    const berhasil = await onSubmit(dataMahasiswa);

    if (berhasil) {
      onClose();
    }
  }

  if (!isModalOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white shadow-2xl">

        <div className="flex items-center justify-between border-b border-slate-200 p-5">
          <h2 className="text-xl font-bold text-slate-800">
            {selectedMahasiswa
              ? "Edit Mahasiswa"
              : "Tambah Mahasiswa"}
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="text-2xl text-slate-500 hover:text-red-600"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">

          <div>
            <label
              htmlFor="nim"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              NIM
            </label>

            <input
              id="nim"
              name="nim"
              type="text"
              value={form.nim}
              onChange={handleChange}
              placeholder="Masukkan NIM"
              disabled={!!selectedMahasiswa}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="nama"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Nama Mahasiswa
            </label>

            <input
              id="nama"
              name="nama"
              type="text"
              value={form.nama}
              onChange={handleChange}
              placeholder="Masukkan nama mahasiswa"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="status"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Status Mahasiswa
            </label>

            <select
              id="status"
              name="status"
              value={String(form.status)}
              onChange={handleChange}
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

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-300"
            >
              Batal
            </button>

            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default MahasiswaModal;
