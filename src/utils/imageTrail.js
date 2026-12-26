import gsap from 'gsap';

export class ImageTrailController {
  constructor(elements = []) {
    this.elements = Array.from(elements || []);
    this.index = 0;
    this.lastPos = { x: 0, y: 0 };
    this.mousePos = { x: 0, y: 0 };
    this.threshold = 100;
    this.rafId = null;
    this.destroyed = false;

    this.elements.forEach((el) => {
      gsap.set(el, { opacity: 0, scale: 0, xPercent: -50, yPercent: -50 });
    });

    this.tick = this.tick.bind(this);
    this.rafId = window.requestAnimationFrame(this.tick);
  }

  setMousePos(x, y) {
    this.mousePos = { x, y };
  }

  tick() {
    if (this.destroyed) return;
    const dx = this.mousePos.x - this.lastPos.x;
    const dy = this.mousePos.y - this.lastPos.y;
    const dist = Math.hypot(dx, dy);

    if (dist >= this.threshold && this.elements.length > 0) {
      this.spawn(this.mousePos.x, this.mousePos.y, dx);
      this.lastPos = { ...this.mousePos };
    }

    this.rafId = window.requestAnimationFrame(this.tick);
  }

  spawn(x, y, dx = 0) {
    const el = this.elements[this.index % this.elements.length];
    this.index += 1;
    if (!el) return;

    const tilt = Math.max(-18, Math.min(18, dx * 0.25)) + (Math.random() * 12 - 6);
    gsap.killTweensOf(el);

    gsap
      .timeline()
      .set(el, {
        x,
        y,
        xPercent: -50,
        yPercent: -50,
        scale: 0.4,
        rotation: tilt,
        opacity: 1,
        zIndex: 20 + (this.index % 15),
      })
      .to(el, {
        scale: 1,
        duration: 0.32,
        ease: 'back.out(1.7)',
      })
      .to(
        el,
        {
          opacity: 0,
          scale: 0.65,
          y: y + 24,
          duration: 0.65,
          ease: 'power2.in',
        },
        '+=0.18'
      );
  }

  destroy() {
    this.destroyed = true;
    if (this.rafId) window.cancelAnimationFrame(this.rafId);
    this.elements.forEach((el) => gsap.killTweensOf(el));
  }
}
