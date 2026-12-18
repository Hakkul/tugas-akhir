<script setup lang="ts">
import { ref } from 'vue'
import PasswordInput from './ui/passwordInput.vue'
import type { User } from '../types/auth'
import '../styles/auth.css'

const emit = defineEmits<{
  sukses: [user: User]
  pindahRegister: []
}>()

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

async function handleLogin() {
  error.value = ''
  loading.value = true

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value, password: password.value }),
    })

    const data = await res.json()
    if (!res.ok) {
      error.value = data.error || 'Email atau password salah.'
      return
    }

    emit('sukses', data.user)
  } catch {
    error.value = 'Gagal terhubung ke server.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <section class="auth-box">
    <h2>Login Sistem Peminjaman Ruang</h2>

    <p v-if="error" class="msg-error">{{ error }}</p>

    <form @submit.prevent="handleLogin" class="auth-form">
      <div class="field">
        <label for="login-email">Email</label>
        <input id="login-email" v-model="email" type="email" required placeholder="email@kampus.ac.id" />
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
        {{ loading ? 'Memproses...' : 'Masuk' }}
      </button>
    </form>

    <p class="switch-mode">
      <a href="#" @click.prevent="emit('pindahRegister')">Belum punya akun? Daftar di sini</a>
    </p>
  </section>
</template>