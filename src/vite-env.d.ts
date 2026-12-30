/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_ROUTER?: 'browser' | 'hash' | 'memory';
  readonly VITE_HOSTED_PREVIEW?: string;
}
