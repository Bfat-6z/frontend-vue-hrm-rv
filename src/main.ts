/**
 * @file main.ts
 * @description Main entry point for HRM Vue application
 * @author Senior Frontend Engineer
 * @created 2024
 */

import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import './assets/styles/main.scss';

// Import Bootstrap JavaScript
import 'bootstrap';

// Import Bootstrap Icons
import 'bootstrap-icons/font/bootstrap-icons.css';

// Create app instance
const app = createApp(App);

// Use Pinia for state management
app.use(createPinia());

// Use Vue Router
app.use(router);

// Mount app
app.mount('#app');
