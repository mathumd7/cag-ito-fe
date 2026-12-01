/// <reference types="vite/client" />

declare module '*.svg' {
  const content: string;
  export default content;
}

declare global {
  interface Window {
    BE_URL?: string;
  }
}

export {};
