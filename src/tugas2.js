
/* =========================================
   TUGAS 2 - PEMROGRAMAN SISI KLIEN
   Objek Mahasiswa dan Array of Objects
========================================= */

// DATA AWAL MAHASISWA
const dataAwal = [
  {
    nim: "20241001",
    nama: "Andi Pratama",
    tugas: 85,
    uts: 80,
    uas: 90,
    status: true
  },
  {
    nim: "20241002",
    nama: "Siti Rahma",
    tugas: 90,
    uts: 88,
    uas: 92,
    status: true
  },
  {
    nim: "20241003",
    nama: "Budi Santoso",
    tugas: 70,
    uts: 65,
    uas: 75,
    status: false
  },
  {
    nim: "20241004",
    nama: "Dewi Anggraini",
    tugas: 78,
    uts: 82,
    uas: 80,
    status: true
  },
  {
    nim: "20241005",
    nama: "Rina Amelia",
    tugas: 60,
    uts: 68,
    uas: 65,
    status: false
  }
];

// OBJEK MAHASISWA
const Mahasiswa = {
  data: [...dataAwal],

  // Menampilkan seluruh data mahasiswa
  show() {
    return this.data.map(m => ({
      ...m,
      total: this.totalNilai(m.nim),
      kategori: this.kategoriNilai(m.nim),
      ips: this.IPS(m.nim)
    }));
  },

  // Menambahkan mahasiswa baru
  add(mahasiswa) {
    if (!mahasiswa.nim || !mahasiswa.nama) {
      return "NIM dan nama wajib diisi.";
    }

    if (this.data.some(m => m.nim === mahasiswa.nim)) {
      return "NIM sudah terdaftar.";
    }

    this.data.push({
      nim: String(mahasiswa.nim),
      nama: mahasiswa.nama,
      tugas: Number(mahasiswa.tugas) || 0,
      uts: Number(mahasiswa.uts) || 0,
      uas: Number(mahasiswa.uas) || 0,
      status: mahasiswa.status ?? true
    });

    return "Mahasiswa berhasil ditambahkan.";
  },

  // Memperbarui data berdasarkan NIM
  update(nim, perubahan) {
    const mahasiswa = this.data.find(m => m.nim === String(nim));

    if (!mahasiswa) {
      return "Mahasiswa tidak ditemukan.";
    }

    Object.assign(mahasiswa, perubahan);
    return "Data mahasiswa berhasil diperbarui.";
  },

  // Menghapus mahasiswa berdasarkan NIM

deleteById(nim) {
  const index = this.data.findIndex(m => m.nim === String(nim));

  if (index === -1) {
    return "Mahasiswa tidak ditemukan.";
  }

  this.data.splice(index, 1);
  return "Mahasiswa berhasil dihapus.";
},


  // Menjumlahkan nilai tugas, UTS, dan UAS
  totalNilai(nim) {
    const m = this.data.find(m => m.nim === String(nim));
    return m ? m.tugas + m.uts + m.uas : null;
  },

  // Menghitung nilai akhir dengan bobot tugas 30%, UTS 30%, UAS 40%
  nilaiAkhir(nim) {
    const m = this.data.find(m => m.nim === String(nim));

    if (!m) return null;

    return Number((
      m.tugas * 0.3 +
      m.uts * 0.3 +
      m.uas * 0.4
    ).toFixed(2));
  },

  // Mengelompokkan nilai akhir
  kategoriNilai(nim) {
    const nilai = this.nilaiAkhir(nim);

    if (nilai === null) return "Tidak ditemukan";
    if (nilai >= 85) return "A";
    if (nilai >= 75) return "B";
    if (nilai >= 65) return "C";
    if (nilai >= 50) return "D";

    return "E";
  },

  // Mengubah nilai akhir menjadi indeks prestasi 0-4
  IPS(nim) {
    const nilai = this.nilaiAkhir(nim);

    if (nilai === null) return null;
    if (nilai >= 85) return 4.0;
    if (nilai >= 80) return 3.7;
    if (nilai >= 75) return 3.3;
    if (nilai >= 70) return 3.0;
    if (nilai >= 65) return 2.7;
    if (nilai >= 60) return 2.3;
    if (nilai >= 50) return 2.0;

    return 0;
  },

  // Menghapus seluruh data mahasiswa
  
clear() {
  this.data.length = 0;
  return "Seluruh data mahasiswa berhasil dihapus.";
}

};

// ARRAY OF OBJECT
const ListMahasiswa = {
  data: Mahasiswa.data,

  // Menghitung jumlah mahasiswa
  jumlahMahasiswa() {
    return this.data.length;
  },

  // Mengurutkan berdasarkan NIM
  sortByNIM() {
    this.data.sort((a, b) => a.nim.localeCompare(b.nim));
    return this.data;
  },

  // Mahasiswa aktif ditampilkan terlebih dahulu
  sortByStatus() {
    this.data.sort((a, b) => Number(b.status) - Number(a.status));
    return this.data;
  },

  // Menghitung jumlah mahasiswa aktif dan tidak aktif
  jumlahAktifTidak() {
    const aktif = this.data.filter(m => m.status).length;
    const tidakAktif = this.data.length - aktif;

    return {
      aktif,
      tidakAktif
    };
  },

  // Menghapus semua data dalam array
  clearArray() {
    this.data.length = 0;
    return "Seluruh data array berhasil dihapus.";
  }
};

// EKSPOR UNTUK DIGUNAKAN OLEH HALAMAN HTML
window.Mahasiswa = Mahasiswa;
window.ListMahasiswa = ListMahasiswa;
