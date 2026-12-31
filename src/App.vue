<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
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
const tampilFormAdmin = ref(false)
const pesanSukses = ref('')

const currentUser = ref<User | null>(null)
const cekAuthSelesai = ref(false)
const halamanAuth = ref<'login' | 'register'>('login')

const tampilNotif = ref(false)
const notifSudahDilihat = ref<string[]>([])

// Admin: hitung jumlah pengajuan yang masih menunggu
const jumlahMenunggu = computed(() =>
  daftarPeminjaman.value.filter((p) => p.status.toLowerCase() === 'menunggu').length
)

const notifPeminjam = computed(() => {
  if (!currentUser.value || currentUser.value.role === 'admin') return []
  return daftarPeminjaman.value
    .filter((p) => {
      const s = p.status.toLowerCase()
      return s === 'disetujuhi' || s === 'ditolak'
    })
    .map((p) => {
      const notifKey = `${p.id}-${p.status.toLowerCase()}`
      return {
        ...p,
        notifKey,
        baru: !notifSudahDilihat.value.includes(notifKey),
      }
    })
})

const jumlahNotifBaruUser = computed(() =>
  notifPeminjam.value.filter((n) => n.baru).length
)

function muatNotifDilihat() {
  if (!currentUser.value) return
  const saved = localStorage.getItem(`notif_dilihat_${currentUser.value.id}`)
  notifSudahDilihat.value = saved ? JSON.parse(saved) : []
}

function klikNotif() {
  if (!currentUser.value) return
  if (currentUser.value.role === 'admin') {
    pindahTab('peminjaman')
    return
  }
  tampilNotif.value = !tampilNotif.value
  if (tampilNotif.value) {
    const semuaKey = notifPeminjam.value.map((n) => n.notifKey)
    notifSudahDilihat.value = semuaKey
    localStorage.setItem(`notif_dilihat_${currentUser.value.id}`, JSON.stringify(semuaKey))
  }
}


function resetPesan() {
  pesanError.value = ''
  pesanSukses.value = ''
}

function pindahTab(tab: 'ruangan' | 'peminjaman') {
  tabAktif.value = tab
  tampilFormAdmin.value = false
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
      muatNotifDilihat()
      await Promise.all([ambilDataRuangan(), ambilDataPeminjaman()])
    }
  } finally {
    cekAuthSelesai.value = true
  }
}

async function handleLoginSukses(user: User) {
  currentUser.value = user
  tabAktif.value = 'ruangan'
  muatNotifDilihat()
  resetPesan()
  await Promise.all([ambilDataRuangan(), ambilDataPeminjaman()])
}

async function handleLogout() {
  await fetch('/api/auth/logout', { method: 'POST' })
  currentUser.value = null
  ruanganDiedit.value = null
  tampilNotif.value = false
  notifSudahDilihat.value = []
  daftarPeminjaman.value = []
  tabAktif.value = 'ruangan'
  tampilFormAdmin.value = false
  resetPesan()
}

async function ambilDataRuangan(silent = false) {
    if (!silent) { 
    loading.value = true
    pesanError.value = ''
    }
  try {
    const res = await fetch('/api/ruangan')
    if (!res.ok) throw new Error('Gagal mengambil data ruangan')
    daftarRuangan.value = await res.json()
  } catch (err: any) {
    pesanError.value = err.message
  } finally {
     if (!silent) loading.value = false
  }
}

async function ambilDataPeminjaman(silent = false) {
  // pesanError.value = ''
  if (!silent) loadingPeminjaman.value = true
  try {
    const res = await fetch('/api/peminjaman')
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'gagal mengambil data peminjam')
    // daftarPeminjaman.value = await res.json()
    daftarPeminjaman.value = data
  } catch (err:any) {
    pesanError.value = err.message
  } finally {
    if (!silent) loadingPeminjaman.value = false
  }
}

async function ajukanPeminjaman(payload: PeminjamanPayload) {
 submitPeminjaman.value = true
  resetPesan()
  try {
    const res = await fetch('/api/peminjaman', {
      method: 'POST',
      headers: {'Content-type': 'application/json' },
      body: JSON.stringify(payload)
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Gagal mengajukan ruang')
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
    pesanSukses.value = `Status peminjaman berhasil diubah menjadi "${status}"`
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
    pesanError.value = err.message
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

let pollingTimer: ReturnType<typeof setInterval> | null = null

function mulaiPolling() {
  hentiPolling()
  pollingTimer = setInterval(() => {
    // Jangan request API kalau tab browser sedang tidak dibuka/minimized
    if (document.hidden || !currentUser.value) return
    ambilDataRuangan(true)
    ambilDataPeminjaman(true)
  }, 5000) // cek ulang tiap 5 detik
}

function hentiPolling() {
  if (pollingTimer) {
    clearInterval(pollingTimer)
    pollingTimer = null
  }
}

// Mulai polling otomatis saat login, berhenti saat logout
watch(currentUser, (val) => {
  if (val) mulaiPolling()
  else hentiPolling()
}, { immediate: true })

onUnmounted(() => {
  hentiPolling()
})

onMounted(() => {
  cekSesi()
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
        <div class="header-actions">
        <div class="notif-wrapper">
          <button type="button" class="btn-notif" @click="klikNotif" title="Notifikasi">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
          </svg>
          <span
            v-if="(currentUser.role === 'admin' ? jumlahMenunggu : jumlahNotifBaruUser) > 0"
            class="notif-badge"
          >
            {{ currentUser.role === 'admin' ? jumlahMenunggu : jumlahNotifBaruUser }}
          </span>
        </button>

        <!-- Dropdown notifikasi khusus Peminjam -->
            <div v-if="tampilNotif && currentUser.role !== 'admin'" class="notif-dropdown">
              <div v-if="notifPeminjam.length === 0" class="notif-empty">
                Belum ada notifikasi status.
              </div>
              <div v-for="n in notifPeminjam" :key="n.notifKey" class="notif-item">
                <span>
                  Pengajuan <strong>{{ n.namaRuang || `Ruangan #${n.ruanganId}` }}</strong>
                  ({{ n.tanggal }}) telah
                  <strong>{{ n.status }}</strong>.
                </span>
              </div>
              <button
                type="button"
                class="notif-link"
                @click="tampilNotif = false; pindahTab('peminjaman')"
              >
                Lihat Riwayat
              </button>
            </div>
          </div>
        <button @click="handleLogout">Logout</button>
        </div>
      </header>

      <h1>Sistem Peminjaman Ruangan</h1>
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
        {{ currentUser.role === 'admin' ? 'Kelolah Ruangan' : 'Peminjaman' }}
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
          <div v-if="currentUser.role === 'admin'" style="display: flex; justify-content: flex-end;">
            <button type="button" @click="tampilFormAdmin = !tampilFormAdmin">
              {{ tampilFormAdmin ? 'Tutup Form Pinjam' : '+ Pinjam Ruangan' }}
            </button>
          </div>
          <peminjamanForm
          v-if="currentUser.role !== 'admin' || tampilFormAdmin"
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
