import { useState } from "react";
import {
  useDosen,
  useCreateDosen,
  useUpdateDosen,
  useDeleteDosen,
} from "../utils/hooks/useDosen";
import { useKelas } from "../utils/hooks/useKelas";
import { useMataKuliah } from "../utils/hooks/useMataKuliah";
import Pagination from "../components/molecules/Pagination";
import { confirmSwal } from "../helpers/swalHelper";
import { successToast, errorToast } from "../helpers/toastHelper";

function DosenPage() {
  const { data: dosen = [], isLoading, isError } = useDosen();
  const { data: kelas = [] } = useKelas();
  const { data: matakuliah = [] } = useMataKuliah();

  const createMutation = useCreateDosen();
  const updateMutation = useUpdateDosen();
  const deleteMutation = useDeleteDosen();

  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedDosen, setSelectedDosen] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const [formData, setFormData] = useState({
    nidn: "",
    nama: "",
    prodi: "",
    status: true,
    maxSks: 12,
  });

  const permissions = JSON.parse(
    localStorage.getItem("userPermissions") || '["read"]'
  );
  const canCreate = permissions.includes("create");
  const canUpdate = permissions.includes("update");
  const canDelete = permissions.includes("delete");

  // Hitung total SKS yang diampu dosen dari semua kelas
  function getSksDiampu(dosenId) {
    return kelas.reduce((total, k) => {
      if (String(k.dosenId) === String(dosenId)) {
        const mk = matakuliah.find((m) => String(m.id) === String(k.mataKuliahId));
        return total + (mk ? Number(mk.sks) : 0);
      }
      return total;
    }, 0);
  }

  const totalItems = dosen.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * itemsPerPage;
  const paginatedData = dosen.slice(startIndex, startIndex + itemsPerPage);

  function handleItemsPerPageChange(newLimit) {
    setItemsPerPage(newLimit);
    setCurrentPage(1);
  }

  function openAddModal() {
    setSelectedDosen(null);
    setFormData({ nidn: "", nama: "", prodi: "", status: true, maxSks: 12 });
    setModalOpen(true);
  }

  function openEditModal(item) {
    setSelectedDosen(item);
    setFormData({
      nidn: item.nidn,
      nama: item.nama,
      prodi: item.prodi,
      status: item.status,
      maxSks: item.maxSks || 12,
    });
    setModalOpen(true);
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : name === "maxSks"
          ? Number(value)
          : value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (selectedDosen) {
        const result = await confirmSwal({
          title: "Simpan Perubahan?",
          text: "Apakah Anda yakin ingin memperbarui data dosen?",
          confirmButtonText: "Ya, Simpan",
          cancelButtonText: "Batal",
          icon: "question",
        });
        if (!result.isConfirmed) return;

        await updateMutation.mutateAsync({
          id: selectedDosen.id,
          data: formData,
        });
        successToast("Data dosen berhasil diperbarui!");
      } else {
        await createMutation.mutateAsync(formData);
        successToast("Data dosen berhasil ditambahkan!");
      }

      setModalOpen(false);
    } catch (error) {
      errorToast("Gagal menyimpan data dosen!");
    }
  }

  async function handleDelete(id) {
    const result = await confirmSwal({
      title: "Hapus Dosen?",
      text: "Data dosen yang dihapus tidak dapat dikembalikan.",
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
      icon: "warning",
    });

    if (result.isConfirmed) {
      try {
        await deleteMutation.mutateAsync(id);
        successToast("Data dosen berhasil dihapus!");
      } catch (error) {
        errorToast("Gagal menghapus data dosen!");
      }
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Data Dosen</h2>
          <p className="mt-1 text-sm text-slate-500">
            Menampilkan batas Maximal SKS dan total SKS yang diampu dosen.
          </p>
        </div>

        {canCreate && (
          <button
            type="button"
            onClick={openAddModal}
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            + Tambah Dosen
          </button>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-100 text-xs uppercase text-slate-700">
            <tr>
              <th className="px-6 py-4">No</th>
              <th className="px-6 py-4">NIDN</th>
              <th className="px-6 py-4">Nama Dosen</th>
              <th className="px-6 py-4">Program Studi</th>
              <th className="px-6 py-4">SKS Diampu / Max</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {isLoading ? (
              <tr>
                <td colSpan="7" className="px-6 py-8 text-center">
                  Memuat data...
                </td>
              </tr>
            ) : isError ? (
              <tr>
                <td colSpan="7" className="px-6 py-8 text-center text-red-500">
                  Gagal memuat data. Pastikan json-server aktif!
                </td>
              </tr>
            ) : paginatedData.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-6 py-8 text-center">
                  Belum ada data dosen.
                </td>
              </tr>
            ) : (
              paginatedData.map((item, index) => {
                const sksDiampu = getSksDiampu(item.id);
                const maxSks = item.maxSks || 12;
                return (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">{startIndex + index + 1}</td>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {item.nidn}
                    </td>
                    <td className="px-6 py-4">{item.nama}</td>
                    <td className="px-6 py-4">{item.prodi}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          sksDiampu >= maxSks
                            ? "bg-red-100 text-red-700"
                            : "bg-purple-100 text-purple-700"
                        }`}
                      >
                        {sksDiampu} / {maxSks} SKS
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          item.status
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {item.status ? "Aktif" : "Tidak Aktif"}
                      </span>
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

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-xl font-bold text-slate-800">
              {selectedDosen ? "Edit Dosen" : "Tambah Dosen"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  NIDN
                </label>
                <input
                  type="text"
                  name="nidn"
                  value={formData.nidn}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  name="nama"
                  value={formData.nama}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Program Studi
                </label>
                <input
                  type="text"
                  name="prodi"
                  value={formData.prodi}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Maximal SKS
                </label>
                <input
                  type="number"
                  name="maxSks"
                  min="1"
                  max="24"
                  value={formData.maxSks}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="status"
                  name="status"
                  checked={formData.status}
                  onChange={handleChange}
                  className="size-4 accent-blue-600"
                />
                <label htmlFor="status" className="text-sm text-slate-700">
                  Dosen Aktif
                </label>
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

export default DosenPage;