import * as THREE from 'three';

export function tex(text, w, h, font, bg, fg, r) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  if (bg) { x.fillStyle = bg; x.beginPath(); x.roundRect(0,0,w,h,r||12); x.fill(); }
  x.fillStyle = fg; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w/2, h/2+2);
  return new THREE.CanvasTexture(c);
}
export const COL = { booked:0x475569, sel:0x22c55e, hover:0xf59e0b };
