<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { Ruangan, RuanganPayload } from './types/ruangan'
import RuanganForm from './components/RuanganForm.vue'
import RuanganTable from './components/RuanganTable.vue'
import LoginForm from './components/LoginForm.vue'
import RegisterForm from './components/RegisterForm.vue'
import type { User } from './types/auth'
import './styles/layout.css'

const daftarRuangan = ref<Ruangan[]>([])
const ruanganDiedit = ref<Ruangan | null>(null)
const loading = ref(false)
const pesanError = ref('')

const currentUser = ref<User | null>(null)
const cekAuthSelesai = ref(false)
const halamanAuth = ref<'login' | 'register'>('login')

async function cekSesi() {
  try {
    const res = await fetch('/api/auth/me')
    if (res.ok) {
      const data = await res.json()
      currentUser.value = data.user
    }
  } finally {
    cekAuthSelesai.value = true
  }
}

async function handleLoginSukses(user: User) {
  currentUser.value = user
  await ambilDataRuangan()
}

async function handleLogout() {
  await fetch('/api/auth/logout', { method: 'POST' })
  currentUser.value = null
  ruanganDiedit.value = null
  pesanError.value = ''
}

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

onMounted(() => {
  cekSesi()
  ambilDataRuangan()
})
</script>

<template>
  <main v-if="cekAuthSelesai" class="container">
    <!-- Halaman Autentikasi (jika belum login) -->
    <template v-if="!currentUser">
      <LoginForm
        v-if="halamanAuth === 'login'"
        @sukses="handleLoginSukses"
        @pindah-register="halamanAuth = 'register'"
      />
      <RegisterForm
        v-else
        @sukses-daftar="halamanAuth = 'login'"
        @pindah-login="halamanAuth = 'login'"
      />
    </template>

  <!-- Halaman Utama (jika sudah login) -->
    <template v-else>
      <header class="app-header">
        <div>
          Halo, <strong>{{ currentUser.nama }}</strong>
          <span> ({{ currentUser.role }})</span>
        </div>
        <button @click="handleLogout">Logout</button>
      </header>

      <h1>Sistem Peminjaman Ruangan</h1>
      <p class="subtitle">Progress 3 — Autentikasi, Hak Akses &amp; Manajemen Ruangan</p>

      <div v-if="pesanError" class="alert-error">{{ pesanError }}</div>

      <!-- Form CRUD hanya tampil untuk Admin -->
      <RuanganForm
        v-if="currentUser.role === 'admin'"
        :data-edit="ruanganDiedit"
        @simpan="simpanRuangan"
        @batal="ruanganDiedit = null"
      />

      <!-- Tabel Ruangan tampil untuk Admin & Peminjam -->
      <RuanganTable
        :daftar="daftarRuangan"
        :loading="loading"
        :is-admin="currentUser.role === 'admin'"
        @muat-ulang="ambilDataRuangan"
        @edit="(item) => (ruanganDiedit = item)"
        @hapus="hapusRuangan"
      />
    </template>
  </main>
</template>
