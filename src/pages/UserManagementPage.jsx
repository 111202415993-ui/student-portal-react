import { useState, useEffect } from "react";
import api from "../utils/axios";
import Pagination from "../components/molecules/Pagination";
import { confirmSwal } from "../helpers/swalHelper";
import { successToast, errorToast } from "../helpers/toastHelper";

const ALL_PERMISSIONS = ["read", "create", "update", "delete"];
const ROLES = ["admin", "editor", "user"];

function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // State Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(2);

  const [role, setRole] = useState("user");
  const [permissions, setPermissions] = useState([]);

  const currentUserEmail = localStorage.getItem("userEmail");

  async function fetchUsers() {
    try {
      setLoading(true);
      const response = await api.get("/users");
      setUsers(response.data);
    } catch (error) {
      errorToast("Gagal mengambil data user!");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  // Logika Pagination
  const totalItems = users.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * itemsPerPage;
  const paginatedUsers = users.slice(startIndex, startIndex + itemsPerPage);

  function handleItemsPerPageChange(newLimit) {
    setItemsPerPage(newLimit);
    setCurrentPage(1);
  }

  function openEditModal(user) {
    setSelectedUser(user);
    setRole(user.role || "user");
    setPermissions(user.permissions || ["read"]);
    setModalOpen(true);
  }

  function handlePermissionToggle(perm) {
    setPermissions((prev) =>
      prev.includes(perm)
        ? prev.filter((item) => item !== perm)
        : [...prev, perm]
    );
  }

  async function handleSave(e) {
    e.preventDefault();
    try {
      const result = await confirmSwal({
        title: "Simpan Perubahan?",
        text: `Ubah role dan permission untuk ${selectedUser.name}?`,
        confirmButtonText: "Ya, Simpan",
        cancelButtonText: "Batal",
        icon: "question",
      });

      if (!result.isConfirmed) return;

      await api.patch(`/users/${selectedUser.id}`, {
        role,
        permissions,
      });

      if (selectedUser.email === currentUserEmail) {
        localStorage.setItem("userRole", role);
        localStorage.setItem("userPermissions", JSON.stringify(permissions));
      }

      successToast("Role & Permission berhasil diperbarui!");
      setModalOpen(false);
      fetchUsers();
    } catch (error) {
      errorToast("Gagal memperbarui role & permission!");
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800">
          Manajemen User (Role &amp; Permission)
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Atur peran dan hak akses setiap pengguna aplikasi.
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-100 text-xs uppercase text-slate-700">
            <tr>
              <th className="px-6 py-4">No</th>
              <th className="px-6 py-4">Nama</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4">Permissions</th>
              <th className="px-6 py-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center">
                  Memuat data...
                </td>
              </tr>
            ) : (
              paginatedUsers.map((user, index) => (
                <tr key={user.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">{startIndex + index + 1}</td>
                  <td className="px-6 py-4 font-medium text-slate-900">
                    {user.name}
                  </td>
                  <td className="px-6 py-4">{user.email}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${
                        user.role === "admin"
                          ? "bg-purple-100 text-purple-700"
                          : user.role === "editor"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {user.role || "user"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {(user.permissions || ["read"]).map((perm) => (
                        <span
                          key={perm}
                          className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700"
                        >
                          {perm}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => openEditModal(user)}
                      className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-600"
                    >
                      Atur Akses
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Komponen Pagination */}
      {!loading && totalItems > 0 && (
        <Pagination
          currentPage={safeCurrentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onItemsPerPageChange={handleItemsPerPageChange}
        />
      )}

      {/* Modal Edit Role & Permission */}
      {isModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="mb-1 text-xl font-bold text-slate-800">
              Atur Role &amp; Permission
            </h3>
            <p className="mb-4 text-sm text-slate-500">
              User: <span className="font-semibold">{selectedUser.name}</span>{" "}
              ({selectedUser.email})
            </p>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm capitalize focus:border-blue-500 focus:outline-none"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Permissions
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {ALL_PERMISSIONS.map((perm) => (
                    <label
                      key={perm}
                      className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 p-2.5 text-sm hover:bg-slate-50"
                    >
                      <input
                        type="checkbox"
                        checked={permissions.includes(perm)}
                        onChange={() => handlePermissionToggle(perm)}
                        className="size-4 accent-blue-600"
                      />
                      <span className="capitalize">{perm}</span>
                    </label>
                  ))}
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

export default UserManagementPage;