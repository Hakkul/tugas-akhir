<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { Ruangan, RuanganPayload } from './types/ruangan'
import RuanganForm from './components/RuanganForm.vue'
import RuanganTable from './components/RuanganTable.vue'
import LoginForm from './components/LoginForm.vue'
import RegisterForm from './components/RegisterForm.vue'
import type { Peminjaman, PeminjamanPayload, StatusPeminjaman } from './types/peminjaman'
import peminjamanForm from './components/peminjamanForm.vue'
import peminjamanTable from './components/peminjamanTable.vue'
import type { User } from './types/auth'
import './styles/layout.css'

const daftarRuangan = ref<Ruangan[]>([])
const ruanganDiedit = ref<Ruangan | null>(null)
const loading = ref(false)
const pesanError = ref('')



const daftarPeminjaman = ref<Peminjaman[]>([])
const loadingPeminjaman = ref(false)
const submitPeminjaman = ref(false)
const tabAktif = ref<'ruangan' | 'peminjaman'>('ruangan')
const pesanSukses = ref('')

const currentUser = ref<User | null>(null)
const cekAuthSelesai = ref(false)
const halamanAuth = ref<'login' | 'register'>('login')


function resetPesan() {
  pesanError.value = ''
  pesanSukses.value = ''
}

function pindahTab(tab: 'ruangan' | 'peminjaman') {
  tabAktif.value = tab
  resetPesan()
  if (tab === 'peminjaman' && currentUser.value) {
    ambilDataPeminjaman()
  }
}

async function cekSesi() {
  try {
    const res = await fetch('/api/auth/me')
    if (res.ok) {
      const data = await res.json()
      currentUser.value = data.user
      await Promise.all([ambilDataRuangan(), ambilDataPeminjaman()])
    }
  } finally {
    cekAuthSelesai.value = true
  }
}

async function handleLoginSukses(user: User) {
  currentUser.value = user
  tabAktif.value = 'ruangan'
  resetPesan()
  await Promise.all([ambilDataRuangan(), ambilDataPeminjaman()])
}

async function handleLogout() {
  await fetch('/api/auth/logout', { method: 'POST' })
  currentUser.value = null
  ruanganDiedit.value = null
  // pesanError.value = ''
  resetPesan()
  daftarPeminjaman.value = []
  tabAktif.value = 'ruangan'
  resetPesan()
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

async function ambilDataPeminjaman() {
  loading.value = true
  pesanError.value = ''
  try {
    const res = await fetch('/api/peminjaman')
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'gagal mengambil data peminjam')
    // daftarPeminjaman.value = await res.json()
    daftarPeminjaman.value = data
  } catch (err:any) {
    pesanError.value = err.message
  } finally {
    loadingPeminjaman.value = false
  }
}

async function ajukanPeminjaman(payload: PeminjamanPayload) {
  loading.value = true
  resetPesan()
  try {
    const res = await fetch('/api/peminjaman', {
      method: 'POST',
      headers: {'Content-type': 'application/json' },
      body: JSON.stringify(payload)
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data || 'Gagal mengajukan ruang')
    pesanSukses.value = 'Pengajuan peminjaman berhasil dikirim'
    await ambilDataPeminjaman()
  } catch (err:any) {
    pesanError.value = err.message
  } finally {
    submitPeminjaman.value = false
  }
}

async function ubahStatusPeminjaman(id: number, status: StatusPeminjaman) {
  resetPesan()
 try {
  const res = await fetch(`/api/peminjaman/${id}/status`, {
    method: 'PATCH',
    headers: {'Content-type': 'application/json'},
    body: JSON.stringify({ status })
  })

  
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'gagal mengubah status') 
    pesanSukses.value = `Status peminjaman berhaasil diubah menjadi "${status}"`
  await ambilDataPeminjaman()
} catch (err: any) {
  pesanError.value = err.message
}
}

  async function hapusPeminjaman(id: number) {
    const konfirmasi =
    currentUser.value?.role === 'admin'
    ? 'yakin ingin menghapus data peminjaman ini?'
    : 'Yakin ingin membatalkan pengajuan peminjaman ini'
  if (!confirm(konfirmasi)) return

  resetPesan()
  try {
    const res = await fetch(`/api/peminjaman/${id}`, {method: 'DELETE'})
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'gagal menghapus peminjaman')

    pesanSukses.value = 
    currentUser.value?.role === 'admin'
    ? 'Data berhasil dihapus'
    : 'Pengajuan peminjaman berhasil dibatalkan'
  await ambilDataPeminjaman()
  } catch (err: any) {
    pesanError.value = err.messagge
  }
  }

async function simpanRuangan(payload: RuanganPayload, idEdit: number | null) {
  // pesanError.value = ''
  resetPesan()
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
  // pesanError.value = ''
  resetPesan()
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

      <!-- Navigasi Tab -->
      <nav class="tabs">
        <button
          type="button"
          class="tab-btn"
          :class="{ active: tabAktif === 'ruangan' }"
          @click="pindahTab('ruangan')"
        >
          Daftar Ruangan
        </button>
        <button
          type="button"
          class="tab-btn"
          :class="{ active: tabAktif === 'peminjaman' }"
          @click="pindahTab('peminjaman')"
        >
          Peminjaman
        </button>
      </nav>

      <div v-if="pesanError" class="alert-error">{{ pesanError }}</div>
      <div v-if="pesanSukses" class="alert-success">{{ pesanSukses }}</div>

       <template v-if="tabAktif === 'ruangan'">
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

      <!-- Tab: Peminjaman -->
      <template v-else>
        <div class="peminjaman-section">
          <peminjamanForm
            :daftar-ruangan="daftarRuangan"
            :loading="submitPeminjaman"
            @simpan="ajukanPeminjaman"
          />

          <peminjamanTable
            :daftar="daftarPeminjaman"
            :loading="loadingPeminjaman"
            :is-admin="currentUser.role === 'admin'"
            @ubah-status="ubahStatusPeminjaman"
            @hapus="hapusPeminjaman"
            @muat-ulang="ambilDataPeminjaman"
          />
        </div>
        </template>
    </template>
  </main>
</template>
