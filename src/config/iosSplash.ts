/** Ecrans iPhone portrait couvrant apple-touch-startup-image (largeur CSS, hauteur CSS, ratio). Un appareil absent garde le comportement par defaut. */
export const IOS_SPLASH: { w: number; h: number; r: number }[] = [
  { w: 440, h: 956, r: 3 }, { w: 430, h: 932, r: 3 }, { w: 402, h: 874, r: 3 }, { w: 393, h: 852, r: 3 }, { w: 428, h: 926, r: 3 },
  { w: 390, h: 844, r: 3 }, { w: 375, h: 812, r: 3 }, { w: 414, h: 896, r: 3 }, { w: 414, h: 896, r: 2 }, { w: 375, h: 667, r: 2 },
]
export const splashFile = (d: { w: number; h: number; r: number }) => `${d.w * d.r}x${d.h * d.r}.png`
export const splashMedia = (d: { w: number; h: number; r: number }) => `(device-width: ${d.w}px) and (device-height: ${d.h}px) and (-webkit-device-pixel-ratio: ${d.r}) and (orientation: portrait)`
