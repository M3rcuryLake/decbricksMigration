// @ts-check
import { defineConfig, envField } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import vercel from '@astrojs/vercel';

// https://astro.build/config
export default defineConfig({
  site: "https://decbricks.com",
  adapter: vercel(),
  build: {
    inlineStylesheets: "always",
  },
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
      FORMSPARK_FORM_ID: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
      PUBLIC_GTM_ID: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
        startsWith: 'GTM-',
      }),
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
