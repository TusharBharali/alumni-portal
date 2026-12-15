import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const fileEnv = loadEnv(mode, process.cwd(), '');
  const getVar = (key: string): string => (fileEnv[key] ?? process.env[key] ?? '').trim();

  // Support both Vite-prefixed keys and standard keys synced by the Supabase-Vercel integration
  const supabaseUrl =
    getVar('VITE_SUPABASE_URL') ||
    getVar('NEXT_PUBLIC_SUPABASE_URL') ||
    getVar('SUPABASE_URL');

  const supabasePublishableKey =
    getVar('VITE_SUPABASE_PUBLISHABLE_KEY') ||
    getVar('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY') ||
    getVar('SUPABASE_PUBLISHABLE_KEY') ||
    getVar('VITE_SUPABASE_ANON_KEY') ||
    getVar('NEXT_PUBLIC_SUPABASE_ANON_KEY') ||
    getVar('SUPABASE_ANON_KEY');

  return {
    plugins: [react()],
    define: {
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(supabaseUrl),
      'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY': JSON.stringify(supabasePublishableKey),
    },
  };
});
