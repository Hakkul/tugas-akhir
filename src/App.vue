<!-- menandakan bahwa ini menggunakan typescript -->
<script setup lang="ts">
// mengimport fitur dari vue
import { ref, onMounted } from 'vue'

// label pengenal ts tentang bentuk data json dari backend
interface Ruangan {
  id: number,
  nama: string,
  kapasitas: number,
  lokasi: string,
  fasilitas: string
}

// variable untuk frontend yang terhubung di backend
const statusAPI = ref<string>('mengecek koneksi....')
const daftarRuangan = ref<Ruangan[]>([])
const loading = ref<boolean>(false)

  // membuat fungsi yang terhubung ke backend
async function cekKoneksiDanAmbilData() {
  loading.value = true
  try {
  // loading selama 1 detik 
  await new Promise((resolve) => setTimeout(resolve, 1000))
  // Cek status backend
  const tes = await fetch('/api/testing')
  const dataTes = await tes.json()
  statusAPI.value = `${dataTes.message} (Status: ${dataTes.status})`
  

  // Ambil data dari backend
  const resRuangan = await fetch('/api/ruangan')
  daftarRuangan.value = await resRuangan.json()
   } catch (error) {
  statusAPI.value = 'gagal terhubung ke backend...'
  console.error(error)
   }finally {
  loading.value = false
}
}

// Menjalankan fungsi di atas otomatis saat halaman pertama kali halaman selesai dimuat
onMounted(() => {
  cekKoneksiDanAmbilData()
})
</script>

<template>
  <!-- pembungkus utama halaman -->
  <main class="container">
    <!-- cartu utama di halaman -->
    <div class="card">
      <header class="card-header">
        <div>
          <h1 class="title">Sistem Peminjaman Ruang</h1>
          <p class="status">
            <!-- {{ statusAPI }} menampilkan isi variable ref ke layar -->
            Status Backend: <span class="badge-ok">{{ statusAPI }}</span>
          </p>
        </div>
        <!-- @click = saat tombol diklik, memanggil fungsi ambil data -->
         <!-- :disabled =  memblokir button saat loading bernilai true -->
        <button @click="cekKoneksiDanAmbilData" :disabled="loading" class="btn">
          {{ loading ? 'Memuat...' : 'Muat Ulang Data' }}
        </button>
      </header>

      <section>
        <h2 class="section-title">Daftar Ruangan (Data dari Backend)</h2>
        <ul class="room-list">
          <!-- v-for = mengulangi cetak pada element <li> sebanyak isi array daftarRuangan -->
            <!-- :key = penanda unik tiap item agar Vue efisien saat memperbarui tampilan -->
          <li v-for="ruang in daftarRuangan" :key="ruang.id" class="room-item">
            <div>
              <strong class="room-name">{{ ruang.nama }}</strong>
              <!-- v-if = elemen <p> ini hanya akan di tampilkan jika data ruang.lokasi ada isinya -->
              <p v-if="ruang.lokasi" class="room-location">{{ ruang.lokasi }}</p>
              <p v-if="ruang.fasilitas" class="fasilitas">fasilitas: {{ ruang.fasilitas}}</p>
            </div>
            <span class="capacity">Kapasitas: {{ ruang.kapasitas }} orang</span>
          </li>
        </ul>
      </section>
    </div>
  </main>
</template>
<style scoped src="./assets/css/app.css"></style>

