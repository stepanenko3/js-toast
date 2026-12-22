import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
    build: {
        target: 'es2022',
        lib: {
            entry: fileURLToPath(new URL('./index.ts', import.meta.url)),
            name: 'Toast',
            fileName: 'js-toast',
            formats: ['es', 'umd'],
        },
    },
    test: {
        environment: 'jsdom',
    },
});
