import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { tex, COL } from '../../Utills/threeUtils';

// export default function Bus3D({ layout, type, deck, selected, onToggle, onHover, view, aisleX = 0 }) {
export default function Bus3D({ layout, type, deck, selected, onToggle, onHover, view, aisleX = 0, seatInfo = {}, ladiesFilter = false }) {
  const mount = useRef(), api = useRef({});
  // const live = useRef({}); live.current = { selected, onToggle, onHover, deck, layout };
  const live = useRef({}); live.current = { selected, onToggle, onHover, deck, layout, seatInfo, ladiesFilter };
  const sl = type === 'sleeper';

  useEffect(() => {
    const el = mount.current, H = sl ? 4.8 : 2.6;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    scene.add(new THREE.HemisphereLight(0xdbe7ff, 0x1e293b, .8));
    const sun = new THREE.DirectionalLight(0xffffff, .85); sun.position.set(10, 24, 12); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 70 }); scene.add(sun);
    const rim = new THREE.PointLight(0x8b9cff, .7, 60); rim.position.set(-8, 8, -10); scene.add(rim);
    const warm = new THREE.PointLight(0xffc98a, .5, 40); warm.position.set(8, 5, 12); scene.add(warm);
    const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .55, metalness: .1, ...o });
    const box = (w, h, d, m, x, y, z, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); (p || scene).add(b); return b; };
    const bus = new THREE.Group(); scene.add(bus);
    const upperG = new THREE.Group(), lowerG = new THREE.Group(); bus.add(upperG, lowerG);

    const zs = layout.map(s => s.z), zF = (zs.length ? Math.min(...zs) : -9) - 4.2, zR0 = (zs.length ? Math.max(...zs) : 9) + 3.2;
    const L = Math.max(15, zR0 - zF), cz = zF + L / 2, h = L / 2, wz = Math.min(8, Math.max(3.5, h - 5)), lf = .5 + .5 * L / 26;
    api.current.len = L;
    const ground = new THREE.Mesh(new THREE.CircleGeometry(42, 64), M(0x111a33, { roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -1.55; ground.receiveShadow = true; scene.add(ground);
    [-9, 9].forEach(x => box(.18, .02, 80, M(0xe2e8f0), x, -1.53, 0));
    for (let i = -8; i <= 8; i++) box(.2, .02, 2.2, M(0xfbbf24), 0, -1.53, i * 4.4);
    const bodyPaint = M(0x4f46e5, { roughness: .3, metalness: .45 }), white = M(0xf8fafc, { roughness: .4 }), cream = M(0xf1efe6, { roughness: .6 }), dark = M(0x0b1220), gold = M(0xfbbf24, { emissive: 0x7c5a00 });
    const glass = M(0x93c5fd, { transparent: true, opacity: .17, roughness: .1, metalness: .3 });
    const led = c => M(c, { emissive: c });
    const Hb = sl ? 2.1 : 2.6, wy = 1 + (Hb - 1) / 2;
    box(5.7, .4, (L + .4), dark, 0, -.35, 0, bus); box(5.5, .14, L, M(0x1e293b), 0, -.08, 0, bus);
    const carpet = box(4.95, .04, (L - 1.6), M(sl ? 0x2a1236 : 0x2a2f45), 0, .03, .1, bus); carpet.receiveShadow = true;
    const runner = M(sl ? 0x7c2d9a : 0xc026a3, { emissive: sl ? 0x3b0f5a : 0x6b0f5c });
    box(sl ? 1.1 : 1, .05, (L - 2.2), runner, sl ? -.45 : aisleX, .06, .5, bus);
    [-2.75, 2.75].forEach(x => {
      box(.14, 1, L, bodyPaint, x, .5, 0, bus); box(.16, .07, L, gold, x, .78, 0, bus); box(.16, .2, L, white, x, Hb - .1, 0, bus);
      box(.05, Hb - 1.1, L, glass, x, wy, 0, bus); box(.03, .04, (L - 1), led(0x38bdf8), x * .93, .14, 0, bus);
      for (let z = -(h - 1); z <= h - 1; z += 2) box(.18, Hb - 1, .2, white, x, wy, z, bus);
    });
    box(5.7, 1, .16, bodyPaint, 0, .5, h, bus); box(5.4, Hb - 1.2, .08, glass, 0, wy, h, bus); box(5.7, .2, .2, white, 0, Hb - .1, h, bus);
    box(5.7, 1.3, .35, bodyPaint, 0, .65, -(h + .1), bus); box(5.9, .38, .5, dark, 0, .2, -(h + .4), bus);
    box(2.2, .5, .1, M(0x111827), 0, .85, -(h + .3), bus); box(2.2, .06, .12, gold, 0, 1.15, -(h + .3), bus);
    const wsM = M(0xbfdbfe, { transparent: true, opacity: .28, metalness: .4, roughness: .1 });
    const ws = box(5.4, Hb - 1.4, .07, wsM, 0, 1.3 + (Hb - 1.4) / 2, -(h + .15), bus); ws.rotation.x = -.12;
    box(5.7, .55, .45, bodyPaint, 0, Hb - .15, -h, bus);
    const signM = () => new THREE.MeshBasicMaterial({ map: tex('KANPUR  →  DELHI', 512, 60, '800 40px Inter,sans-serif', '#0b1220', '#fbbf24', 8) });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, .42), signM()); sign.position.set(0, Hb - .15, -(h + .24)); bus.add(sign);
    [-2, 2].forEach(x => { box(.8, .3, .12, M(0xfef9c3, { emissive: 0xfde047 }), x, .75, -(h + .34), bus); box(.7, .25, .1, M(0xef4444, { emissive: 0xb91c1c }), x, .7, (h + .1), bus); });
    [-3.1, 3.1].forEach(x => { box(.08, .8, .4, dark, x, 1.9, -(h - .7), bus); box(.1, .1, .55, dark, x * .95, 1.9, -(h - .7), bus); });
    box(1.4, .9, 1, M(0x0f172a), 1.8, .45, -(h - 1.4), bus);
    const sw = new THREE.Mesh(new THREE.TorusGeometry(.38, .07, 12, 28), M(0x111827));
    sw.position.set(1.8, 1.15, -(h - 2.1)); sw.rotation.x = 1.1; bus.add(sw);
    [[-1, -wz], [1, -wz], [-1, wz], [1, wz]].forEach(([s, z]) => {
      const x = s * 3.1, cyl = (r, w, m) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 32), m); c.rotation.z = Math.PI / 2; c.position.set(x, -.5, z); bus.add(c); };
      cyl(1.05, .75, M(0x0b0f1a, { roughness: .9 })); cyl(.62, .8, M(0xcbd5e1, { metalness: .7, roughness: .3 })); cyl(.22, .86, gold);
      box(.9, .08, 2.4, dark, s * 2.85, 1.25, z, bus);
    });
    if (!sl) {
      [-1, 1].forEach(s => { box(.9, .45, (L - 1), M(0xe9ecf5, { transparent: true, opacity: .5 }), s * 2.25, 2.25, 0, bus); box(.05, .03, (L - 1), led(0x93c5fd), s * 1.78, 2.0, 0, bus); });
      for (let z = -(h - 2); z <= h - 2; z += 4) box(5.4, .06, .2, white, 0, 2.57, z, bus);
      [-wz, 0, wz].forEach(z => box(1.5, .04, 2.4, M(0x7a3b2a, { roughness: .4 }), 0, 2.55, z, bus));
      box(.12, .03, (L - 2), led(0x60a5fa), 0, 2.56, 0, bus);
    }
    if (sl) {
      box(5.5, .16, L, M(0x1e293b), 0, 2.02, 0, upperG);
      box(4.95, .04, (L - 1.6), M(0x2a1236), 0, 2.14, .1, upperG); box(1.1, .05, (L - 2.2), runner, -.45, 2.18, .5, upperG);
      [-2.75, 2.75].forEach(x => {
        box(.14, .6, L, bodyPaint, x, 2.4, 0, upperG); box(.16, .06, L, gold, x, 2.62, 0, upperG); box(.16, .2, L, white, x, 4.65, 0, upperG);
        box(.05, 1.9, L, glass, x, 3.65, 0, upperG); box(.03, .04, (L - 1), led(0x38bdf8), x * .93, 2.24, 0, upperG);
        for (let z = -(h - 1); z <= h - 1; z += 2) box(.18, 1.9, .2, white, x, 3.65, z, upperG);
      });
      box(5.7, .6, .35, bodyPaint, 0, 2.4, -(h + .1), upperG); box(5.7, .55, .45, bodyPaint, 0, 4.55, -h, upperG);
      const ws2 = box(5.4, 1.9, .07, wsM, 0, 3.6, -(h + .15), upperG); ws2.rotation.x = -.1;
      const sg2 = new THREE.Mesh(new THREE.PlaneGeometry(3.6, .42), signM()); sg2.position.set(0, 4.55, -(h + .24)); upperG.add(sg2);
      box(5.7, .6, .16, bodyPaint, 0, 2.4, h, upperG); box(5.4, 1.9, .08, glass, 0, 3.65, h, upperG); box(5.7, .2, .2, white, 0, 4.65, h, upperG);
      for (let z = -(h - 2); z <= h - 2; z += 4) box(5.4, .06, .2, white, 0, 4.66, z, upperG);
      box(.14, .03, (L - 2), led(0x818cf8), -.45, 4.64, 0, upperG);
    }

    const meshes = [], groups = {}; api.current.lowerLabels = [];
    layout.forEach(s => {
      const g = new THREE.Group(); g.position.set(s.x, s.y, s.z - cz); if (s.sx) g.scale.x = s.sx;
      const mat = M(s.col), ins = M(0x1e2a4f), parts = [];
      if (s.k === 'seat') {
        parts.push(box(.95, .4, .95, mat, 0, .55, 0, g), box(.95, 1.05, .22, mat, 0, 1.15, .42, g), box(.7, .8, .06, ins, 0, 1.15, .3, g), box(.5, .28, .2, mat, 0, 1.85, .42, g), box(.42, .2, .05, ins, 0, 1.85, .31, g), box(.1, .5, .8, mat, -.5, .95, 0, g), box(.1, .5, .8, mat, .5, .95, 0, g));
        box(.7, .5, .5, M(0x1f2937), 0, .25, -.05, g);
      } else {
        const base = s.deck === 'upper' ? 2.2 : 0, ph = s.y - base - .25, ax = s.x < 0 ? s.w / 2 : -s.w / 2;
        parts.push(box(s.w, .22, 1.95, mat, 0, 0, 0, g), box(s.w - .15, .2, 1.7, mat, 0, .2, .05, g));
        box(s.w, .1, 1.95, M(0x1f2937), 0, -.18, 0, g);
        box(s.w - .04, ph, 1.9, cream, 0, -.23 - ph / 2, 0, g); box(.04, .05, 1.9, led(0x38bdf8), ax, -.23 - ph + .08, 0, g);
        [-.98, .98].forEach(dz => box(s.w, .95, .06, cream, 0, .5, dz, g));
        const cur = M(0xd9b26a, { transparent: true, opacity: .88, roughness: .9 });
        [-.6, .6].forEach(dz => box(.06, .9, .7, cur, ax, .55, dz, g));
        const pil = M(0xf1f5f9);
        if (s.k === 'double') { box(.8, .14, .4, pil, -.55, .36, -.7, g); box(.8, .14, .4, pil, .55, .36, -.7, g); box(.04, .3, 1.7, M(0x1f2937), 0, .3, .05, g); }
        else box(s.w - .5, .14, .4, pil, 0, .36, -.7, g);
      }
      parts.forEach(p => { p.userData.seat = s.id; p.userData.deck = s.deck; meshes.push(p); });
      const lbl = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(s.id, 128, 64, '700 34px Inter,sans-serif', 'rgba(15,23,42,.82)', '#fff', 18), depthTest: false, transparent: true }));
      lbl.scale.set(.85, .42, 1); lbl.position.set(0, s.k === 'seat' ? 2.3 : .8, s.k === 'seat' ? .1 : 0); lbl.renderOrder = 5; g.add(lbl);
      if (s.deck === 'lower') api.current.lowerLabels.push(lbl);
      (s.deck === 'upper' ? upperG : lowerG).add(g);
      groups[s.id] = { g, mat, ins, s };
    });
    bus.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = true; });
    api.current.upperG = upperG; api.current.lowerG = lowerG;

    // const paint = hover => {
    //   const sel = live.current.selected;
    //   Object.values(groups).forEach(({ mat, ins, s }) => {
    //     const on = sel.includes(s.id), hv = s.id === hover && !s.booked;
    //     mat.color.setHex(s.booked ? COL.booked : on ? COL.sel : hv ? COL.hover : s.col);
    //     mat.emissive.setHex(on ? 0x14532d : hv ? 0x78350f : 0);
    //     ins.color.setHex(s.booked ? 0x2b3340 : on ? 0x14532d : hv ? 0x7c2d12 : 0x1e2a4f);
    //   });
    // };

    const paint = hover => {
      const { selected: sel, seatInfo: info, ladiesFilter: ladiesOn } = live.current;
      Object.values(groups).forEach(({ mat, ins, s }) => {
        const i = info && info[s.id];
        // a seat is only bookable when the API says AVAILABLE (unknown seats are blocked too)
        const taken = !i || i.status !== 'AVAILABLE';
        const ladies = !taken && Array.isArray(i.allowedGenders) && i.allowedGenders.length === 1 && i.allowedGenders[0] === 'FEMALE';
        const on = !taken && sel.includes(s.id), hv = s.id === hover && !taken;
        let base = s.col;
        if (taken) base = i && i.gender === 'FEMALE' ? 0x9333ea : i && i.gender === 'MALE' ? 0x2563eb : COL.booked;
        else if (ladies) base = 0xd8b4fe;
        else if (ladiesOn) base = 0xcbd5e1;                       // dim the rest while "women-only" is highlighted
        mat.color.setHex(taken ? base : on ? COL.sel : hv ? COL.hover : base);
        mat.emissive.setHex(on ? 0x14532d : hv ? 0x78350f : 0);
        ins.color.setHex(taken ? 0x2b3340 : on ? 0x14532d : hv ? 0x7c2d12 : 0x1e2a4f);
      });
    };
    api.current.paint = paint;

    const cam = { th: .7, ph: .95, r: 32 * lf, tth: .7, tph: .95, tr: 32 * lf, fit: 1, y: sl ? 1.2 : 0, ty: sl ? 1.2 : 0 };
    api.current.cam = cam;
    let drag = null, hover = null;
    const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(), dom = renderer.domElement;
    const pick = e => {
      const r = dom.getBoundingClientRect();
      mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(mouse, camera);
      const hit = ray.intersectObjects(meshes.filter(m => m.userData.deck === live.current.deck), false)[0];
      return hit ? hit.object.userData.seat : null;
    };
    const ptrs = new Map(); let pinch = 0;
    const pd = () => { const [a, b] = [...ptrs.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
    dom.addEventListener('pointerdown', e => { ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); drag = { x: e.clientX, y: e.clientY, moved: 0 }; dom.setPointerCapture(e.pointerId); if (ptrs.size === 2) pinch = pd(); });
    dom.addEventListener('pointermove', e => {
      if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 2) { const d = pd(); cam.tr = Math.min(48, Math.max(10, cam.tr * pinch / d)); pinch = d; if (drag) drag.moved = 99; return; }
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy);
        cam.tth -= dx * .008; cam.tph = Math.min(1.5, Math.max(.05, cam.tph - dy * .006)); drag.x = e.clientX; drag.y = e.clientY;
      } else { const id = pick(e); if (id !== hover) { hover = id; paint(hover); live.current.onHover(id, e.clientX, e.clientY); } }
    });
    const up = e => { const tap = drag && drag.moved < 6 && ptrs.size === 1 && e.type === 'pointerup'; ptrs.delete(e.pointerId); if (tap) { const id = pick(e); if (id) live.current.onToggle(id); } drag = null; pinch = 0; };
    dom.addEventListener('pointerup', up); dom.addEventListener('pointercancel', up);
    dom.addEventListener('wheel', e => { e.preventDefault(); cam.tr = Math.min(48, Math.max(10, cam.tr + e.deltaY * .02)); }, { passive: false });
    const resize = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); cam.fit = Math.max(1, Math.min(2.2, 1.3 / camera.aspect)); };
    const ro = new ResizeObserver(resize); ro.observe(el); resize();

    let raf, t = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop); t += .016;
      cam.th += (cam.tth - cam.th) * .08; cam.ph += (cam.tph - cam.ph) * .08; cam.r += (cam.tr - cam.r) * .08;
      const R = cam.r * cam.fit; camera.position.set(R * Math.sin(cam.ph) * Math.sin(cam.th), R * Math.cos(cam.ph), R * Math.sin(cam.ph) * Math.cos(cam.th));
      cam.y += (cam.ty - cam.y) * .08; camera.lookAt(0, cam.y, 0);
      bus.position.y = Math.sin(t * 1.5) * .03;
      Object.values(groups).forEach(({ g, s }) => {
        const on = live.current.selected.includes(s.id);
        g.position.y += (s.y + (on ? .12 : 0) - g.position.y) * .2;
      });
      renderer.render(scene, camera);
    };
    loop(); paint(null); upperG.visible = false;
    return () => { cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); el.removeChild(dom); };
  }, []);

  // useEffect(() => { api.current.paint && api.current.paint(null); }, [selected]);
  useEffect(() => { api.current.paint && api.current.paint(null); }, [selected, seatInfo, ladiesFilter]);

  useEffect(() => {
    const a = api.current; if (!a.upperG) return;
    a.upperG.visible = deck === 'upper'; a.cam.ty = deck === 'upper' ? 3.3 : 1.2;
    (a.lowerLabels || []).forEach(l => l.visible = deck === 'lower');
  }, [deck]);
  useEffect(() => {
    const c = api.current.cam; if (!c) return; const f = (sl ? 1.2 : 1) * (.5 + .5 * (api.current.len || 26) / 26);
    const v = { '3D': [.7, .95, 30 * f], 'Top': [0, .08, 34 * f], 'Front': [Math.PI, 1.25, 22 * f], 'Side': [Math.PI / 2, 1.1, 32 * f] }[view];
    c.tth = v[0]; c.tph = v[1]; c.tr = v[2];
  }, [view]);
  return <div ref={mount} style={{ position: 'absolute', inset: 0 }} />;
}
