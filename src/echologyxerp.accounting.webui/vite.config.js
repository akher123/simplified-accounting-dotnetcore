import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
        port: 62774,
        // The API has no CORS setup, so the dev server forwards /api to it (run the API with its https profile).
        proxy: {
            '/api': { target: 'https://localhost:7179', secure: false },
        },
    },
    test: {
        environment: 'jsdom',
        setupFiles: './src/test/setup.js',
        // A positive UTC offset exposes date code that accidentally converts through UTC.
        env: { TZ: 'Asia/Dhaka' },
        restoreMocks: true,
        // The screen tests render the whole app; the first in a file can be slow when all files run at once.
        testTimeout: 15_000,
    },
});
