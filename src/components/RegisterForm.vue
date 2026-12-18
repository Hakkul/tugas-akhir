<script setup lang="ts">
import { ref } from 'vue'
import PasswordInput from './ui/passwordInput.vue'
import '../styles/auth.css'

const emit = defineEmits<{
  suksesDaftar: []
  pindahLogin: []
}>()

const nama = ref('')
const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

async function handleRegister() {
  error.value = ''
  loading.value = true

  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nama: nama.value,
        email: email.value,
        password: password.value,
      }),
    })

    const data = await res.json()
    if (!res.ok) {
      error.value = data.error || 'Gagal mendaftar.'
      return
    }

    alert('Registrasi berhasil! Silakan login menggunakan akun baru.')
    emit('suksesDaftar')
  } catch {
    error.value = 'Gagal terhubung ke server.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <section class="auth-box">
    <h2>Daftar Akun Baru</h2>

    <p v-if="error" class="msg-error">{{ error }}</p>

    <form @submit.prevent="handleRegister" class="auth-form">
      <div class="field">
        <label for="reg-nama">Nama Lengkap</label>
        <input id="reg-nama" v-model="nama" type="text" required placeholder="Masukkan nama lengkap" />
      </div>

      <div class="field">
        <label for="reg-email">Email</label>
        <input id="reg-email" v-model="email" type="email" required placeholder="email@kampus.ac.id" />
      </div>

      <div class="field">
        <label for="login-password">Password</label>
        <PasswordInput
          id="login-password"
          v-model="password"
          placeholder="Masukkan password"
          autocomplete="current-password"
          required
        />
      </div>

      <button type="submit" :disabled="loading">
        {{ loading ? 'Memproses...' : 'Daftar' }}
      </button>
    </form>

    <p class="switch-mode">
      <a href="#" @click.prevent="emit('pindahLogin')">Sudah punya akun? Login</a>
    </p>
  </section>
</template>