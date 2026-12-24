<script setup lang="ts">
import { computed, ref } from 'vue'
import type { PeminjamanPayload } from '../types/peminjaman'
import '../styles/peminjamanForm.css'

interface RuanganOption {
  id: number
  namaRuang: string
  status: string
}

const props = defineProps<{
  daftarRuangan: RuanganOption[]
  loading?: boolean
}>()

const emit = defineEmits<{
  (e: 'simpan', payload: PeminjamanPayload): void
}>()

const ruanganId = ref<number | ''>('')
const tanggal = ref('')
const jamMulai = ref('')
const jamSelesai = ref('')
const keperluan = ref('')
const errorLokal = ref('')

const ruanganTersedia = computed(() =>
  props.daftarRuangan.filter((r) => r.status.toLowerCase() === 'tersedia')
)

function handleSubmit() {
  errorLokal.value = ''

  if (!ruanganId.value || !tanggal.value || !jamMulai.value || !jamSelesai.value || !keperluan.value.trim()) {
    errorLokal.value = 'Semua field wajib diisi.'
    return
  }

  if (jamMulai.value >= jamSelesai.value) {
    errorLokal.value = 'Jam selesai harus lebih besar dari jam mulai.'
    return
  }

  emit('simpan', {
    ruanganId: Number(ruanganId.value),
    tanggal: tanggal.value,
    jamMulai: jamMulai.value,
    jamSelesai: jamSelesai.value,
    keperluan: keperluan.value.trim(),
  })

  // Reset form setelah dikirim
  ruanganId.value = ''
  tanggal.value = ''
  jamMulai.value = ''
  jamSelesai.value = ''
  keperluan.value = ''
}
</script>

<template>
  <form @submit.prevent="handleSubmit" class="form-card">
    <h2 class="form-title">Ajukan Peminjaman Ruangan</h2>

    <p v-if="errorLokal" class="form-error">
      {{ errorLokal }}
    </p>

    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Ruangan</label>
        <select v-model="ruanganId" class="form-input" required>
          <option value="" disabled>-- Pilih Ruangan Tersedia --</option>
          <option v-for="r in ruanganTersedia" :key="r.id" :value="r.id">
            {{ r.namaRuang }}
          </option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Tanggal</label>
        <input v-model="tanggal" type="date" class="form-input" required />
      </div>

      <div class="form-group">
        <label class="form-label">Jam Mulai</label>
        <input v-model="jamMulai" type="time" class="form-input" required />
      </div>

      <div class="form-group">
        <label class="form-label">Jam Selesai</label>
        <input v-model="jamSelesai" type="time" class="form-input" required />
      </div>
    </div>

    <div class="form-group">
      <label class="form-label">Keperluan</label>
      <textarea
        v-model="keperluan"
        rows="2"
        placeholder="Contoh: Rapat koordinasi UKM"
        class="form-input"
        required
      />
    </div>

    <div class="form-actions">
      <button type="submit" :disabled="loading" class="btn-submit">
        {{ loading ? 'Mengirim...' : 'Ajukan Peminjaman' }}
      </button>
    </div>
  </form>
</template>
