export const CARD_W = 736;
export const CARD_H = 1104;

export const STUDIO_CATEGORIES = [
  'All',
  'Birthday',
  'Friends',
  'Family',
  'Love & Special',
  'New Year & Occasions',
];

export const HTML_TEMPLATES = [
  // ================= BIRTHDAY (3) =================
  {
    id: 'rose-gold-birthday-studio',
    title: 'Rose-Gold Birthday Studio',
    category: 'Birthday',
    badge: '1 Tilted Gold Frame',
    slotsCount: 1,
    motif: 'rose-gold-stationery',
    palette: {
      bgTop: '#FAF0F2',
      bgMid: '#F4DEE3',
      bgBot: '#E8C5CD',
      textInk: '#3D141C',
      accent: '#8B001C',
      foil: '#C89654',
      frameBg: 'linear-gradient(135deg, #f9e4b7 0%, #d8ab63 35%, #fff1ce 60%, #b98942 100%)',
    },
    frames: [
      { id: 'slot-1', left: 344, top: 270, width: 326, height: 396, tilt: 4.5, style: 'gold' },
    ],
    defaults: {
      topTag: 'SPECIAL CELEBRATION · 2026',
      recipientLine: 'Dearest Ananya,',
      headline: 'Happy Birthday',
      quoteBanner: 'You make every ordinary moment feel extraordinary.',
      message:
        'May your year ahead bloom with warmth, quiet joys, and unforgettable milestones. Thank you for bringing so much light and kindness into every room you enter.',
      senderSignOff: 'With lots of love, Shivam · Dec 2026',
      primaryColor: '#8B001C',
      textScale: 1,
    },
  },
  {
    id: 'midnight-fireworks-birthday',
    title: 'Midnight Velvet & Gold Fireworks',
    category: 'Birthday',
    badge: '1 Polaroid Gold Frame',
    slotsCount: 1,
    motif: 'midnight-starlight',
    palette: {
      bgTop: '#0A1026',
      bgMid: '#121B3D',
      bgBot: '#070B19',
      textInk: '#FAF3E8',
      accent: '#E5A95C',
      foil: '#E5A95C',
      frameBg: 'linear-gradient(135deg, #f7e1a0 0%, #c8963e 50%, #fff2c4 100%)',
    },
    frames: [
      { id: 'slot-1', left: 206, top: 318, width: 324, height: 368, tilt: -2.5, style: 'polaroid-gold' },
    ],
    defaults: {
      topTag: 'BIRTHDAY EDITION · MIDNIGHT FOIL',
      recipientLine: 'To My Favorite Star,',
      headline: 'Happy Birthday',
      quoteBanner: 'Here is to a luminous year of golden victories.',
      message:
        'Wishing you bold adventures, peaceful mornings, and sweet celebrations surrounded by the people who adore you most. Shine brighter than ever this year.',
      senderSignOff: 'Warmest wishes, Shivam · Dec 2026',
      primaryColor: '#E5A95C',
      textScale: 1,
    },
  },
  {
    id: 'pastel-floral-dual-birthday',
    title: 'Pastel Floral & Champagne Dual',
    category: 'Birthday',
    badge: '2 Photo Frames',
    slotsCount: 2,
    motif: 'pastel-floral',
    palette: {
      bgTop: '#FFF8F2',
      bgMid: '#FDECE2',
      bgBot: '#F7D7C8',
      textInk: '#3D1E1A',
      accent: '#B84B5C',
      foil: '#C89654',
      frameBg: '#FFFFFF',
    },
    frames: [
      { id: 'slot-1', left: 72, top: 332, width: 274, height: 328, tilt: -3.5, style: 'polaroid' },
      { id: 'slot-2', left: 390, top: 344, width: 274, height: 328, tilt: 3.5, style: 'polaroid' },
    ],
    defaults: {
      topTag: 'CHEERS TO ANOTHER YEAR',
      recipientLine: 'Dearest Meera,',
      headline: 'Golden Birthday',
      quoteBanner: 'Two favorite memories, one unforgettable celebration.',
      message:
        'From spontaneous laughs to quiet heart-to-hearts, every chapter with you is a treasure. Wishing you endless sweetness, health, and radiant happiness.',
      senderSignOff: 'Always cheering for you, Shivam · 2026',
      primaryColor: '#B84B5C',
      textScale: 1,
    },
  },

  // ================= FRIENDS (3) =================
  {
    id: 'scrapbook-friendship-diary',
    title: 'Aesthetic Scrapbook Friendship Diary',
    category: 'Friends',
    badge: '2 Tilted Frames',
    slotsCount: 2,
    motif: 'scrapbook-stripes',
    palette: {
      bgTop: '#FDF7EC',
      bgMid: '#F8ECD7',
      bgBot: '#F1DEC3',
      textInk: '#2B1810',
      accent: '#A83F58',
      foil: '#C69A55',
      frameBg: '#FFFDF9',
    },
    frames: [
      { id: 'slot-1', left: 70, top: 328, width: 274, height: 324, tilt: -4, style: 'washi' },
      { id: 'slot-2', left: 392, top: 346, width: 274, height: 324, tilt: 4, style: 'washi' },
    ],
    defaults: {
      topTag: 'FOR MY BEST FRIEND · DIARY NOTE',
      recipientLine: 'Hey Bestie,',
      headline: 'Friends Forever',
      quoteBanner: "You're amazing just the way you are.",
      message:
        'Thank you for every late-night chat, unfiltered laugh, and moment you stood by me without hesitation. Life is infinitely sweeter with you in my corner.',
      senderSignOff: 'Your forever friend, Shivam · 2026',
      primaryColor: '#A83F58',
      textScale: 1,
    },
  },
  {
    id: 'partners-in-crime-polaroid',
    title: 'Partners in Crime — Polaroid Night Out',
    category: 'Friends',
    badge: '2 Film Frames',
    slotsCount: 2,
    motif: 'espresso-film',
    palette: {
      bgTop: '#1D120E',
      bgMid: '#2B1A14',
      bgBot: '#130B08',
      textInk: '#FAF3E8',
      accent: '#E5A95C',
      foil: '#E5A95C',
      frameBg: '#FFF9F2',
    },
    frames: [
      { id: 'slot-1', left: 72, top: 332, width: 274, height: 326, tilt: -2.5, style: 'polaroid' },
      { id: 'slot-2', left: 390, top: 332, width: 274, height: 326, tilt: 2.5, style: 'polaroid' },
    ],
    defaults: {
      topTag: 'UNFILTERED MEMORIES · DAY ONES',
      recipientLine: 'To My Partner in Crime,',
      headline: 'Day Ones',
      quoteBanner: 'No matter where life takes us, this duo stays undefeated.',
      message:
        'Here is to every inside joke, spontaneous road trip, and midnight snack run. Grateful beyond words that I get to do life alongside a friend like you.',
      senderSignOff: 'Always your ride or die, Shivam · 2026',
      primaryColor: '#E5A95C',
      textScale: 1,
    },
  },
  {
    id: 'forever-squad-keepsake',
    title: 'Forever Squad — Minimalist Keepsake',
    category: 'Friends',
    badge: '1 Portrait Frame',
    slotsCount: 1,
    motif: 'minimal-cream-gold',
    palette: {
      bgTop: '#FAF5EB',
      bgMid: '#F3E7D4',
      bgBot: '#E8D5BA',
      textInk: '#24130F',
      accent: '#8E5F29',
      foil: '#C69A55',
      frameBg: 'linear-gradient(135deg, #f3dcac 0%, #c69a55 100%)',
    },
    frames: [
      { id: 'slot-1', left: 204, top: 318, width: 328, height: 368, tilt: 0, style: 'gold' },
    ],
    defaults: {
      topTag: 'TRUE FRIENDSHIP · KEEPSAKE',
      recipientLine: 'Dear Friend,',
      headline: 'Forever Grateful',
      quoteBanner: 'Good friends are rare; true ones are priceless.',
      message:
        'Thank you for turning ordinary days into stories we will tell for decades. Sending you a box of pure cocoa happiness and a lifetime of gratitude.',
      senderSignOff: 'With warmth, Shivam · Dec 2026',
      primaryColor: '#8E5F29',
      textScale: 1,
    },
  },

  // ================= FAMILY (2) =================
  {
    id: 'warm-heritage-family',
    title: 'Warm Heritage Family Portrait',
    category: 'Family',
    badge: '1 Ornate Gold Frame',
    slotsCount: 1,
    motif: 'heritage-filigree',
    palette: {
      bgTop: '#FFF8F0',
      bgMid: '#F5E2CF',
      bgBot: '#E7C8AD',
      textInk: '#3A1E13',
      accent: '#9E472A',
      foil: '#C59143',
      frameBg: 'linear-gradient(135deg, #f7dfaa 0%, #c59143 50%, #f3d28e 100%)',
    },
    frames: [
      { id: 'slot-1', left: 204, top: 318, width: 328, height: 366, tilt: 0, style: 'gold' },
    ],
    defaults: {
      topTag: 'WITH ENDLESS GRATITUDE · FAMILY',
      recipientLine: 'Dearest Mom & Dad,',
      headline: 'Our Family Bond',
      quoteBanner: 'Home is not a place — it is the warmth of your love.',
      message:
        'Thank you for every quiet sacrifice, gentle blessing, and unwavering support that shaped who I am today. Everything good in my life begins with you.',
      senderSignOff: 'Forever yours, Shivam · Dec 2026',
      primaryColor: '#9E472A',
      textScale: 1,
    },
  },
  {
    id: 'sweetest-family-moments',
    title: 'Sweetest Family Moments Dual-Frame',
    category: 'Family',
    badge: '2 Family Frames',
    slotsCount: 2,
    motif: 'champagne-cocoa',
    palette: {
      bgTop: '#FFF9F3',
      bgMid: '#F3E4D4',
      bgBot: '#E3CBB4',
      textInk: '#2B1810',
      accent: '#8B4A2F',
      foil: '#C89654',
      frameBg: '#FFFFFF',
    },
    frames: [
      { id: 'slot-1', left: 72, top: 332, width: 274, height: 326, tilt: -2.5, style: 'polaroid-gold' },
      { id: 'slot-2', left: 390, top: 332, width: 274, height: 326, tilt: 2.5, style: 'polaroid-gold' },
    ],
    defaults: {
      topTag: 'HOME IS WHERE LOVE LIVES',
      recipientLine: 'To My Sweet Family,',
      headline: 'Family Moments',
      quoteBanner: 'Together is our favorite place to be.',
      message:
        'May our dining table always echo with laughter, warm blessings, and shared chocolates. Thank you for making every festival and ordinary evening special.',
      senderSignOff: 'With love & respect, Shivam · 2026',
      primaryColor: '#8B4A2F',
      textScale: 1,
    },
  },

  // ================= LOVE & SPECIAL (2) =================
  {
    id: 'crimson-velvet-love',
    title: 'Crimson Velvet & Rose Petals',
    category: 'Love & Special',
    badge: '1 Tilted Gold Frame',
    slotsCount: 1,
    motif: 'crimson-petals',
    palette: {
      bgTop: '#3C0A16',
      bgMid: '#5A1022',
      bgBot: '#22050C',
      textInk: '#FFF4EF',
      accent: '#F2B5A7',
      foil: '#E5B887',
      frameBg: 'linear-gradient(135deg, #f9e4b7 0%, #d8ab63 50%, #f2d59b 100%)',
    },
    frames: [
      { id: 'slot-1', left: 204, top: 318, width: 328, height: 366, tilt: 2.8, style: 'gold' },
    ],
    defaults: {
      topTag: 'FOR SOMEONE SPECIAL · LOVE LETTER',
      recipientLine: 'My Dearest,',
      headline: 'Forever Yours',
      quoteBanner: 'You are my favorite chapter, today and always.',
      message:
        'Every heartbeat, every quiet smile, and every shared dream feels richer with you by my side. I choose you in every season and every lifetime.',
      senderSignOff: 'All my love, Shivam · Dec 2026',
      primaryColor: '#F2B5A7',
      textScale: 1,
    },
  },
  {
    id: 'blush-pearl-romantic',
    title: 'Blush & Pearl Romantic Keepsake',
    category: 'Love & Special',
    badge: '2 Photo Frames',
    slotsCount: 2,
    motif: 'blush-pearl',
    palette: {
      bgTop: '#FFF6F8',
      bgMid: '#FDE3E9',
      bgBot: '#F7CAD5',
      textInk: '#4A1825',
      accent: '#B03452',
      foil: '#D49B78',
      frameBg: '#FFFFFF',
    },
    frames: [
      { id: 'slot-1', left: 72, top: 332, width: 274, height: 326, tilt: -3.2, style: 'polaroid' },
      { id: 'slot-2', left: 390, top: 332, width: 274, height: 326, tilt: 3.2, style: 'polaroid' },
    ],
    defaults: {
      topTag: 'A ♥ S · ALWAYS & FOREVER',
      recipientLine: 'To My Soulmate,',
      headline: 'Our Love Story',
      quoteBanner: 'In a noisy world, you are my calmest home.',
      message:
        'Thank you for loving me gently, laughing with me endlessly, and holding my hand through every high and low. Forever grateful for us.',
      senderSignOff: 'Yours endlessly, Shivam · 2026',
      primaryColor: '#B03452',
      textScale: 1,
    },
  },

  // ================= NEW YEAR & OCCASIONS (2) =================
  {
    id: 'golden-sparkle-newyear',
    title: 'Golden Sparkle Happy New Year',
    category: 'New Year & Occasions',
    badge: '1 Photo Frame',
    slotsCount: 1,
    motif: 'midnight-starlight',
    palette: {
      bgTop: '#160D08',
      bgMid: '#28170D',
      bgBot: '#0B0604',
      textInk: '#FFF8EF',
      accent: '#EAC58D',
      foil: '#EAC58D',
      frameBg: 'linear-gradient(135deg, #fbe6b2 0%, #d4af37 55%, #fff3cf 100%)',
    },
    frames: [
      { id: 'slot-1', left: 206, top: 318, width: 324, height: 366, tilt: 2.5, style: 'gold' },
    ],
    defaults: {
      topTag: 'NEW BEGINNINGS · 2027 EDITION',
      recipientLine: 'Wishing You Joy,',
      headline: 'Happy New Year',
      quoteBanner: '365 new days of golden victories and sweet moments.',
      message:
        'May this coming year reward your hard work with peace, abundance, and bright memories shared with everyone you hold dear.',
      senderSignOff: 'Warmest wishes, Shivam · 2027',
      primaryColor: '#EAC58D',
      textScale: 1,
    },
  },
  {
    id: 'apology-missing-keepsake',
    title: 'Heartfelt Apology / Missing You',
    category: 'New Year & Occasions',
    badge: '1 Photo Frame',
    slotsCount: 1,
    motif: 'sage-botanical',
    palette: {
      bgTop: '#F4F8F3',
      bgMid: '#E4EDE3',
      bgBot: '#D1E0CF',
      textInk: '#1E2D22',
      accent: '#4F6E52',
      foil: '#C6A16B',
      frameBg: '#FFFDF8',
    },
    frames: [
      { id: 'slot-1', left: 206, top: 318, width: 324, height: 366, tilt: -2, style: 'polaroid-gold' },
    ],
    defaults: {
      topTag: 'FROM MY HEART TO YOURS',
      recipientLine: 'Dearest,',
      headline: "I'm Truly Sorry",
      quoteBanner: 'I value us more than any passing misunderstanding.',
      message:
        'I have been thinking of you and missing your smile. Please accept this sweet peace offering and let us start fresh with open hearts.',
      senderSignOff: 'Sincerely yours, Shivam · Dec 2026',
      primaryColor: '#4F6E52',
      textScale: 1,
    },
  },
];

