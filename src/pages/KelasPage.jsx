import { useState } from "react";
import {
  useKelas,
  useCreateKelas,
  useUpdateKelas,
  useDeleteKelas,
} from "../utils/hooks/useKelas";
import { useMataKuliah } from "../utils/hooks/useMataKuliah";
import { useDosen } from "../utils/hooks/useDosen";
import { useMahasiswa } from "../utils/hooks/useMahasiswa";
import Pagination from "../components/molecules/Pagination";
import { confirmSwal } from "../helpers/swalHelper";
import { successToast, errorToast } from "../helpers/toastHelper";

function KelasPage() {
  const { data: kelas = [], isLoading, isError } = useKelas();
  const { data: matakuliah = [] } = useMataKuliah();
  const { data: dosen = [] } = useDosen();
  const { data: mahasiswa = [] } = useMahasiswa();

  const createMutation = useCreateKelas();
  const updateMutation = useUpdateKelas();
  const deleteMutation = useDeleteKelas();

  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedKelas, setSelectedKelas] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const [formData, setFormData] = useState({
    kode: "",
    nama: "",
    ruang: "",
    kuota: 40,
    mataKuliahId: "",
    dosenId: "",
    mahasiswaIds: [],
  });

  const permissions = JSON.parse(
    localStorage.getItem("userPermissions") || '["read"]'
  );
  const canCreate = permissions.includes("create");
  const canUpdate = permissions.includes("update");
  const canDelete = permissions.includes("delete");

  // Helper ambil detail objek
  const getMkById = (id) => matakuliah.find((m) => String(m.id) === String(id));
  const getDosenById = (id) => dosen.find((d) => String(d.id) === String(id));
  const getMhsById = (id) => mahasiswa.find((m) => String(m.id) === String(id));

  // Hitung total SKS yang sudah diampu dosen (bisa mengecualikan kelas yg sedang diedit)
  function getSksDosen(dosenId, excludeKelasId = null) {
    return kelas.reduce((total, k) => {
      if (excludeKelasId && String(k.id) === String(excludeKelasId)) {
        return total;
      }
      if (String(k.dosenId) === String(dosenId)) {
        const mk = getMkById(k.mataKuliahId);
        return total + (mk ? Number(mk.sks) : 0);
      }
      return total;
    }, 0);
  }

  // Hitung total SKS yang sudah diambil mahasiswa (bisa mengecualikan kelas yg sedang diedit)
  function getSksMahasiswa(mhsId, excludeKelasId = null) {
    return kelas.reduce((total, k) => {
      if (excludeKelasId && String(k.id) === String(excludeKelasId)) {
        return total;
      }
      const list = k.mahasiswaIds || [];
      if (list.includes(String(mhsId))) {
        const mk = getMkById(k.mataKuliahId);
        return total + (mk ? Number(mk.sks) : 0);
      }
      return total;
    }, 0);
  }

  const totalItems = kelas.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * itemsPerPage;
  const paginatedData = kelas.slice(startIndex, startIndex + itemsPerPage);

  function handleItemsPerPageChange(newLimit) {
    setItemsPerPage(newLimit);
    setCurrentPage(1);
  }

  function openAddModal() {
    setSelectedKelas(null);
    setFormData({
      kode: "",
      nama: "",
      ruang: "",
      kuota: 40,
      mataKuliahId: "",
      dosenId: "",
      mahasiswaIds: [],
    });
    setModalOpen(true);
  }

  function openEditModal(item) {
    setSelectedKelas(item);
    setFormData({
      kode: item.kode,
      nama: item.nama,
      ruang: item.ruang,
      kuota: item.kuota,
      mataKuliahId: item.mataKuliahId ? String(item.mataKuliahId) : "",
      dosenId: item.dosenId ? String(item.dosenId) : "",
      mahasiswaIds: (item.mahasiswaIds || []).map(String),
    });
    setModalOpen(true);
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "kuota" ? Number(value) : value,
    }));
  }

  function handleToggleMahasiswa(mhsId) {
    const idStr = String(mhsId);
    setFormData((prev) => ({
      ...prev,
      mahasiswaIds: prev.mahasiswaIds.includes(idStr)
        ? prev.mahasiswaIds.filter((id) => id !== idStr)
        : [...prev.mahasiswaIds, idStr],
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const selectedMk = getMkById(formData.mataKuliahId);
    const selectedDsn = getDosenById(formData.dosenId);

    if (!selectedMk) {
      errorToast("Silakan pilih Mata Kuliah terlebih dahulu!");
      return;
    }
    if (!selectedDsn) {
      errorToast("Silakan pilih Dosen Pengampu terlebih dahulu!");
      return;
    }

    const mkSks = Number(selectedMk.sks) || 0;
    const excludeId = selectedKelas ? selectedKelas.id : null;

    // VALIDASI 1: 1 Mata Kuliah hanya boleh ada 1 Dosen
    const conflictKelas = kelas.find(
      (k) =>
        String(k.id) !== String(excludeId) &&
        String(k.mataKuliahId) === String(formData.mataKuliahId) &&
        String(k.dosenId) !== String(formData.dosenId)
    );
    if (conflictKelas) {
      const otherDosen = getDosenById(conflictKelas.dosenId);
      errorToast(
        `Mata kuliah "${selectedMk.nama}" sudah diampu oleh ${
          otherDosen ? otherDosen.nama : "dosen lain"
        }! 1 Mata Kuliah hanya boleh memiliki 1 Dosen.`
      );
      return;
    }

    // VALIDASI 2: Max SKS Dosen
    const sksDosenSaatIni = getSksDosen(formData.dosenId, excludeId);
    const maxSksDosen = Number(selectedDsn.maxSks) || 12;
    if (sksDosenSaatIni + mkSks > maxSksDosen) {
      errorToast(
        `SKS Dosen ${selectedDsn.nama} melebihi batas! (${sksDosenSaatIni} + ${mkSks} > ${maxSksDosen} SKS)`
      );
      return;
    }

    // VALIDASI 3: Max SKS Mahasiswa
    for (const mhsId of formData.mahasiswaIds) {
      const mhs = getMhsById(mhsId);
      if (!mhs) continue;
      const sksMhsSaatIni = getSksMahasiswa(mhsId, excludeId);
      const maxSksMhs = Number(mhs.maxSks) || 24;
      if (sksMhsSaatIni + mkSks > maxSksMhs) {
        errorToast(
          `SKS Mahasiswa ${mhs.nama} melebihi batas! (${sksMhsSaatIni} + ${mkSks} > ${maxSksMhs} SKS)`
        );
        return;
      }
    }

    try {
      if (selectedKelas) {
        const result = await confirmSwal({
          title: "Simpan Perubahan?",
          text: "Apakah Anda yakin ingin memperbarui pengelolaan kelas ini?",
          confirmButtonText: "Ya, Simpan",
          cancelButtonText: "Batal",
          icon: "question",
        });
        if (!result.isConfirmed) return;

        await updateMutation.mutateAsync({
          id: selectedKelas.id,
          data: formData,
        });
        successToast("Data kelas berhasil diperbarui!");
      } else {
        await createMutation.mutateAsync(formData);
        successToast("Data kelas berhasil ditambahkan!");
      }

      setModalOpen(false);
    } catch (error) {
      errorToast("Gagal menyimpan data kelas!");
    }
  }

  async function handleDelete(id) {
    const result = await confirmSwal({
      title: "Hapus Kelas?",
      text: "Data kelas yang dihapus tidak dapat dikembalikan.",
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
      icon: "warning",
    });

    if (result.isConfirmed) {
      try {
        await deleteMutation.mutateAsync(id);
        successToast("Data kelas berhasil dihapus!");
      } catch (error) {
        errorToast("Gagal menghapus data kelas!");
      }
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Pengelolaan Kelas
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Atur Mata Kuliah (1 Dosen), Dosen Pengampu, dan Mahasiswa dengan
            validasi Max SKS.
          </p>
        </div>

        {canCreate && (
          <button
            type="button"
            onClick={openAddModal}
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            + Tambah Kelas
          </button>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-100 text-xs uppercase text-slate-700">
            <tr>
              <th className="px-6 py-4">No</th>
              <th className="px-6 py-4">Kelas</th>
              <th className="px-6 py-4">Mata Kuliah</th>
              <th className="px-6 py-4">Dosen Pengampu</th>
              <th className="px-6 py-4">Mahasiswa</th>
              <th className="px-6 py-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {isLoading ? (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center">
                  Memuat data...
                </td>
              </tr>
            ) : isError ? (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center text-red-500">
                  Gagal memuat data. Pastikan json-server aktif!
                </td>
              </tr>
            ) : paginatedData.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center">
                  Belum ada data kelas.
                </td>
              </tr>
            ) : (
              paginatedData.map((item, index) => {
                const mk = getMkById(item.mataKuliahId);
                const dsn = getDosenById(item.dosenId);
                const mhsList = item.mahasiswaIds || [];
                return (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">{startIndex + index + 1}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">
                        {item.kode} — {item.nama}
                      </div>
                      <div className="text-xs text-slate-500">
                        Ruang {item.ruang} | Kuota {item.kuota}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {mk ? (
                        <>
                          <div className="font-medium text-slate-800">
                            {mk.nama}
                          </div>
                          <span className="inline-block rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
                            {mk.sks} SKS
                          </span>
                        </>
                      ) : (
                        <span className="text-xs italic text-slate-400">
                          Belum dipilih
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {dsn ? (
                        <div>
                          <div className="font-medium text-slate-800">
                            {dsn.nama}
                          </div>
                          <div className="text-xs text-slate-500">
                            Max: {dsn.maxSks || 12} SKS
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs italic text-slate-400">
                          Belum dipilih
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {mhsList.length === 0 ? (
                          <span className="text-xs italic text-slate-400">
                            Belum ada mahasiswa
                          </span>
                        ) : (
                          mhsList.map((id) => {
                            const mhs = getMhsById(id);
                            return mhs ? (
                              <span
                                key={id}
                                className="rounded bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700"
                              >
                                {mhs.nama}
                              </span>
                            ) : null;
                          })
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center space-x-2">
                      {canUpdate && (
                        <button
                          onClick={() => openEditModal(item)}
                          className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-600"
                        >
                          Edit
                        </button>
                      )}
                      {canDelete && (
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                        >
                          Hapus
                        </button>
                      )}
                      {!canUpdate && !canDelete && (
                        <span className="text-xs italic text-slate-400">
                          Hanya Lihat
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {!isLoading && !isError && totalItems > 0 && (
        <Pagination
          currentPage={safeCurrentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onItemsPerPageChange={handleItemsPerPageChange}
        />
      )}

      {/* Modal Tambah / Edit Kelas */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-xl font-bold text-slate-800">
              {selectedKelas ? "Edit Kelas" : "Tambah Kelas"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Kode Kelas
                  </label>
                  <input
                    type="text"
                    name="kode"
                    value={formData.kode}
                    onChange={handleChange}
                    required
                    placeholder="Contoh: A11.4301"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Nama Kelas
                  </label>
                  <input
                    type="text"
                    name="nama"
                    value={formData.nama}
                    onChange={handleChange}
                    required
                    placeholder="Contoh: Pemsik A"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Ruang
                  </label>
                  <input
                    type="text"
                    name="ruang"
                    value={formData.ruang}
                    onChange={handleChange}
                    required
                    placeholder="Contoh: H.4.1"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Kuota
                  </label>
                  <input
                    type="number"
                    name="kuota"
                    min="1"
                    max="100"
                    value={formData.kuota}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Pilih Mata Kuliah */}
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Mata Kuliah (1 MK = 1 Dosen)
                </label>
                <select
                  name="mataKuliahId"
                  value={formData.mataKuliahId}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                >
                  <option value="">-- Pilih Mata Kuliah --</option>
                  {matakuliah.map((mk) => (
                    <option key={mk.id} value={mk.id}>
                      {mk.kode} - {mk.nama} ({mk.sks} SKS)
                    </option>
                  ))}
                </select>
              </div>

              {/* Pilih Dosen */}
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Dosen Pengampu
                </label>
                <select
                  name="dosenId"
                  value={formData.dosenId}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                >
                  <option value="">-- Pilih Dosen --</option>
                  {dosen.map((dsn) => {
                    const terpakai = getSksDosen(
                      dsn.id,
                      selectedKelas ? selectedKelas.id : null
                    );
                    const max = dsn.maxSks || 12;
                    return (
                      <option key={dsn.id} value={dsn.id}>
                        {dsn.nama} (SKS: {terpakai}/{max})
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Pilih Mahasiswa (Checkbox) */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Pilih Mahasiswa ({formData.mahasiswaIds.length} dipilih)
                </label>
                <div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border border-slate-200 p-3">
                  {mahasiswa.map((mhs) => {
                    const idStr = String(mhs.id);
                    const terpakai = getSksMahasiswa(
                      idStr,
                      selectedKelas ? selectedKelas.id : null
                    );
                    const max = mhs.maxSks || 24;
                    return (
                      <label
                        key={mhs.id}
                        className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm hover:bg-slate-50"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={formData.mahasiswaIds.includes(idStr)}
                            onChange={() => handleToggleMahasiswa(idStr)}
                            className="size-4 accent-blue-600"
                          />
                          <span>
                            {mhs.nama}{" "}
                            <span className="text-xs text-slate-400">
                              ({mhs.nim})
                            </span>
                          </span>
                        </div>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                          {terpakai}/{max} SKS
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-300"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default KelasPage;