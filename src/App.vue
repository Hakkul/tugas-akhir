<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { Ruangan, RuanganPayload } from './types/ruangan'
import RuanganForm from './components/RuanganForm.vue'
import RuanganTable from './components/RuanganTable.vue'

const daftarRuangan = ref<Ruangan[]>([])
const ruanganDiedit = ref<Ruangan | null>(null)
const loading = ref(false)
const pesanError = ref('')

async function ambilDataRuangan() {
  loading.value = true
  pesanError.value = ''
  try {
    const res = await fetch('/api/ruangan')
    if (!res.ok) throw new Error('Gagal mengambil data ruangan')
    daftarRuangan.value = await res.json()
  } catch (err: any) {
    pesanError.value = err.message
  } finally {
    loading.value = false
  }
}

async function simpanRuangan(payload: RuanganPayload, idEdit: number | null) {
  pesanError.value = ''
  try {
    const url = idEdit ? `/api/ruangan/${idEdit}` : '/api/ruangan'
    const method = idEdit ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Gagal menyimpan data')

    ruanganDiedit.value = null
    await ambilDataRuangan()
  } catch (err: any) {
    pesanError.value = err.message
  }
}

async function hapusRuangan(id: number, nama: string) {
  if (!confirm(`Yakin ingin menghapus "${nama}"?`)) return
  pesanError.value = ''
  try {
    const res = await fetch(`/api/ruangan/${id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error('Gagal menghapus ruangan')
    await ambilDataRuangan()
  } catch (err: any) {
    pesanError.value = err.message
  }
}

onMounted(ambilDataRuangan)
</script>

<template>
  <main class="container">
    <h1>Sistem Peminjaman Ruangan</h1>
    <p class="subtitle">Progress 2 — Manajemen Data Master Ruangan (CRUD + D1)</p>

    <div v-if="pesanError" class="alert-error">{{ pesanError }}</div>

    <RuanganForm
      :data-edit="ruanganDiedit"
      @simpan="simpanRuangan"
      @batal="ruanganDiedit = null"
    />

    <RuanganTable
      :daftar="daftarRuangan"
      :loading="loading"
      @muat-ulang="ambilDataRuangan"
      @edit="(item) => (ruanganDiedit = item)"
      @hapus="hapusRuangan"
    />
  </main>
</template>
