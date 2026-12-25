<script setup lang="ts">
import type { Ruangan } from '../types/ruangan';
import '../styles/ruanganTable.css'

defineProps<{
    daftar: Ruangan[]
    isAdmin?: boolean
    loading: boolean
}>()

const emit = defineEmits<{
    muatUlang: []
    edit: [item: Ruangan]
    hapus: [id: number, nama: string]
}>()

function statusLabel(item: Ruangan) {
  if (item.status.toLowerCase() === 'perbaikan') return 'Perbaikan'
  if (item.sedangDipinjam) return 'Sedang Dipinjam'
  return 'Kosong'
}

function statusClass(item: Ruangan) {
  if (item.status.toLowerCase() === 'perbaikan') return 'badge-perbaikan'
  if (item.sedangDipinjam) return 'badge-dipinjam'
  return 'badge-kosong'
}

</script>

<template>
    <section class="card">
        <div class="table-header">
            <h2>Daftar Ruangan ({{ daftar.length }})</h2>
            <button @click="emit('muatUlang')" :disabled="loading" class="btn-secondary">
                {{ loading ? 'Memuat...': 'Muat ulang' }}
            </button>
        </div>

        <p v-if="loading && daftar.length === 0">Mengambil data dari database</p>
        <p v-else-if="daftar.length === 0">
         {{ isAdmin ? 'Belum ada data ruang. Silakan tambah di atas.' : 'Belum ada data ruang tersedia.' }}
        </p>

    <div v-else class="table-responsive">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nama Ruangan</th>
            <th>Kapasitas</th>
            <th>Fasilitas</th>
            <th>Status</th>
            <th>Jadwal Hari Ini</th>
            <th v-if="isAdmin">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in daftar" :key="item.id">
            <td data-label="ID">{{ item.id }}</td>
            <td data-label="Nama Ruangan"><strong>{{ item.namaRuang }}</strong></td>
            <td data-label="Kapasitas">{{ item.kapasitas }} orang</td>
            <td data-label="Fasilitas">{{ item.fasilitas }}</td>
            <td data-label="Status">
              <span :class="['badge', statusClass(item)]">
                {{ statusLabel(item) }}
              </span>
              <div
                v-if="item.peminjamAktif && item.status.toLowerCase() !== 'perbaikan'"
                class="info-aktif"
              >
                Oleh: {{ item.peminjamAktif.namaPeminjam }}
                ({{ item.peminjamAktif.jamMulai }} - {{ item.peminjamAktif.jamSelesai }})
              </div>
            </td>
            <td v-if="isAdmin" data-label="Aksi" class="aksi-cell">
              <button @click="emit('edit', item)" class="btn-edit">Edit</button>
              <button @click="emit('hapus', item.id, item.namaRuang)" class="btn-delete">Hapus</button>
            </td>
            <td data-label="Jadwal Hari Ini">
              <span v-if="!item.jadwalHariIni || item.jadwalHariIni.length === 0" class="jadwal-kosong">
                Tidak ada jadwal hari ini
              </span>
              <ul v-else class="jadwal-list">
                <li v-for="(j, idx) in item.jadwalHariIni" :key="idx">
                  {{ j.jamMulai }} - {{ j.jamSelesai }} ({{ j.namaPeminjam }})
                </li>
              </ul>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    </section>
</template>
