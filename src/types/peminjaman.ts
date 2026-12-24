export type StatusPeminjaman = 'Menunggu' | 'disetujuhi' | 'ditolak'

export interface Peminjaman {
    id: number,
    userId: number,
    ruanganId: number,
    namaPeminjam: string,
    namaRuang: string,
    tanggal: string,
    jamMulai: string,
    jamSelesai: string,
    keperluan: string,
    status: StatusPeminjaman,
    createdAt?: string
}

export interface PeminjamanPayload {
    ruanganId: number,
    tanggal: string,
    jamMulai: string,
    jamSelesai: string
    keperluan: string
}