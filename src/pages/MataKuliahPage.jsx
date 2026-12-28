import { useState } from "react";
import {
  useMataKuliah,
  useCreateMataKuliah,
  useUpdateMataKuliah,
  useDeleteMataKuliah,
} from "../utils/hooks/useMataKuliah";
import Pagination from "../components/molecules/Pagination";
import { confirmSwal } from "../helpers/swalHelper";
import { successToast, errorToast } from "../helpers/toastHelper";

function MataKuliahPage() {
  const { data: matkul = [], isLoading, isError } = useMataKuliah();
  const createMutation = useCreateMataKuliah();
  const updateMutation = useUpdateMataKuliah();
  const deleteMutation = useDeleteMataKuliah();

  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedMatkul, setSelectedMatkul] = useState(null);

  // State Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(2);

  const [formData, setFormData] = useState({
    kode: "",
    nama: "",
    sks: 3,
    semester: 1,
  });

  // Cek hak akses (permissions) user yang sedang login
  const permissions = JSON.parse(
    localStorage.getItem("userPermissions") || '["read"]'
  );
  const canCreate = permissions.includes("create");
  const canUpdate = permissions.includes("update");
  const canDelete = permissions.includes("delete");

  // Logika Pagination
  const totalItems = matkul.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * itemsPerPage;
  const paginatedData = matkul.slice(startIndex, startIndex + itemsPerPage);

  function handleItemsPerPageChange(newLimit) {
    setItemsPerPage(newLimit);
    setCurrentPage(1);
  }

  function openAddModal() {
    setSelectedMatkul(null);
    setFormData({ kode: "", nama: "", sks: 3, semester: 1 });
    setModalOpen(true);
  }

  function openEditModal(item) {
    setSelectedMatkul(item);
    setFormData({
      kode: item.kode,
      nama: item.nama,
      sks: item.sks,
      semester: item.semester,
    });
    setModalOpen(true);
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "sks" || name === "semester" ? Number(value) : value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (selectedMatkul) {
        const result = await confirmSwal({
          title: "Simpan Perubahan?",
          text: "Apakah Anda yakin ingin memperbarui mata kuliah?",
          confirmButtonText: "Ya, Simpan",
          cancelButtonText: "Batal",
          icon: "question",
        });
        if (!result.isConfirmed) return;

        await updateMutation.mutateAsync({
          id: selectedMatkul.id,
          data: formData,
        });
        successToast("Mata kuliah berhasil diperbarui!");
      } else {
        await createMutation.mutateAsync(formData);
        successToast("Mata kuliah berhasil ditambahkan!");
      }

      setModalOpen(false);
    } catch (error) {
      errorToast("Gagal menyimpan mata kuliah!");
    }
  }

  async function handleDelete(id) {
    const result = await confirmSwal({
      title: "Hapus Mata Kuliah?",
      text: "Data mata kuliah yang dihapus tidak dapat dikembalikan.",
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
      icon: "warning",
    });

    if (result.isConfirmed) {
      try {
        await deleteMutation.mutateAsync(id);
        successToast("Mata kuliah berhasil dihapus!");
      } catch (error) {
        errorToast("Gagal menghapus mata kuliah!");
      }
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Data Mata Kuliah
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Kelola data mata kuliah menggunakan React Query &amp; Pagination.
          </p>
        </div>

        {canCreate && (
          <button
            type="button"
            onClick={openAddModal}
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            + Tambah Mata Kuliah
          </button>
        )}
      </div>

      {/* Tabel Mata Kuliah */}
      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-100 text-xs uppercase text-slate-700">
            <tr>
              <th className="px-6 py-4">No</th>
              <th className="px-6 py-4">Kode MK</th>
              <th className="px-6 py-4">Nama Mata Kuliah</th>
              <th className="px-6 py-4">SKS</th>
              <th className="px-6 py-4">Semester</th>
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
                  Belum ada data mata kuliah.
                </td>
              </tr>
            ) : (
              paginatedData.map((item, index) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">{startIndex + index + 1}</td>
                  <td className="px-6 py-4 font-medium text-slate-900">
                    {item.kode}
                  </td>
                  <td className="px-6 py-4">{item.nama}</td>
                  <td className="px-6 py-4">{item.sks} SKS</td>
                  <td className="px-6 py-4">Semester {item.semester}</td>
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
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Komponen Pagination */}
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

      {/* Modal Tambah / Edit Mata Kuliah */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-xl font-bold text-slate-800">
              {selectedMatkul ? "Edit Mata Kuliah" : "Tambah Mata Kuliah"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Kode Mata Kuliah
                </label>
                <input
                  type="text"
                  name="kode"
                  value={formData.kode}
                  onChange={handleChange}
                  required
                  placeholder="Contoh: A11.64706"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Nama Mata Kuliah
                </label>
                <input
                  type="text"
                  name="nama"
                  value={formData.nama}
                  onChange={handleChange}
                  required
                  placeholder="Contoh: Pemrograman Sisi Klien"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    SKS
                  </label>
                  <input
                    type="number"
                    name="sks"
                    min="1"
                    max="6"
                    value={formData.sks}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Semester
                  </label>
                  <input
                    type="number"
                    name="semester"
                    min="1"
                    max="8"
                    value={formData.semester}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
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

export default MataKuliahPage;