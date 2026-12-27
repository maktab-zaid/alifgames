import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Eraser, Volume2 } from 'lucide-react';
import { LearningMode, QaidahLetter } from '../types/qaidah';
import { speakLetterTeachingAudio } from '../services/voiceService';

interface Point {
  x: number;
  y: number;
}

interface LetterTraceSpec {
  svgPath: string;
  waypoints: Point[];
  dots: Point[];
  dotLabel?: string;
  directionHint: string;
}

const LOGICAL_W = 320;
const LOGICAL_H = 200;
const TRACE_TOLERANCE = 26;
const DOT_TOLERANCE = 26;
const WRITE_COLORS = ['#145A42', '#2563EB', '#E11D48', '#D97706', '#7C3AED', '#0D9488'];

function getLetterKey(letter: QaidahLetter): string {
  const r = letter.romanName.toLowerCase();
  if (r.includes('alif')) return 'alif';
  if (r.includes('baa')) return 'baa';
  if (r.includes('taa')) return 'taa';
  if (r.includes('saa') && letter.arabicCharacter === 'ث') return 'saa';
  if (r.includes('jeem')) return 'jeem';
  if (r.includes('haa') && letter.arabicCharacter === 'ح') return 'haa';
  if (r.includes('khaa')) return 'khaa';
  if (r.includes('daal') && letter.arabicCharacter === 'د') return 'daal';
  if (r.includes('zaal')) return 'zaal';
  if (r.includes('raa')) return 'raa';
  if (r.includes('zaa')) return 'zaa';
  if (r.includes('seen')) return 'seen';
  if (r.includes('sheen')) return 'sheen';
  if (r.includes('saad')) return 'saad';
  if (r.includes('daad')) return 'daad';
  if (r.includes('toa') || r.includes('tua')) return 'toa';
  if (r.includes('zoa') || r.includes('zua')) return 'zoa';
  if (r.includes('ain')) return 'ain';
  if (r.includes('ghain')) return 'ghain';
  if (r.includes('faa')) return 'faa';
  if (r.includes('qaaf')) return 'qaaf';
  if (r.includes('kaaf')) return 'kaaf';
  if (r.includes('laam')) return 'laam';
  if (r.includes('meem')) return 'meem';
  if (r.includes('noon')) return 'noon';
  if (r.includes('waaw')) return 'waaw';
  if (letter.arabicCharacter === 'ه') return 'he';
  if (r.includes('hamza')) return 'hamza';
  if (r.includes('yaa')) return 'yaa';
  return 'alif';
}

const BOAT_BODY: Point[] = [
  { x: 228, y: 88 },
  { x: 215, y: 120 },
  { x: 160, y: 128 },
  { x: 105, y: 120 },
  { x: 92, y: 88 },
];

const JEEM_BODY: Point[] = [
  { x: 126, y: 66 },
  { x: 188, y: 66 },
  { x: 150, y: 92 },
  { x: 126, y: 126 },
  { x: 165, y: 152 },
  { x: 204, y: 136 },
];

