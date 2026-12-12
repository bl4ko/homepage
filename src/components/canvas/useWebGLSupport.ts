import { useSyncExternalStore } from "react";

let cachedSupport: boolean | null = null;

function getWebGLSupport(): boolean {
  if (cachedSupport === null) {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    cachedSupport = gl !== null;
    if (gl && "getExtension" in gl) {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
  }
  return cachedSupport;
}

const subscribe = () => () => {};

export function useWebGLSupport(): boolean {
  return useSyncExternalStore(subscribe, getWebGLSupport, () => false);
}
