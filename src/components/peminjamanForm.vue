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
const jamMulaiJam = ref('')
const jamMulaiMenit = ref ('00')
const jamSelesaiJam = ref('')
const jamSelesaiMenit = ref('00')
const keperluan = ref('')
const errorLokal = ref('')

const daftarJam = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
const daftarMenit = ['00', '15', '30', '45']

const jamMulai = computed(() => 
  jamMulaiJam.value ? `${jamMulaiJam.value}:${jamMulaiMenit.value}` : ''
)

const jamSelesai = computed(() => 
  jamSelesaiJam.value ? `${jamSelesaiJam.value}:${jamSelesaiMenit.value}` : ''
)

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
  jamMulaiJam.value = ''
  jamSelesaiJam.value = ''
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
          <div class="time-select-group">
            <select v-model="jamMulaiJam" class="form-input" required>
              <option value="" disabled>Jam</option>
              <option v-for="j in daftarJam" :key="j" :value="j">{{ j }}</option>
            </select>
            <span class="time-separator">:</span>
          <select v-model="jamMulaiMenit" class="form-input" required>
            <option v-for="m in daftarMenit" :key="m" :value="m">{{ m }}</option>
          </select>
          </div>
      </div>

      <div class="form-group">
        <label class="form-label">Jam Selesai</label>
       <div class="time-select-group">
          <select v-model="jamSelesaiJam" class="form-input" required>
            <option value="" disabled>Jam</option>
            <option v-for="j in daftarJam" :key="j" :value="j">{{ j }}</option>
          </select>
          <span class="time-separator">:</span>
          <select v-model="jamSelesaiMenit" class="form-input" required>
            <option v-for="m in daftarMenit" :key="m" :value="m">{{ m }}</option>
          </select>
        </div>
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
