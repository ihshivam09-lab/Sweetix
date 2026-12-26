import { useEffect, useRef, useState } from 'react';

const MYSTERY_MEMBERS = [
  {
    id: 'akhilesh',
    name: 'Akhilesh Yadav',
    role: 'Growth & Strategy Lead',
    team: 'SWEETIX · Core',
    image: '/team/akhilesh-yadav.jpg',
    code: 'SWX-01',
    accentClass: 'text-chart-1',
    hint: 'Strategy · Marketing · Social Media',
    bio: 'Meet Akhilesh Yadav — the mastermind behind our growth, strategy, marketing & social media who brought you here.',
    tags: ['Strategy Maker', 'Marketing', 'Social Media'],
  },
  {
    id: 'naitik',
    name: 'Naitik Kumar',
    role: 'Seed Investor & Backer',
    team: 'SWEETIX · Capital',
    image: '/team/naitik-kumar.jpg',
    code: 'SWX-02',
    accentClass: 'text-chart-2',
    hint: 'Seed Capital · Strategic Backing',
    bio: 'Meet Naitik Kumar — the visionary investor who believed in our dream and fueled SWEETIX from day one.',
    tags: ['Seed Investor', 'Capital Partner', 'Backer'],
  },
  {
    id: 'ashish',
    name: 'Ashish Ranjan',
    role: 'Product Customization & Security Lead',
    team: 'SWEETIX · Craft & Safety',
    image: '/team/ashish-ranjan.jpg',
    code: 'SWX-03',
    accentClass: 'text-chart-3',
    hint: 'Customization · Quality · Packaging',
    bio: 'Meet Ashish Ranjan — the craftsman who customizes, prepares, and secures every SWEETIX gift box before it reaches you.',
    tags: ['Customization', 'Quality & Safety', 'Packaging'],
  },
  {
    id: 'anon-4',
    name: 'Anonymous',
    role: 'Experience & Motion Designer',
    code: 'SWX-04',
    accentClass: 'text-chart-4',
    hint: 'Unboxing & Digital Craft',
    backNote: 'Crafting every tactile unboxing moment from screen to doorstep.',
  },
];

const METAL =
  'linear-gradient(135deg, #f1f5f9 0%, #cbd5e1 45%, #94a3b8 75%, #e2e8f0 100%)';
const PLASTIC =
  'linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 100%)';

