import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({base:'/demo/',publicDir:'demo-public',plugins:[react()],build:{outDir:'demo-dist',assetsDir:'assets'}});
