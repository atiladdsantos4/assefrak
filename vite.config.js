
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import { bunny } from 'laravel-vite-plugin/fonts';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig(({ mode }) => ({
    base: './',

    build: {
        chunkSizeWarningLimit: 4000,
        rollupOptions: {
            output: {
                entryFileNames: `assets/[name].[hash].js`,
                chunkFileNames: `assets/[name]-chunk.[hash].js`,
                assetFileNames: `assets/[name].[hash].[ext]`,
            }
        }
    },

    plugins: [
        laravel({
            input: [
                'resources/css/app.css',
                'resources/js/app.jsx'
            ],
            refresh: true,
            buildDirectory: process.env.VITE_APP_ENV === 'DEV'
                ? 'build-dev'
                : 'build',
            fonts: [
                bunny('Instrument Sans', {
                    weights: [400, 500, 600],
                }),
            ],
        }),

        react(),

        visualizer({
            filename: 'bundle-analysis.html',
            open: false,
            gzipSize: true,
            brotliSize: true
        }),

        // tailwindcss(),
    ],

    server: {
        host: '0.0.0.0',
        port: 5173,
        strictPort: true,
        cors: true,

        https: {
            cert: './certificates/assefrak.pem',
            key: './certificates/assefrak-key.pem',
        },

        allowedHosts: [
            'assefrak-domain.com',
            'localhost'
        ],

        watch: {
            ignored: ['**/storage/framework/views/**'],
        },

        hmr: {
            host: 'assefrak-domain.com',
            protocol: 'wss',
            clientPort: 5173,
        }
    },
}));
