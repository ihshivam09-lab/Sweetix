import {continueRender, delayRender, staticFile} from 'remotion';

let loadPromise: Promise<void> | null = null;

const FONT_DEFS = [
  {
    family: 'SweetixPlayfair',
    file: 'assets/fonts/PlayfairDisplay-Bold.woff2',
    weight: '700',
    style: 'normal',
  },
  {
    family: 'SweetixPlayfair',
    file: 'assets/fonts/PlayfairDisplay-BoldItalic.woff2',
    weight: '700',
    style: 'italic',
  },
  {
    family: 'SweetixJakarta',
    file: 'assets/fonts/PlusJakartaSans-Medium.woff2',
    weight: '500',
    style: 'normal',
  },
  {
    family: 'SweetixJakarta',
    file: 'assets/fonts/PlusJakartaSans-SemiBold.woff2',
    weight: '600',
    style: 'normal',
  },
  {
    family: 'SweetixJakarta',
    file: 'assets/fonts/PlusJakartaSans-Bold.woff2',
    weight: '700',
    style: 'normal',
  },
  {
    family: 'SweetixJakarta',
    file: 'assets/fonts/PlusJakartaSans-ExtraBold.woff2',
    weight: '800',
    style: 'normal',
  },
] as const;

export const ensureLocalFonts = (): Promise<void> => {
  if (typeof window === 'undefined') {
    return Promise.resolve();
  }
  if (!loadPromise) {
    const handle = delayRender('Loading local SWEETIX fonts');
    loadPromise = Promise.all(
      FONT_DEFS.map(async (f) => {
        const face = new FontFace(f.family, `url(${staticFile(f.file)})`, {
          weight: f.weight,
          style: f.style,
        });
        const loaded = await face.load();
        document.fonts.add(loaded);
      })
    )
      .then(() => {
        continueRender(handle);
      })
      .catch((err) => {
        console.error('Failed loading local fonts:', err);
        continueRender(handle);
      });
  }
  return loadPromise;
};
