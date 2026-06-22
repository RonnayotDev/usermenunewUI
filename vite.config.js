import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

import tailwind from 'tailwindcss'
import autoprefixer from 'autoprefixer'

import process from 'process';

import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'

const isDev = process?.env?.NODE_ENV === 'development';
const baseAssetResourceName = 'broken_base_assets';
const root = isDev ? process.cwd().replace('D:\\Documents\\GitHub\\Luv-Town-Project\\resources\\[Broken]', 'D:\\Documents\\GitHub\\bxp-ui') : process.cwd();

// https://vite.dev/config/
export default defineConfig({
  root,
  base: './',

  server: {
    fs: {
      allow: ['..', '../..', '../../..'],
    },
  },

  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler',
      },
    },
    postcss: {
      plugins: [tailwind(), autoprefixer()]
    }
  },

  plugins: [
    vue(),
    vueDevTools(),
    Components({
      dts: true,
      directoryAsNamespace: true,
      collapseSamePrefixes: true,
      excludeNames: [/^Ui/]
    }),
    AutoImport({
      include: [
        /\.[tj]sx?$/, // .ts, .tsx, .js, .jsx
        /\.vue$/,
        /\.vue\?vue/, // .vue
      ],

      imports: [
        'vue',
        'vue-router',
        'pinia',
      ],

      dts: true,
      defaultExportByFilename: false,

      dirs: [
        '**/src/stores/*.js',
        '**/src/helpers/*.js',
        '**/src/api.js',
      ],

      vueTemplate: true,
      vueDirectives: false,

      viteOptimizeDeps: true,
      injectAtEnd: true,

      eslintrc: {
        enabled: true,
      },
      dumpUnimportItems: './auto-imports.json'
    }),
  ],

  resolve: {
    preserveSymlinks: true,
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@baseAssets': () => {
        if (isDev) return fileURLToPath(new URL(`../../${baseAssetResourceName}/assets`, import.meta.url));
        return `https://cfx-nui-${baseAssetResourceName}/assets`;
      }
    },
  },

  build: {
    outDir: '../build',
    emptyOutDir: true
  }
});

