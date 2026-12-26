import type {Caption} from '@remotion/captions';

export type CaptionSegment = {
  id: string;
  startMs: number;
  endMs: number;
  dark?: boolean;
  fullText: string;
  words: Caption[];
};

function makeWords(
  text: string,
  startMs: number,
  endMs: number
): Caption[] {
  const tokens = text.split(/\s+/).filter(Boolean);
  const totalChars = tokens.reduce((sum, t) => sum + Math.max(t.length, 2), 0);
  let cursor = startMs;
  const span = endMs - startMs;

  return tokens.map((token, idx) => {
    const weight = Math.max(token.length, 2) / totalChars;
    const dur = idx === tokens.length - 1 ? endMs - cursor : Math.round(span * weight);
    const wordStart = cursor;
    const wordEnd = cursor + dur;
    cursor = wordEnd;
    return {
      text: idx === 0 ? token : ` ${token}`,
      startMs: wordStart,
      endMs: wordEnd,
      timestampMs: wordStart,
      confidence: 1,
    };
  });
}

export const CAPTION_SEGMENTS: CaptionSegment[] = [
  {
    id: 'scene-1-hook',
    startMs: 350,
    endMs: 6550,
    fullText: 'Every craving deserves better—meet SWEETIX.',
    words: makeWords('Every craving deserves better—meet SWEETIX.', 350, 6200),
  },
  {
    id: 'scene-2-brand',
    startMs: 7350,
    endMs: 13650,
    fullText:
      'Skip the friction with fast WhatsApp OTP verification and instant storefront access.',
    words: makeWords(
      'Skip the friction with fast WhatsApp OTP verification and instant storefront access.',
      7350,
      13250
    ),
  },
  {
    id: 'scene-3-desktop',
    startMs: 14350,
    endMs: 24550,
    fullText:
      'Explore curated boxes, transparent pricing, and effortless checkout on desktop.',
    words: makeWords(
      'Explore curated boxes, transparent pricing, and effortless checkout on desktop.',
      14350,
      23950
    ),
  },
  {
    id: 'scene-4-mobile',
    startMs: 25350,
    endMs: 37550,
    fullText:
      'On mobile, every tap feels instant—from OTP sign-in to order confirmation.',
    words: makeWords(
      'On mobile, every tap feels instant—from OTP sign-in to order confirmation.',
      25350,
      36950
    ),
  },
  {
    id: 'scene-5-outro',
    startMs: 38400,
    endMs: 45100,
    dark: true,
    fullText: 'Launch on 16 February 2027. Experience SWEETIX.',
    words: makeWords(
      'Launch on 16 February 2027. Experience SWEETIX.',
      38400,
      44500
    ),
  },
];

export const ALL_CAPTIONS: Caption[] = CAPTION_SEGMENTS.flatMap((s) => s.words);
