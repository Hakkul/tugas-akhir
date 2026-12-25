export interface Ruangan {
  id: number
  namaRuang: string
  kapasitas: number
  fasilitas: string
  status: string
}

export interface RuanganPayload {
  namaRuang: string
  kapasitas: number
  fasilitas: string
  status: string
}

export interface JadwalRuangan {
  namaPeminjam: string
  jamMulai: string
  jamSelesai: string
}

export interface Ruangan {
  id: number
  namaRuang: string
  kapasitas: number
  fasilitas: string
  status: string
  sedangDipinjam?: boolean
  peminjamAktif?: JadwalRuangan | null
  jadwalHariIni?: JadwalRuangan[]
}