/**
 * Static luxury stationery backdrop painter (no animations, subtle paper texture & filigree)
 */
export function paintTemplateBackdrop(ctx, template) {
  const { palette, motif } = template;
  const bgGrad = ctx.createLinearGradient(0, 0, CARD_W * 0.85, CARD_H);
  bgGrad.addColorStop(0, palette.bgTop);
  bgGrad.addColorStop(0.5, palette.bgMid);
  bgGrad.addColorStop(1, palette.bgBot);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Soft studio highlight
  const glow = ctx.createRadialGradient(CARD_W * 0.5, CARD_H * 0.25, 20, CARD_W * 0.5, CARD_H * 0.35, 500);
  glow.addColorStop(0, `${palette.foil}28`);
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Subtle stationery paper grain lines
  ctx.fillStyle = 'rgba(120, 90, 70, 0.025)';
  for (let y = 0; y < CARD_H; y += 6) {
    ctx.fillRect(0, y, CARD_W, 1);
  }

  if (motif === 'scrapbook-stripes') {
    ctx.fillStyle = 'rgba(200, 138, 75, 0.075)';
    for (let x = 0; x < CARD_W; x += 48) {
      ctx.fillRect(x, 0, 24, CARD_H);
    }
  }

  if (motif === 'midnight-starlight' || motif === 'crimson-petals') {
    const stars = [
      [84, 96, 3], [652, 112, 3.5], [116, 260, 2], [620, 280, 2.5],
      [78, 860, 2.5], [658, 880, 3], [140, 1020, 2], [596, 1010, 2.5],
    ];
    stars.forEach(([x, y, r]) => {
      ctx.fillStyle = palette.foil;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  // Double-line gold-foil stationery border + corner filigree
  ctx.strokeStyle = palette.foil;
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 22, CARD_W - 44, CARD_H - 44);
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(32, 32, CARD_W - 64, CARD_H - 64);

  // Corner L-brackets
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 2.5;
  const corners = [
    [42, 42, 1, 1],
    [CARD_W - 42, 42, -1, 1],
    [42, CARD_H - 42, 1, -1],
    [CARD_W - 42, CARD_H - 42, -1, -1],
  ];
  corners.forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy + 28 * dy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + 28 * dx, cy);
    ctx.stroke();
  });
  ctx.globalAlpha = 1;
}

