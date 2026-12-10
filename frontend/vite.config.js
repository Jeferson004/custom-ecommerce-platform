import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
    server: {
        allowedHosts: ['8401-2405-8d40-4871-7fc1-d20-f1f1-1577-15d.ngrok-free.app'],
    },
});
