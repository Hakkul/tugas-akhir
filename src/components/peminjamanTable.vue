<script setup lang="ts">
import type { Peminjaman, StatusPeminjaman } from '../types/peminjaman'
import '../styles/peminjamanTable.css'

defineProps<{
  daftar: Peminjaman[]
  loading?: boolean
  isAdmin: boolean
}>()

const emit = defineEmits<{
  (e: 'ubah-status', id: number, status: StatusPeminjaman): void
  (e: 'hapus', id: number): void
  (e: 'muat-ulang'): void
}>()

function badgeClass(status: string) {
  const s = status.toLowerCase()
  if (s === 'disetujui') return 'badge-disetujui'
  if (s === 'ditolak') return 'badge-ditolak'
  return 'badge-menunggu'
}
</script>

<template>
  <div class="table-card">
    <div class="table-header">
      <h2>Riwayat Peminjaman</h2>
      <button type="button" class="btn-reload" @click="emit('muat-ulang')">
        Muat Ulang
      </button>
    </div>

    <div v-if="loading" class="table-state">
      Memuat data peminjaman...
    </div>

    <div v-else-if="daftar.length === 0" class="table-state">
      Belum ada data peminjaman.
    </div>

    <div v-else class="table-wrapper">
      <table class="data-table">
        <thead>
          <tr>
            <th v-if="isAdmin">Peminjam</th>
            <th>Ruangan</th>
            <th>Tanggal</th>
            <th>Jam</th>
            <th>Keperluan</th>
            <th>Status</th>
            <th class="text-right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in daftar" :key="item.id">
            <td v-if="isAdmin" class="cell-bold">
              {{ item.namaPeminjam }}
            </td>
            <td>{{ item.namaRuang }}</td>
            <td>{{ item.tanggal }}</td>
            <td class="whitespace-nowrap">
              {{ item.jamMulai }} - {{ item.jamSelesai }}
            </td>
            <td>{{ item.keperluan }}</td>
            <td>
              <span class="badge" :class="badgeClass(item.status)">
                {{ item.status }}
              </span>
            </td>
            <td class="actions-cell">
              <template v-if="isAdmin && item.status.toLowerCase() === 'menunggu'">
                <button
                  type="button"
                  class="btn-approve"
                  @click="emit('ubah-status', item.id, 'disetujuhi')"
                >
                  Setujui
                </button>
                <button
                  type="button"
                  class="btn-reject"
                  @click="emit('ubah-status', item.id, 'ditolak')"
                >
                  Tolak
                </button>
              </template>

              <button
                v-if="isAdmin || item.status.toLowerCase() === 'menunggu'"
                type="button"
                class="btn-delete"
                @click="emit('hapus', item.id)"
              >
                {{ isAdmin ? 'Hapus' : 'Batalkan' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>