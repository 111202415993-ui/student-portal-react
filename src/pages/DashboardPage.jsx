import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";

import { useMahasiswa } from "../utils/hooks/useMahasiswa";
import { useDosen } from "../utils/hooks/useDosen";
import { useMataKuliah } from "../utils/hooks/useMataKuliah";
import { useKelas } from "../utils/hooks/useKelas";

function DashboardPage() {
  const { data: mahasiswa = [] } = useMahasiswa();
  const { data: dosen = [] } = useDosen();
  const { data: matakuliah = [] } = useMataKuliah();
  const { data: kelas = [] } = useKelas();

  const userName = localStorage.getItem("userName") || "Administrator";
  const userRole = localStorage.getItem("userRole") || "user";

  // 1. Data untuk Bar Chart: Ringkasan Total Data
  const summaryData = [
    { name: "Mahasiswa", jumlah: mahasiswa.length },
    { name: "Dosen", jumlah: dosen.length },
    { name: "Mata Kuliah", jumlah: matakuliah.length },
    { name: "Kelas", jumlah: kelas.length },
  ];

  // 2. Data untuk Pie Chart: Status Mahasiswa (Aktif vs Tidak Aktif)
  const mhsAktif = mahasiswa.filter((m) => m.status === true).length;
  const mhsTidakAktif = mahasiswa.filter((m) => m.status === false).length;
  const statusMahasiswaData = [
    { name: "Aktif", value: mhsAktif },
    { name: "Tidak Aktif", value: mhsTidakAktif },
  ];
  const PIE_COLORS = ["#10b981", "#ef4444"];

  // 3. Data untuk Area Chart: Kuota Mahasiswa per Kelas
  const kuotaKelasData = kelas.map((k) => ({
    name: k.kode || k.nama,
    kuota: Number(k.kuota) || 0,
  }));

  return (
    <div className="space-y-6">
      {/* Header Selamat Datang */}
      <div className="rounded-xl bg-white p-6 shadow">
        <h2 className="text-2xl font-bold text-slate-800">
          Selamat Datang, {userName}!
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Anda masuk sebagai{" "}
          <span className="font-semibold uppercase text-blue-600">
            {userRole}
          </span>
          . Berikut ringkasan statistik data akademik secara real-time.
        </p>
      </div>

      {/* Kartu Ringkasan (Summary Cards) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-blue-600 p-5 text-white shadow">
          <p className="text-sm text-blue-100">Total Mahasiswa</p>
          <p className="mt-1 text-3xl font-bold">{mahasiswa.length}</p>
        </div>

        <div className="rounded-xl bg-emerald-600 p-5 text-white shadow">
          <p className="text-sm text-emerald-100">Total Dosen</p>
          <p className="mt-1 text-3xl font-bold">{dosen.length}</p>
        </div>

        <div className="rounded-xl bg-amber-500 p-5 text-white shadow">
          <p className="text-sm text-amber-100">Total Mata Kuliah</p>
          <p className="mt-1 text-3xl font-bold">{matakuliah.length}</p>
        </div>

        <div className="rounded-xl bg-purple-600 p-5 text-white shadow">
          <p className="text-sm text-purple-100">Total Kelas</p>
          <p className="mt-1 text-3xl font-bold">{kelas.length}</p>
        </div>
      </div>

      {/* Grid Chart 1 & Chart 2 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* CHART 1: Bar Chart */}
        <div className="rounded-xl bg-white p-6 shadow">
          <h3 className="mb-4 text-lg font-bold text-slate-800">
            1. Grafik Jumlah Data Akademik (Bar Chart)
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summaryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar
                  dataKey="jumlah"
                  name="Jumlah Data"
                  fill="#2563eb"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 2: Pie Chart */}
        <div className="rounded-xl bg-white p-6 shadow">
          <h3 className="mb-4 text-lg font-bold text-slate-800">
            2. Status Keaktifan Mahasiswa (Pie Chart)
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusMahasiswaData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={95}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {statusMahasiswaData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* CHART 3: Area Chart */}
      <div className="rounded-xl bg-white p-6 shadow">
        <h3 className="mb-4 text-lg font-bold text-slate-800">
          3. Kapasitas Kuota per Kelas (Area Chart)
        </h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={kuotaKelasData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey="kuota"
                name="Kuota Mahasiswa"
                stroke="#7c3aed"
                fill="#c4b5fd"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;