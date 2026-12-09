import { defineConfig } from 'vite';

export default defineConfig({
    base: './', // Важно для GitHub Pages, чтобы пути были относительными
    test: {
        environment: 'jsdom',
        globals: true,
    },
});