import { createApp } from 'vue' // mengimpor fungsi createApp dari library Vue
import './style.css' // mengimpor CSS global/dasar (reset & font)
// import './assets/css/app.css' // mengimpor CSS tampilan komponen
import App from './App.vue' // mengimpor komponen induk dari file App.vue

createApp(App).mount('#app') // membuat vue dengan mengambil id app dari index html
