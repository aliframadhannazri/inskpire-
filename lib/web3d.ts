import { Asset } from 'expo-asset';

/** The address of a bundled picture or video, for code that draws it itself (web only). */
export const assetUrl = (id: number): string => Asset.fromModule(id).uri;

/** True where the 3D scenes can run. */
export const hasWebGL = (() => {
  let known: boolean | null = null;
  return (): boolean => {
    if (known !== null) return known;
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      known = !!gl;
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      known = false;
    }
    return known;
  };
})();
