
import { Link } from "react-router-dom";

function MahasiswaTable({
  mahasiswa,
  openEditModal,
  onDelete
}) {
  // Menangani penghapusan mahasiswa
  function handleDelete(nim) {
    onDelete(nim);
  }

  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-md">
      <div className="border-b border-slate-200 p-5">
        <h3 className="text-lg font-bold text-slate-800">
          Daftar Mahasiswa
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Total {mahasiswa.length} mahasiswa terdaftar.
        </p>
      </div>

      <div className="overflow-x-auto p-5">
        <table className="w-full min-w-[750px] text-left text-sm">
          <thead className="bg-blue-950 text-white">
            <tr>
              <th className="px-4 py-4">No.</th>
              <th className="px-4 py-4">NIM</th>
              <th className="px-4 py-4">Nama</th>
              <th className="px-4 py-4">Status</th>
              <th className="px-4 py-4 text-center">Aksi</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {mahasiswa.map((m, index) => (
              <tr
                key={m.nim}
                className="transition hover:bg-slate-50"
              >
                <td className="px-4 py-4">
                  {index + 1}
                </td>

                <td className="px-4 py-4">
                  {m.nim}
                </td>

                <td className="px-4 py-4 font-medium text-slate-800">
                  {m.nama}
                </td>

                <td className="px-4 py-4">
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

                <td className="px-4 py-4">
                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(m)}
                      className="rounded-lg bg-slate-200 px-4 py-2.5 font-semibold text-slate-700 hover:bg-slate-300"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(m.nim)}
                      className="rounded-lg bg-red-600 px-4 py-2.5 font-semibold text-white hover:bg-red-700"
                    >
                      Hapus
                    </button>

                    <Link
                      to={`/admin/mahasiswa/${m.nim}`}
                      className="rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white hover:bg-blue-700"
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
    </div>
  );
}

export default MahasiswaTable;
