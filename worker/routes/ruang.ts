// mengimport backend hono
import { Hono } from 'hono'
// membuat sub-router Hono khusus untuk kelompok endpoint ruangan
const ruangan = new Hono()

// Menangani request get ke /api/ruangan 
ruangan.get('/', (ruang) => {
    return ruang.json([
        {id: 1, nama: 'Lab komputer', kapasitas: 40, fasilitas: "komputer 43", lokasi: 'Gedung A lT. 2'},
        {id: 2, nama: 'Lab jaringan', kapasitas: 35, fasilitas: "komputer 37",lokasi: 'Gedung A lT. 3'},
        {id: 3, nama: 'Aula', kapasitas: 40, fasilitas: "proyektor",lokasi: 'Gedung A lT. 3'},
    ])
})
// mengekspor (export) sub-router ruangan agar bisa di-import dan dipasang di index.ts
export default ruangan