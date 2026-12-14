<script setup lang="ts">
import type { Ruangan } from '../types/ruangan';

defineProps<{
    daftar: Ruangan[]
    loading: boolean
}>()

const emit = defineEmits<{
    muatUlang: []
    edit: [item: Ruangan]
    hapus: [id: number, nama: string]
}>()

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
        <p v-else-if="daftar.length === 0">Belum ada data ruang. Silahkan tambah di atas</p>

    <div v-else class="table-responsive">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nama Ruangan</th>
            <th>Kapasitas</th>
            <th>Fasilitas</th>
            <th>Status</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in daftar" :key="item.id">
            <td data-label="ID">{{ item.id }}</td>
            <td data-label="Nama Ruangan"><strong>{{ item.namaRuang }}</strong></td>
            <td data-label="Kapasitas">{{ item.kapasitas }} orang</td>
            <td data-label="Fasilitas">{{ item.fasilitas }}</td>
            <td data-label="Status">
              <span :class="['badge', item.status]">{{ item.status }}</span>
            </td>
            <td data-label="Aksi" class="aksi-cell">
              <button @click="emit('edit', item)" class="btn-edit">Edit</button>
              <button @click="emit('hapus', item.id, item.namaRuang)" class="btn-delete">Hapus</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    </section>
</template>