function LanyardBadge({ member, index }) {
  const [flipped, setFlipped] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [transformState, setTransformState] = useState({ angle: 0, pullY: 0, pullX: 0 });

  const physicsRef = useRef({
    angle: (index % 2 === 0 ? 1 : -1) * 1.4,
    velAngle: 0,
    pullY: 0,
    velY: 0,
    pullX: 0,
    velX: 0,
    dragging: false,
    startX: 0,
    startY: 0,
    moved: false,
  });

  useEffect(() => {
    let raf = 0;
    let alive = true;
    const step = () => {
      if (!alive) return;
      const p = physicsRef.current;
      if (!p.dragging) {
        const kAngle = 0.085;
        const dAngle = 0.88;
        p.velAngle = (p.velAngle - p.angle * kAngle) * dAngle;
        p.angle += p.velAngle;

        const kPos = 0.14;
        const dPos = 0.82;
        p.velX = (p.velX - p.pullX * kPos) * dPos;
        p.velY = (p.velY - p.pullY * kPos) * dPos;
        p.pullX += p.velX;
        p.pullY += p.velY;

        setTransformState({
          angle: Number(p.angle.toFixed(3)),
          pullY: Number(p.pullY.toFixed(2)),
          pullX: Number(p.pullX.toFixed(2)),
        });

        const settled =
          Math.abs(p.angle) < 0.02 &&
          Math.abs(p.velAngle) < 0.02 &&
          Math.abs(p.pullX) < 0.05 &&
          Math.abs(p.pullY) < 0.05 &&
          Math.abs(p.velX) < 0.05 &&
          Math.abs(p.velY) < 0.05;
        if (settled) {
          raf = 0;
          return;
        }
      }
      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, [dragging]);

  const onPointerDown = (e) => {
    const p = physicsRef.current;
    p.dragging = true;
    p.startX = e.clientX - p.pullX;
    p.startY = e.clientY - p.pullY;
    p.moved = false;
    setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    const p = physicsRef.current;
    if (!p.dragging) return;
    const dx = Math.max(-44, Math.min(44, e.clientX - p.startX));
    const dy = Math.max(-18, Math.min(46, e.clientY - p.startY));
    if (Math.abs(dx - p.pullX) > 2 || Math.abs(dy - p.pullY) > 2) {
      p.moved = true;
    }
    p.pullX = dx;
    p.pullY = dy;
    p.angle = Math.max(-20, Math.min(20, dx * 0.42));
    setTransformState({
      angle: Number(p.angle.toFixed(3)),
      pullY: Number(dy.toFixed(2)),
      pullX: Number(dx.toFixed(2)),
    });
  };

  const onPointerUp = (e) => {
    const p = physicsRef.current;
    if (!p.dragging) return;
    p.dragging = false;
    setDragging(false);
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    if (!p.moved) {
      setFlipped((prev) => !prev);
      p.velAngle += (index % 2 === 0 ? 1 : -1) * 2.2;
    }
  };

  return (
    <div className="relative flex flex-col items-center select-none">
      {/* Rail Pin */}
      <div
        className="w-3.5 h-3.5 rounded-full border border-border shadow-md z-10"
        style={{ background: METAL }}
      />

      {/* Hanging Assembly */}
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        style={{
          transformOrigin: '50% 0%',
          transform: `translate3d(${transformState.pullX}px, ${transformState.pullY}px, 0) rotate(${transformState.angle}deg)`,
          touchAction: 'none',
        }}
        className={`flex flex-col items-center ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      >
        {/* Lanyard Strap */}
        <div
          className="w-5 bg-muted border-x border-border flex items-center justify-center relative"
          style={{
            height: `${54 + Math.max(0, transformState.pullY * 0.35)}px`,
            backgroundImage: PLASTIC,
          }}
        >
          <span className="text-[6px] font-bold tracking-[0.28em] text-muted-foreground -rotate-90 whitespace-nowrap">
            SWEETIX
          </span>
        </div>

        {/* Metal Clasp */}
        <div
          className="w-6 h-3 rounded-sm border border-border shadow-sm flex items-center justify-center"
          style={{ background: METAL }}
        >
          <div className="w-2.5 h-1 rounded-full bg-foreground/70" />
        </div>

        {/* 3D Flip Badge Card */}
        <div className="w-[210px] sm:w-[224px] h-[272px] [perspective:1000px] mt-0.5">
          <div
            className="relative w-full h-full transition-transform duration-500 [transform-style:preserve-3d]"
            style={{ transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
          >
            {/* Front Face */}
            {member.image && !imgError ? (
              <div className="absolute inset-0 [backface-visibility:hidden] rounded-2xl bg-card border border-border shadow-xl overflow-hidden">
                <img
                  src={member.image}
                  alt={member.name}
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-top"
                />
              </div>
            ) : (
              <div className="absolute inset-0 [backface-visibility:hidden] rounded-2xl bg-card text-card-foreground border border-border shadow-xl p-4 flex flex-col items-center justify-between text-center overflow-hidden">
                <div className="w-full flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                  <span>{member.code}</span>
                  <span className="px-2 py-0.5 rounded-full bg-muted border border-border text-foreground">
                    {member.team || 'CLASSIFIED'}
                  </span>
                </div>

                {/* Wanted / Mystery ? Badge */}
                <div className="relative w-24 h-24 rounded-full bg-muted border-2 border-dashed border-border flex items-center justify-center shadow-inner overflow-hidden">
                  <div className="absolute inset-1.5 rounded-full border border-border/60" />
                  <span
                    className={`text-5xl font-bold ${member.accentClass}`}
                    aria-hidden="true"
                  >
                    ?
                  </span>
                  <span className="sr-only">Wanted mystery team member</span>
                </div>

                <div className="space-y-1">
                  <p className="text-xl font-bold text-card-foreground">{member.name}</p>
                  <p className={`text-[11px] font-semibold ${member.accentClass}`}>{member.role}</p>
                  <p className="text-[10px] text-muted-foreground">{member.hint}</p>
                </div>

                <div className="w-full pt-2 border-t border-border flex items-center justify-between text-[9px] text-muted-foreground font-semibold">
                  <span>SWEETIX 2027</span>
                  <span>Tap to flip ↻</span>
                </div>
              </div>
            )}

            {/* Back Face (Info Only — No Image) */}
            <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)] rounded-2xl bg-card text-card-foreground border border-border shadow-xl p-4 flex flex-col items-center justify-between text-center overflow-hidden">
              <div className="w-full flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                <span>{member.code}</span>
                <span>{member.team || 'MYSTERY DOSSIER'}</span>
              </div>

              <div className="space-y-2 my-auto px-1">
                <p className="text-xl font-bold text-card-foreground">{member.name}</p>
                <p className={`text-xs font-semibold ${member.accentClass}`}>{member.role}</p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {member.bio || member.backNote}
                </p>
              </div>

              <div className="w-full pt-2 border-t border-border flex items-center justify-between text-[9px] text-muted-foreground font-semibold">
                <span>SWEETIX 2027</span>
                <span>Tap to flip ↻</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TeamLanyardRail() {
  const scrollRef = useRef(null);
  const dragScrollRef = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });

  const onMouseDownRail = (e) => {
    const el = scrollRef.current;
    if (!el) return;
    dragScrollRef.current = {
      active: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const onMouseMoveRail = (e) => {
    const state = dragScrollRef.current;
    const el = scrollRef.current;
    if (!state.active || !el) return;
    const x = e.pageX - el.offsetLeft;
    const walk = x - state.startX;
    if (Math.abs(walk) > 4) state.moved = true;
    el.scrollLeft = state.scrollLeft - walk;
  };

  const stopMouseRail = () => {
    dragScrollRef.current.active = false;
  };

  const scrollByStep = (dir) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 260, behavior: 'smooth' });
  };

  return (
    <section
      aria-label="SWEETIX Mystery Team Lanyards"
      className="rounded-3xl bg-background text-foreground border border-border px-3 sm:px-8 py-10 sm:py-12 overflow-hidden"
    >
      <div className="text-center max-w-2xl mx-auto space-y-2 mb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-muted-foreground">
          BEHIND THE CRAFT • MYSTERY GUILD
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
          The Secret Chocolatiers &amp; Makers
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Slide left or right with finger or mouse, pull a pass to swing, or tap any badge to flip.
        </p>
      </div>

      {/* Horizontal Side-by-Side Slider with Left/Right Controls */}
      <div className="relative max-w-5xl mx-auto">
        <div className="flex items-center justify-end gap-2 mb-3 pr-1">
          <button
            type="button"
            onClick={() => scrollByStep(-1)}
            aria-label="Slide team badges left"
            className="w-8 h-8 rounded-full border border-border bg-card text-card-foreground hover:bg-muted flex items-center justify-center text-sm font-bold cursor-pointer"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => scrollByStep(1)}
            aria-label="Slide team badges right"
            className="w-8 h-8 rounded-full border border-border bg-card text-card-foreground hover:bg-muted flex items-center justify-center text-sm font-bold cursor-pointer"
          >
            →
          </button>
        </div>

        <div
          ref={scrollRef}
          onMouseDown={onMouseDownRail}
          onMouseMove={onMouseMoveRail}
          onMouseUp={stopMouseRail}
          onMouseLeave={stopMouseRail}
          className="overflow-x-auto pb-4 snap-x snap-mandatory cursor-grab active:cursor-grabbing select-none [scrollbar-width:thin]"
          style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-x pan-y' }}
        >
          <div className="min-w-[920px] px-2">
            {/* Horizontal Metallic Rail */}
            <div
              className="h-2.5 w-full rounded-full border border-border shadow-md"
              style={{ background: METAL }}
            />
            <div className="flex flex-nowrap items-start justify-between gap-5 -mt-[7px] px-4">
              {MYSTERY_MEMBERS.map((member, idx) => (
                <div key={member.id} className="shrink-0 snap-center">
                  <LanyardBadge member={member} index={idx} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
