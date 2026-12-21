// @ts-check
import { defineConfig, envField } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import vercel from '@astrojs/vercel';

// https://astro.build/config
export default defineConfig({
  site: "https://decbricks.com",
  adapter: vercel(),
  devToolbar: {
    enabled: false,
  },
  env: {
    schema: {
      CAL_API_KEY: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
        startsWith: 'cal_',
      }),
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
