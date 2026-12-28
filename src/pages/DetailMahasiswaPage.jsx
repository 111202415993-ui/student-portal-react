
import { Link, useParams } from "react-router-dom";
import Card from "../components/molecules/Card";
import Button from "../components/atoms/Button";


function DetailMahasiswaPage() {
  const { nim } = useParams();

  const dataMahasiswa = JSON.parse(
  localStorage.getItem("dataMahasiswa") || "[]"
);

const mahasiswa = dataMahasiswa.find(
  (item) => item.nim === nim
);

  if (!mahasiswa) {
    return (
      <Card>
        <h2 className="text-xl font-bold text-red-600">
          Mahasiswa Tidak Ditemukan
        </h2>
        <Link to="/admin/mahasiswa">
          <Button className="mt-4">
            Kembali
          </Button>
        </Link>
      </Card>
    );
  }

  return (
    <div>
      <h2 className="mb-6 text-2xl font-bold text-slate-800">
        Detail Mahasiswa
      </h2>

      <Card>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-slate-500">NIM</p>
            <p className="font-semibold text-slate-800">
              {mahasiswa.nim}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500">Nama Mahasiswa</p>
            <p className="font-semibold text-slate-800">
              {mahasiswa.nama}
            </p>
          </div>

          <Link to="/admin/mahasiswa">
            <Button className="mt-4">
              Kembali ke Mahasiswa
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default DetailMahasiswaPage;
