import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
    server: {
        allowedHosts: ['d22c-2405-8d40-4871-7fc1-e864-772-1fa1-ff56.ngrok-free.app'],
    },
});
