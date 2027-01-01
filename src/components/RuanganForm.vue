<script setup lang="ts">
import { ref, watch} from 'vue'
import type { Ruangan, RuanganPayload } from '../types/ruangan';

const props = defineProps<{
    dataEdit: Ruangan | null
}>()

const emit = defineEmits<{
    simpan: [payload: RuanganPayload, idEdit: number | null]
    batal: []
}>()

const form = ref<RuanganPayload>({
    namaRuang: '',
    kapasitas: 20,
    fasilitas: '',
    status: 'tersedia'
})

watch(
    () => props.dataEdit,
    (item) => {
        if (item) {
            form.value = {
                namaRuang: item.namaRuang,
                kapasitas: item.kapasitas,
                fasilitas: item.fasilitas,
                status: item.status
            }
        } else{
            resetLokal()
        }
    }
)

function resetLokal() {
    form.value = { namaRuang: '',
        kapasitas: 20,
        fasilitas: '',
        status: 'tersedia'
    }
}

function handleSubmit() {
    emit('simpan', {...form.value}, props.dataEdit?.id ?? null)
    if (!props.dataEdit) resetLokal()
}
</script> 

<template>
    <section class="card">
        <h2> {{ dataEdit ? 'Edit data ruangan' : 'Tambah Ruangan Baru'}}</h2>

        <form @submit.prevent="handleSubmit" class="form-grid">
            <div class="field">
                <label> Nama ruangan </label>
                <input v-model="form.namaRuang" type="text" placeholder="Contoh: Lab komputer 1" required>
            </div>

            <div class="field">
                <label>Kapasitas (orang)</label>
                <input v-model="form.kapasitas" type="number" min="1" required>
            </div>

            <div class="field">
                <label> Fasilitas </label>
                <input v-model="form.fasilitas" type="text" placeholder="Contoh: AC, Proyektor, Kipas", required>
            </div>

            <div class="field">
            <label>Status</label>
            <select v-model="form.status">
                <option value="tersedia">Tersedia</option>
                <option value="perbaikan">Perbaikan</option>
            </select>
            </div>

            <div class="actions">
                <button type="submit" class="btn-primary"> 
                    {{ dataEdit ? 'simpan Perubahan' : 'Tambah Ruangan' }}
                </button>
                <button v-if="dataEdit" type="button" @click="emit('batal')" class="btn-secondary">
                    Batal edit
                </button>
            </div>
        </form>
    </section>
</template>