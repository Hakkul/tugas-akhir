<script setup lang="ts">
import { ref } from 'vue'
import '../../styles/paswordInput.css'

const model = defineModel<string>({ default: '' })

defineProps<{
  id?: string
  placeholder?: string
  required?: boolean
  autocomplete?: string
}>()

const showPassword = ref(false)
</script>

<template>
  <div class="password-wrapper">
    <input
      :id="id"
      v-model="model"
      :type="showPassword ? 'text' : 'password'"
      :placeholder="placeholder"
      :required="required"
      :autocomplete="autocomplete"
      class="password-input"
    />

    <button
      type="button"
      class="toggle-btn"
      :aria-label="showPassword ? 'Sembunyikan password' : 'Tampilkan password'"
      :title="showPassword ? 'Sembunyikan password' : 'Tampilkan password'"
      @click="showPassword = !showPassword"
    >
      <!-- Ikon mata tercoret (saat password terlihat) -->
      <svg
        v-if="showPassword"
        xmlns="http://www.w3.org/2000/svg"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>

      <!-- Ikon mata terbuka (saat password disembunyikan) -->
      <svg
        v-else
        xmlns="http://www.w3.org/2000/svg"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    </button>
  </div>
</template>