function loadImageEl(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrapTextLines(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width <= maxWidth) cur = test;
    else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

/**
 * 2x High-Res (1472 × 2208) Static Print-Grade PNG Exporter
 */
export async function renderStudioTemplatePng(template, state) {
  await document.fonts?.ready?.catch(() => {});
  const scaleFactor = 2;
  const out = document.createElement('canvas');
  out.width = CARD_W * scaleFactor;
  out.height = CARD_H * scaleFactor;
  const ctx = out.getContext('2d');
  if (!ctx) return '';
  ctx.scale(scaleFactor, scaleFactor);

  paintTemplateBackdrop(ctx, template);

  const primaryColor = state.primaryColor || template.palette.accent;
  const textScale = Number(state.textScale || 1);
  const isSplitTop = template.id === 'rose-gold-birthday-studio';
  const topCenterX = isSplitTop ? 200 : CARD_W / 2;

  // 1. Top Tag, Recipient Line, Headline & Highlighted Quote
  ctx.save();
  ctx.translate(topCenterX, 66);
  ctx.scale(textScale, textScale);
  ctx.textAlign = 'center';

  ctx.fillStyle = primaryColor;
  ctx.font = '700 13px "Playfair Display", Georgia, serif';
  ctx.fillText(String(state.topTag || '').toUpperCase(), 0, 18);

  ctx.fillStyle = template.palette.textInk;
  ctx.font = 'italic 600 24px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(state.recipientLine || '', 0, 56);

  ctx.fillStyle = primaryColor;
  ctx.font = `400 ${isSplitTop ? 62 : 76}px "Great Vibes", cursive`;
  ctx.fillText(state.headline || '', 0, 128);

  ctx.fillStyle = template.palette.textInk;
  ctx.font = 'italic 500 19px "Cormorant Garamond", Georgia, serif';
  const quoteLines = wrapTextLines(ctx, state.quoteBanner || '', isSplitTop ? 290 : 540).slice(0, 2);
  quoteLines.forEach((ql, idx) => {
    ctx.fillText(ql, 0, 168 + idx * 24);
  });
  ctx.restore();

  // 2. Photo Frames
  for (const frame of template.frames) {
    const fState = state.frames?.[frame.id] || {};
    ctx.save();
    const cx = frame.left + frame.width / 2;
    const cy = frame.top + frame.height / 2;
    ctx.translate(cx, cy);
    ctx.rotate((frame.tilt * Math.PI) / 180);

    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = frame.style.includes('gold') ? '#e8c47a' : '#FFFDF9';
    ctx.fillRect(-frame.width / 2, -frame.height / 2, frame.width, frame.height);
    ctx.shadowColor = 'transparent';

    const pad = 13;
    const bottomPad = frame.style.includes('polaroid') ? 32 : 13;
    const iw = frame.width - pad * 2;
    const ih = frame.height - pad - bottomPad;
    const ix = -iw / 2;
    const iy = -frame.height / 2 + pad;

    ctx.save();
    ctx.beginPath();
    ctx.rect(ix, iy, iw, ih);
    ctx.clip();
    ctx.fillStyle = '#24130F';
    ctx.fillRect(ix, iy, iw, ih);

    if (fState.photoPreviewUrl) {
      try {
        const img = await loadImageEl(fState.photoPreviewUrl);
        const baseScale = Math.max(iw / img.width, ih / img.height);
        const z = Number(fState.zoom || 1);
        const dw = img.width * baseScale * z;
        const dh = img.height * baseScale * z;
        ctx.translate(ix + iw / 2 + Number(fState.panX || 0), iy + ih / 2 + Number(fState.panY || 0));
        ctx.rotate((Number(fState.rotate || 0) * Math.PI) / 180);
        ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
      } catch {
        // ignore
      }
    } else {
      ctx.fillStyle = '#EAC58D';
      ctx.font = 'bold 17px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Upload your image here', 0, iy + ih / 2);
    }
    ctx.restore();
    ctx.restore();
  }

  // 3. Detailed Main Message & Sender Sign-Off
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = template.palette.textInk;
  ctx.font = `500 ${Math.round(21 * textScale)}px "Cormorant Garamond", Georgia, serif`;
  const msgLines = wrapTextLines(ctx, state.message || '', 590).slice(0, 5);
  msgLines.forEach((line, idx) => {
    ctx.fillText(line, CARD_W / 2, 745 + idx * 30);
  });

  // Divider + Wax-Seal Emblem
  ctx.strokeStyle = template.palette.foil;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(140, 935);
  ctx.lineTo(325, 935);
  ctx.moveTo(411, 935);
  ctx.lineTo(596, 935);
  ctx.stroke();

  ctx.fillStyle = primaryColor;
  ctx.beginPath();
  ctx.arc(CARD_W / 2, 935, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFF8EF';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('S', CARD_W / 2, 939);

  // Sender Sign-Off
  ctx.fillStyle = primaryColor;
  ctx.font = `italic 600 ${Math.round(22 * textScale)}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(state.senderSignOff || '', CARD_W / 2, 995);

  ctx.fillStyle = template.palette.textInk;
  ctx.globalAlpha = 0.65;
  ctx.font = '600 11px "Playfair Display", Georgia, serif';
  ctx.fillText('SWEETIX CHOCOLATIER • KEEPSAKE STATIONERY', CARD_W / 2, 1048);
  ctx.restore();

  return out.toDataURL('image/png', 1.0);
}