const TRACING_SPECS: Record<string, LetterTraceSpec> = {
  alif: {
    svgPath: 'M 160 40 L 160 158',
    waypoints: [
      { x: 160, y: 40 },
      { x: 160, y: 70 },
      { x: 160, y: 100 },
      { x: 160, y: 130 },
      { x: 160, y: 158 },
    ],
    dots: [],
    directionHint: '⬇️ Upar se Neeche poora Alif likhein',
  },
  baa: {
    svgPath: 'M 228 88 Q 222 128 160 128 Q 98 128 92 88',
    waypoints: BOAT_BODY,
    dots: [{ x: 160, y: 158 }],
    dotLabel: 'Ab neeche 1 Nuqta lagayein!',
    directionHint: '⬅️ Daayein se Baayein body likhein, phir neeche 1 Nuqta',
  },
  taa: {
    svgPath: 'M 228 88 Q 222 128 160 128 Q 98 128 92 88',
    waypoints: BOAT_BODY,
    dots: [{ x: 146, y: 60 }, { x: 174, y: 60 }],
    dotLabel: 'Ab upar 2 Nuqte lagayein!',
    directionHint: '⬅️ Body likhein, phir upar 2 Nuqte',
  },
  saa: {
    svgPath: 'M 228 88 Q 222 128 160 128 Q 98 128 92 88',
    waypoints: BOAT_BODY,
    dots: [{ x: 144, y: 66 }, { x: 176, y: 66 }, { x: 160, y: 46 }],
    dotLabel: 'Ab upar 3 Nuqte lagayein!',
    directionHint: '⬅️ Body likhein, phir upar 3 Nuqte',
  },
  jeem: {
    svgPath: 'M 126 66 L 188 66 Q 124 94 126 130 Q 134 156 204 136',
    waypoints: JEEM_BODY,
    dots: [{ x: 164, y: 118 }],
    dotLabel: 'Ab beech mein 1 Nuqta lagayein!',
    directionHint: '➡️ Upar line se neeche ghumayein, phir 1 Nuqta',
  },
  haa: {
    svgPath: 'M 126 66 L 188 66 Q 124 94 126 130 Q 134 156 204 136',
    waypoints: JEEM_BODY,
    dots: [],
    directionHint: '➡️ Bina nuqte ke Haa poora likhein',
  },
  khaa: {
    svgPath: 'M 126 66 L 188 66 Q 124 94 126 130 Q 134 156 204 136',
    waypoints: JEEM_BODY,
    dots: [{ x: 160, y: 42 }],
    dotLabel: 'Ab upar 1 Nuqta lagayein!',
    directionHint: '➡️ Body likhein, phir upar 1 Nuqta',
  },
  daal: {
    svgPath: 'M 142 66 Q 186 76 184 114 Q 182 134 134 134',
    waypoints: [
      { x: 142, y: 66 },
      { x: 176, y: 90 },
      { x: 182, y: 120 },
      { x: 134, y: 134 },
    ],
    dots: [],
    directionHint: '⬇️ Upar se neeche mod kar Daal likhein',
  },
  zaal: {
    svgPath: 'M 142 66 Q 186 76 184 114 Q 182 134 134 134',
    waypoints: [
      { x: 142, y: 66 },
      { x: 176, y: 90 },
      { x: 182, y: 120 },
      { x: 134, y: 134 },
    ],
    dots: [{ x: 160, y: 42 }],
    dotLabel: 'Ab upar 1 Nuqta lagayein!',
    directionHint: '⬇️ Zaal likhein, phir upar 1 Nuqta',
  },
  raa: {
    svgPath: 'M 176 68 Q 178 122 122 146',
    waypoints: [
      { x: 176, y: 68 },
      { x: 168, y: 106 },
      { x: 148, y: 130 },
      { x: 122, y: 146 },
    ],
    dots: [],
    directionHint: '⬇️ Upar se neeche ghumakar Raa likhein',
  },
  zaa: {
    svgPath: 'M 176 68 Q 178 122 122 146',
    waypoints: [
      { x: 176, y: 68 },
      { x: 168, y: 106 },
      { x: 148, y: 130 },
      { x: 122, y: 146 },
    ],
    dots: [{ x: 174, y: 44 }],
    dotLabel: 'Ab upar 1 Nuqta lagayein!',
    directionHint: '⬇️ Zaa likhein, phir upar 1 Nuqta',
  },
  seen: {
    svgPath: 'M 232 88 Q 218 114 202 88 Q 186 114 170 88 Q 162 146 122 146 Q 92 146 92 106',
    waypoints: [
      { x: 232, y: 88 },
      { x: 202, y: 92 },
      { x: 170, y: 92 },
      { x: 152, y: 138 },
      { x: 104, y: 138 },
      { x: 92, y: 106 },
    ],
    dots: [],
    directionHint: '⬅️ 3 dandaane aur golai poori karein',
  },
  sheen: {
    svgPath: 'M 232 88 Q 218 114 202 88 Q 186 114 170 88 Q 162 146 122 146 Q 92 146 92 106',
    waypoints: [
      { x: 232, y: 88 },
      { x: 202, y: 92 },
      { x: 170, y: 92 },
      { x: 152, y: 138 },
      { x: 104, y: 138 },
      { x: 92, y: 106 },
    ],
    dots: [{ x: 186, y: 60 }, { x: 218, y: 60 }, { x: 202, y: 42 }],
    dotLabel: 'Ab upar 3 Nuqte lagayein!',
    directionHint: '⬅️ Sheen likhein, phir upar 3 Nuqte',
  },
  saad: {
    svgPath: 'M 178 106 Q 222 72 232 102 Q 212 114 174 108 Q 156 150 116 148 Q 92 142 94 106',
    waypoints: [
      { x: 178, y: 106 },
      { x: 226, y: 94 },
      { x: 174, y: 108 },
      { x: 146, y: 144 },
      { x: 96, y: 134 },
    ],
    dots: [],
    directionHint: '⬅️ Golai aur neeche pyaala poora karein',
  },
  daad: {
    svgPath: 'M 178 106 Q 222 72 232 102 Q 212 114 174 108 Q 156 150 116 148 Q 92 142 94 106',
    waypoints: [
      { x: 178, y: 106 },
      { x: 226, y: 94 },
      { x: 174, y: 108 },
      { x: 146, y: 144 },
      { x: 96, y: 134 },
    ],
    dots: [{ x: 198, y: 54 }],
    dotLabel: 'Ab upar 1 Nuqta lagayein!',
    directionHint: '⬅️ Daad likhein, phir upar 1 Nuqta',
  },
  toa: {
    svgPath: 'M 152 44 L 152 126 M 152 122 Q 198 78 214 114 Q 180 128 116 124',
    waypoints: [
      { x: 152, y: 44 },
      { x: 152, y: 88 },
      { x: 152, y: 124 },
      { x: 204, y: 106 },
      { x: 124, y: 124 },
    ],
    dots: [],
    directionHint: '⬇️ Seedha alif aur golai poori karein',
  },
  zoa: {
    svgPath: 'M 152 44 L 152 126 M 152 122 Q 198 78 214 114 Q 180 128 116 124',
    waypoints: [
      { x: 152, y: 44 },
      { x: 152, y: 88 },
      { x: 152, y: 124 },
      { x: 204, y: 106 },
      { x: 124, y: 124 },
    ],
    dots: [{ x: 194, y: 58 }],
    dotLabel: 'Ab upar 1 Nuqta lagayein!',
    directionHint: '⬇️ Zoa likhein, phir upar 1 Nuqta',
  },
  ain: {
    svgPath: 'M 184 62 Q 134 58 140 88 Q 148 100 184 92 Q 124 112 128 146 Q 148 164 202 146',
    waypoints: [
      { x: 184, y: 62 },
      { x: 142, y: 82 },
      { x: 174, y: 94 },
      { x: 132, y: 134 },
      { x: 192, y: 148 },
    ],
    dots: [],
    directionHint: '⬅️ Chhota C aur bada C ghumakar likhein',
  },
  ghain: {
    svgPath: 'M 184 62 Q 134 58 140 88 Q 148 100 184 92 Q 124 112 128 146 Q 148 164 202 146',
    waypoints: [
      { x: 184, y: 62 },
      { x: 142, y: 82 },
      { x: 174, y: 94 },
      { x: 132, y: 134 },
      { x: 192, y: 148 },
    ],
    dots: [{ x: 162, y: 40 }],
    dotLabel: 'Ab upar 1 Nuqta lagayein!',
    directionHint: '⬅️ Ghain likhein, phir upar 1 Nuqta',
  },
  faa: {
    svgPath: 'M 212 90 Q 204 64 190 88 Q 198 110 218 96 Q 222 126 160 128 Q 100 128 96 96',
    waypoints: [
      { x: 204, y: 78 },
      { x: 214, y: 108 },
      { x: 160, y: 128 },
      { x: 102, y: 116 },
    ],
    dots: [{ x: 202, y: 50 }],
    dotLabel: 'Ab upar 1 Nuqta lagayein!',
    directionHint: '⬅️ Golai se neeche Faa likhein, phir 1 Nuqta',
  },
  qaaf: {
    svgPath: 'M 206 86 Q 198 62 184 86 Q 192 108 210 94 Q 204 148 156 148 Q 112 148 112 108',
    waypoints: [
      { x: 198, y: 76 },
      { x: 206, y: 112 },
      { x: 160, y: 146 },
      { x: 114, y: 120 },
    ],
    dots: [{ x: 184, y: 48 }, { x: 212, y: 48 }],
    dotLabel: 'Ab upar 2 Nuqte lagayein!',
    directionHint: '⬅️ Qaaf likhein, phir upar 2 Nuqte',
  },
  kaaf: {
    svgPath: 'M 206 44 L 206 126 Q 158 134 114 122 L 114 102',
    waypoints: [
      { x: 206, y: 44 },
      { x: 206, y: 88 },
      { x: 206, y: 124 },
      { x: 158, y: 128 },
      { x: 114, y: 114 },
    ],
    dots: [],
    directionHint: '⬇️ Upar se neeche aur baayein Kaaf likhein',
  },
  laam: {
    svgPath: 'M 196 42 L 196 126 Q 186 154 146 150 Q 118 144 118 112',
    waypoints: [
      { x: 196, y: 42 },
      { x: 196, y: 86 },
      { x: 192, y: 132 },
      { x: 152, y: 150 },
      { x: 118, y: 120 },
    ],
    dots: [],
    directionHint: '⬇️ Upar se neeche aur golai se Laam likhein',
  },
  meem: {
    svgPath: 'M 178 80 Q 204 72 202 96 Q 180 106 146 98 L 146 158',
    waypoints: [
      { x: 186, y: 82 },
      { x: 198, y: 98 },
      { x: 156, y: 98 },
      { x: 146, y: 130 },
      { x: 146, y: 158 },
    ],
    dots: [],
    directionHint: '⬇️ Golai banakar neeche Meem likhein',
  },
  noon: {
    svgPath: 'M 206 78 Q 206 148 160 148 Q 114 148 114 78',
    waypoints: [
      { x: 206, y: 78 },
      { x: 198, y: 122 },
      { x: 160, y: 148 },
      { x: 122, y: 122 },
      { x: 114, y: 78 },
    ],
    dots: [{ x: 160, y: 84 }],
    dotLabel: 'Ab beech mein 1 Nuqta lagayein!',
    directionHint: '⬅️ Pyaala banayein, phir beech mein 1 Nuqta',
  },
  waaw: {
    svgPath: 'M 172 86 Q 160 60 146 86 Q 158 106 174 92 Q 170 134 126 148',
    waypoints: [
      { x: 160, y: 74 },
      { x: 172, y: 96 },
      { x: 156, y: 126 },
      { x: 126, y: 148 },
    ],
    dots: [],
    directionHint: '⬇️ Golai banakar neeche Waaw likhein',
  },
  he: {
    svgPath: 'M 160 66 Q 200 84 188 124 Q 160 138 134 120 Q 124 84 160 66',
    waypoints: [
      { x: 160, y: 66 },
      { x: 190, y: 100 },
      { x: 160, y: 132 },
      { x: 132, y: 100 },
    ],
    dots: [],
    directionHint: '🔄 Gol ghumakar He likhein',
  },
  hamza: {
    svgPath: 'M 176 74 Q 144 68 144 90 Q 144 106 182 104 L 136 128',
    waypoints: [
      { x: 176, y: 74 },
      { x: 146, y: 88 },
      { x: 176, y: 104 },
      { x: 136, y: 128 },
    ],
    dots: [],
    directionHint: '⬅️ Hamza ka mod aur line poori karein',
  },
  yaa: {
    svgPath: 'M 192 74 Q 154 70 156 96 Q 172 108 198 108 Q 190 144 146 144 Q 112 142 114 106',
    waypoints: [
      { x: 192, y: 74 },
      { x: 158, y: 92 },
      { x: 192, y: 112 },
      { x: 154, y: 142 },
      { x: 116, y: 118 },
    ],
    dots: [{ x: 146, y: 162 }, { x: 174, y: 162 }],
    dotLabel: 'Ab neeche 2 Nuqte lagayein!',
    directionHint: '⬅️ Yaa ki body likhein, phir neeche 2 Nuqte',
  },
};

