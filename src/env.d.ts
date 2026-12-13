/// <reference types="astro/client" />

interface Window {
  __lenis?: {
    stop?: () => void;
    start?: () => void;
  };
}
