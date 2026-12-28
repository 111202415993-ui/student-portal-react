import { NavLink } from "react-router-dom";
import { confirmSwal } from "../../helpers/swalHelper";

function Sidebar({ onLogout }) {
  const userRole = localStorage.getItem("userRole") || "user";

  const menus = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: "🏠"
    },
    {
      name: "Mahasiswa",
      path: "/admin/mahasiswa",
      icon: "🎓"
    },
    {
      name: "Dosen",
      path: "/admin/dosen",
      icon: "👨‍🏫"
    },
    {
      name: "Mata Kuliah",
      path: "/admin/matakuliah",
      icon: "📚"
    },
    {
      name: "Kelas",
      path: "/admin/kelas",
      icon: "🏫"
    },
    ...(userRole === "admin"
      ? [
          {
            name: "Manajemen User",
            path: "/admin/users",
            icon: "🔐"
          }
        ]
      : [])
  ];

  async function handleLogout() {
    const result = await confirmSwal({
      title: "Konfirmasi Logout",
      text: "Apakah Anda yakin ingin keluar dari akun?",
      confirmButtonText: "Ya, Keluar",
      cancelButtonText: "Batal",
      icon: "warning"
    });

    if (result.isConfirmed) {
      onLogout();
    }
  }

  return (
    <aside className="flex w-64 shrink-0 flex-col bg-blue-950 p-5 text-white">
      <div className="mb-8 border-b border-blue-800 pb-5">
        <h2 className="text-2xl font-bold">Admin</h2>
        <p className="mt-1 text-sm text-blue-200">
          Student Portal
        </p>
      </div>

      <nav className="flex-1 space-y-2">
        {menus.map((menu) => (
          <NavLink
            key={menu.name}
            to={menu.path}
            className={({ isActive }) =>
              `block w-full rounded-lg px-4 py-3 text-left text-sm font-medium transition ${
                isActive
                  ? "bg-blue-700 text-white"
                  : "text-blue-100 hover:bg-blue-900"
              }`
            }
          >
            {menu.icon} {menu.name}
          </NavLink>
        ))}
      </nav>

      <button
        type="button"
        onClick={handleLogout}
        className="mt-6 rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700"
      >
        ↪ Keluar
      </button>

      <p className="mt-5 text-xs text-blue-300">
        Admin Panel v1.0
      </p>
    </aside>
  );
}

export default Sidebar;