interface ArabicWritingPracticeProps {
  letters: QaidahLetter[];
  learningMode: LearningMode;
  volume: number;
  muted: boolean;
  disablePersistence?: boolean;
  onCompletedOne?: () => void;
  onExitWriteMode: () => void;
}

export const ArabicWritingPractice: React.FC<ArabicWritingPracticeProps> = ({
  letters,
  learningMode,
  volume,
  muted,
  disablePersistence = false,
  onCompletedOne,
  onExitWriteMode,
}) => {
  const storageKey = `qq_write_idx_${learningMode}`;
  const [writeIndex, setWriteIndex] = useState<number>(() => {
    if (disablePersistence) return 0;
    try {
      const saved = Number(localStorage.getItem(storageKey) || '0');
      return saved >= 0 && saved < letters.length ? saved : 0;
    } catch {
      return 0;
    }
  });
  const [writeColor, setWriteColor] = useState('#145A42');
  const [phase, setPhase] = useState<'body' | 'dots' | 'done'>('body');
  const [coveredWaypoints, setCoveredWaypoints] = useState<boolean[]>([]);
  const [placedDots, setPlacedDots] = useState<boolean[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const coveredRef = useRef<boolean[]>([]);

  const currentLetter = letters[writeIndex] || letters[0];
  const spec = useMemo(
    () => TRACING_SPECS[getLetterKey(currentLetter)] || TRACING_SPECS.alif,
    [currentLetter]
  );

  useEffect(() => {
    if (disablePersistence) return;
    try {
      localStorage.setItem(storageKey, String(writeIndex));
    } catch {
      // ignore
    }
  }, [storageKey, writeIndex, disablePersistence]);

  const resetLetterState = () => {
    isDrawingRef.current = false;
    setPhase('body');
    const initCov = spec.waypoints.map(() => false);
    coveredRef.current = initCov;
    setCoveredWaypoints(initCov);
    setPlacedDots(spec.dots.map(() => false));
    setStatusMsg(null);
    const c = canvasRef.current;
    if (c) c.getContext('2d')?.clearRect(0, 0, c.width, c.height);
  };

  useEffect(() => {
    resetLetterState();
  }, [writeIndex, currentLetter.id]);

  const getLogicalPos = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const c = canvasRef.current!;
    const rect = c.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * LOGICAL_W,
      y: ((e.clientY - rect.top) / rect.height) * LOGICAL_H,
    };
  };

  const isNearCorridor = (pt: Point): boolean =>
    spec.waypoints.some((wp) => Math.hypot(pt.x - wp.x, pt.y - wp.y) <= TRACE_TOLERANCE);

  const completeCurrentLetter = () => {
    setPhase('done');
    setStatusMsg(`MashaAllah! ${currentLetter.romanName} Mukammal! ✨`);
    speakLetterTeachingAudio(currentLetter, { volume, muted, userInitiated: true });

    window.setTimeout(() => {
      onCompletedOne?.();
      if (writeIndex < letters.length - 1) {
        setWriteIndex((i) => i + 1);
      } else {
        setWriteIndex(0);
        onExitWriteMode();
      }
    }, 900);
  };

  const renderMaskedStroke = (pt: Point, isStart: boolean) => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    // Constrain stroke inside the guided outline path (never outside)
    ctx.save();
    const path = new Path2D(spec.svgPath);
    ctx.lineWidth = 34;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (isStart) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 13, 0, Math.PI * 2);
      ctx.fillStyle = writeColor;
      if (ctx.isPointInStroke(path, pt.x, pt.y)) {
        ctx.fill();
      }
    } else if (ctx.isPointInStroke(path, pt.x, pt.y)) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 13, 0, Math.PI * 2);
      ctx.fillStyle = writeColor;
      ctx.fill();
    }
    ctx.restore();
  };

  const markWaypointsNear = (pt: Point) => {
    const next = [...coveredRef.current];
    let changed = false;
    spec.waypoints.forEach((wp, idx) => {
      if (!next[idx] && Math.hypot(pt.x - wp.x, pt.y - wp.y) <= TRACE_TOLERANCE) {
        next[idx] = true;
        changed = true;
      }
    });
    if (changed) {
      coveredRef.current = next;
      setCoveredWaypoints(next);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase === 'done') return;
    const pt = getLogicalPos(e);

    if (phase === 'dots') {
      const hitIdx = spec.dots.findIndex(
        (d, idx) => !placedDots[idx] && Math.hypot(pt.x - d.x, pt.y - d.y) <= DOT_TOLERANCE
      );
      if (hitIdx >= 0) {
        const nextDots = placedDots.map((v, i) => (i === hitIdx ? true : v));
        setPlacedDots(nextDots);
        if (nextDots.every(Boolean)) {
          completeCurrentLetter();
        } else {
          setStatusMsg('Bahut Khoob! Agla Nuqta lagayein!');
        }
      } else {
        setStatusMsg(spec.dotLabel || 'Sahi jagah par Nuqta lagayein!');
      }
      return;
    }

    // Body tracing phase: ignore touches outside the allowed tracing corridor
    if (!isNearCorridor(pt)) {
      setStatusMsg('Outline ke andar ungli rakhein!');
      return;
    }

    setStatusMsg(null);
    isDrawingRef.current = true;
    renderMaskedStroke(pt, true);
    markWaypointsNear(pt);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || phase !== 'body') return;
    const pt = getLogicalPos(e);
    if (!isNearCorridor(pt)) return;
    renderMaskedStroke(pt, false);
    markWaypointsNear(pt);
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current || phase !== 'body') return;
    isDrawingRef.current = false;

    const cov = coveredRef.current;
    const coveredCount = cov.filter(Boolean).length;
    const pct = coveredCount / Math.max(1, cov.length);
    const hasStart = cov[0];
    const hasEnd = cov[cov.length - 1];

    // Never complete on accidental tap; require full start -> end & >= 75% coverage
    if (pct >= 0.75 && hasStart && hasEnd) {
      if (spec.dots.length > 0) {
        setPhase('dots');
        setStatusMsg(spec.dotLabel || 'Ab Nuqta lagayein!');
      } else {
        completeCurrentLetter();
      }
    } else if (coveredCount > 0) {
      setStatusMsg(
        !hasEnd
          ? `Poora ${currentLetter.romanName} aakhir tak likhein!`
          : 'Shuru se aakhir tak poori line trace karein!'
      );
    }
  };

  const startPt = spec.waypoints[0];
  const endPt = spec.waypoints[spec.waypoints.length - 1];

  return (
    <div className="bg-[#F7F9F6] border-2 border-[#D6AD55]/60 rounded-2xl p-2.5 sm:p-3 space-y-2 text-center">
      <div className="flex items-center justify-between gap-1.5">
        <span className="text-xs font-extrabold text-[#145A42]">
          {writeIndex + 1}/{letters.length}: "{currentLetter.romanName}" ({currentLetter.arabicCharacter})
        </span>
        <button
          type="button"
          onClick={() => speakLetterTeachingAudio(currentLetter, { volume, muted, userInitiated: true })}
          className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#E9F5EE] text-[#145A42] px-2.5 py-1 rounded-lg shrink-0"
        >
          <Volume2 className="w-3.5 h-3.5" /> Suno
        </button>
      </div>

      {/* Guided Instruction Pill */}
      <div
        className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full inline-block ${
          phase === 'dots'
            ? 'bg-amber-100 text-amber-900 border border-amber-400 animate-pulse'
            : phase === 'done'
            ? 'bg-emerald-100 text-emerald-800 border border-emerald-400'
            : 'bg-sky-100 text-sky-900 border border-sky-200'
        }`}
      >
        {phase === 'dots'
          ? spec.dotLabel
          : phase === 'done'
          ? `MashaAllah! ${currentLetter.romanName} Complete!`
          : spec.directionHint}
      </div>

      {/* Color Picker */}
      <div className="flex items-center justify-center gap-2">
        <span className="text-[10px] font-extrabold text-slate-500 uppercase">Color:</span>
        {WRITE_COLORS.map((col) => (
          <button
            key={col}
            type="button"
            onClick={() => setWriteColor(col)}
            style={{ backgroundColor: col }}
            className={`w-5 h-5 rounded-full border-2 transition ${
              writeColor === col ? 'border-[#103B2E] scale-110 ring-2 ring-[#D6AD55]' : 'border-white shadow'
            }`}
            aria-label={`Color ${col}`}
          />
        ))}
      </div>

      {/* Centered Responsive Tracing Area (1:1 coordinate match) */}
      <div
        className="relative mx-auto w-full max-w-sm aspect-[16/10] bg-white rounded-2xl border-2 border-dashed border-[#145A42]/40 overflow-hidden select-none"
        style={{ touchAction: 'none', overscrollBehavior: 'contain' }}
      >
        <svg viewBox={`0 0 ${LOGICAL_W} ${LOGICAL_H}`} className="absolute inset-0 w-full h-full pointer-events-none">
          {/* Soft Outer Corridor */}
          <path
            d={spec.svgPath}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="30"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Dashed Center Guide Outline */}
          <path
            d={spec.svgPath}
            fill="none"
            stroke={phase === 'dots' || phase === 'done' ? writeColor : '#94a3b8'}
            strokeWidth={phase === 'dots' || phase === 'done' ? '18' : '3'}
            strokeDasharray={phase === 'dots' || phase === 'done' ? undefined : '6 5'}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Start & End Markers */}
          {phase === 'body' && (
            <>
              <circle cx={startPt.x} cy={startPt.y} r="7" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
              <circle cx={endPt.x} cy={endPt.y} r="6" fill="#f59e0b" stroke="#ffffff" strokeWidth="2" />
            </>
          )}

          {/* Dot Targets (Highlighted separately in 'dots' phase) */}
          {spec.dots.map((d, idx) => {
            const filled = placedDots[idx];
            return (
              <circle
                key={idx}
                cx={d.x}
                cy={d.y}
                r={phase === 'dots' && !filled ? '11' : '8'}
                fill={filled ? writeColor : phase === 'dots' ? '#fde68a' : '#f1f5f9'}
                stroke={filled ? writeColor : phase === 'dots' ? '#d97706' : '#94a3b8'}
                strokeWidth="2.5"
                strokeDasharray={filled ? undefined : '3 2'}
              />
            );
          })}
        </svg>

        <canvas
          ref={canvasRef}
          width={LOGICAL_W}
          height={LOGICAL_H}
          style={{ touchAction: 'none' }}
          className="relative z-10 w-full h-full cursor-crosshair"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />

        {statusMsg && (
          <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 z-20 bg-[#103B2E]/90 text-amber-100 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full whitespace-nowrap pointer-events-none">
            {statusMsg}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={resetLetterState}
          className="inline-flex items-center gap-1 text-xs font-bold bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-slate-700"
        >
          <Eraser className="w-3.5 h-3.5" /> Clear
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={writeIndex === 0}
            onClick={() => setWriteIndex((i) => Math.max(0, i - 1))}
            className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-white border border-slate-200 disabled:opacity-40"
          >
            ◀
          </button>
          <span className="text-[11px] font-extrabold text-[#145A42]">
            {coveredWaypoints.filter(Boolean).length}/{spec.waypoints.length}
          </span>
          <button
            type="button"
            onClick={() => {
              if (writeIndex < letters.length - 1) setWriteIndex((i) => i + 1);
              else onExitWriteMode();
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-[#145A42] text-white shadow"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{writeIndex < letters.length - 1 ? 'Skip ➔' : 'Finish'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
