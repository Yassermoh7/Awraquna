import type { ReactElement } from 'react';
import type { Product } from '@/lib/commerce/types';
import type { Locale } from '@/lib/i18n';
import { getPlusCopy } from '@/content/plus';
import { localiseValue, spec } from './helpers';
import styles from './compat.module.css';

/**
 * "Compatible printer types" block on the product page: which kinds of printer a roll,
 * label or ribbon fits, plus the measurements to check against the printer.
 * Shown for thermal paper rolls, thermal / polypropylene labels and ribbons; other
 * products (price labels, labelers, gloves...) don't go in a printer, so they get nothing.
 */

type PrinterKind =
  | 'pos' | 'cashier' | 'mobile' | 'terminal' | 'handheld'
  | 'desktop' | 'shipping' | 'industrial' | 'transfer' | 'industrialBarcode';
type Family = 'roll' | 'label' | 'ribbon';

const bySubcategory: Record<string, { family: Family; kinds: PrinterKind[] }> = {
  'thermal-paper-rolls-cashier-roll-16': { family: 'roll', kinds: ['pos', 'cashier', 'mobile'] },
  'thermal-paper-rolls-span-roll-17': { family: 'roll', kinds: ['terminal', 'mobile', 'pos'] },
  'thermal-paper-rolls-handheld-roll-19': { family: 'roll', kinds: ['handheld', 'mobile'] },
  'thermal-label-rolls-thermal-labels-20': { family: 'label', kinds: ['desktop', 'shipping', 'industrial'] },
  'thermal-label-rolls-polypropylene-labels-22': { family: 'label', kinds: ['transfer', 'shipping', 'industrial'] },
};
const byCategory: Record<string, { family: Family; kinds: PrinterKind[] }> = {
  'thermal-paper-rolls-13': { family: 'roll', kinds: ['pos', 'cashier', 'mobile'] },
  'thermal-ribbon-12': { family: 'ribbon', kinds: ['transfer', 'shipping', 'industrialBarcode'] },
};

export function compatFor(p: Product) {
  return (p.subcategory && bySubcategory[p.subcategory]) || (p.category && byCategory[p.category]) || null;
}

export default function PrinterCompat({ product: p, lang }: { product: Product; lang: Locale }) {
  const match = compatFor(p);
  if (!match) return null;
  const c = getPlusCopy(lang).product.compat;
  const v = (value: string) => localiseValue(value, lang);
  const mm = (n: string) => v(`${n} mm`);

  const size = spec(p, 'size') ?? '';
  const core = spec(p, 'core');
  const checks: string[] = [];
  if (match.family === 'roll') {
    const [, width, diameter] = size.match(/(\d+(?:\.\d+)?)\s*[×x]\s*(\d+(?:\.\d+)?)/) ?? [];
    if (width) checks.push(`${c.paperWidth}: ${mm(width)}`);
    if (diameter) checks.push(`${c.rollDiameter}: ${mm(diameter)}`);
  } else if (match.family === 'label') {
    if (size) checks.push(`${c.labelSize}: ${v(size)}`);
    const perRoll = spec(p, 'perRoll');
    if (perRoll) checks.push(`${c.perRoll}: ${Number(perRoll).toLocaleString(lang === 'ar' ? 'ar-SA' : 'en-US')}`);
  } else {
    const [, width, length] = size.match(/(\d+(?:\.\d+)?)\s*mm\s*[×x]\s*(\d+(?:\.\d+)?)\s*m\b/) ?? [];
    if (width) checks.push(`${c.ribbonWidth}: ${mm(width)}`);
    if (length) checks.push(`${c.ribbonLength}: ${v(`${length} m`)}`);
  }
  if (core) checks.push(`${c.core}: ${v(core)}`);
  const ink = spec(p, 'inkFace');
  if (ink) checks.push(`${c.inkSide}: ${/out/i.test(ink) ? c.inkOut : c.inkIn}`);

  return (
    <section className={styles.box} aria-labelledby="compat-title">
      <h2 id="compat-title" className={styles.title}>{c.title}</h2>
      <p className={styles.intro}>{c.intro[match.family]}</p>
      <ul className={styles.types} data-count={match.kinds.length}>
        {match.kinds.map((k) => {
          const Art = art[k];
          return (
            <li key={k}>
              <span className={styles.art} aria-hidden="true"><Art /></span>
              <span className={styles.label}>{c.types[k]}</span>
            </li>
          );
        })}
      </ul>
      <div className={styles.check}>
        <p className={styles.checkTitle}><Clipboard />{c.check}</p>
        <ul className={styles.checkList}>
          {checks.map((line) => <li key={line}>{line}</li>)}
          <li>{c.confirm}</li>
        </ul>
      </div>
    </section>
  );
}

/* ---------- Illustrations: one consistent set of dark printers on a soft floor shadow ---------- */

const Defs = ({ id }: { id: string }) => (
  <defs>
    <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#3b414a" />
      <stop offset="1" stopColor="#1b1e23" />
    </linearGradient>
    <linearGradient id={`${id}-top`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#555c66" />
      <stop offset="1" stopColor="#2c3138" />
    </linearGradient>
  </defs>
);
const Floor = ({ w = 40 }: { w?: number }) => <ellipse cx="60" cy="89" rx={w} ry="4.5" fill="#0f2a44" opacity=".12" />;
const Receipt = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <g>
    <path d={`M${x} ${y + h} L${x + 1.5} ${y} H${x + w - 1.5} L${x + w} ${y + h} Z`} fill="#fff" stroke="#d5dbe3" strokeWidth=".8" />
    {[0.22, 0.38, 0.54].map((f, i) => (
      <rect key={f} x={x + 6} y={y + h * f} width={(w - 12) * (i === 2 ? 0.55 : 1)} height="1.6" rx=".8" fill="#c9d1db" />
    ))}
  </g>
);

const art: Record<PrinterKind, () => ReactElement> = {
  pos: () => (
    <svg viewBox="0 0 120 96"><Defs id="pos" /><Floor />
      <Receipt x={40} y={6} w={40} h={30} />
      <path d="M22 44c0-11 7-17 18-17h40c11 0 18 6 18 17v34a8 8 0 0 1-8 8H30a8 8 0 0 1-8-8z" fill="url(#pos-body)" />
      <path d="M24 44c0-10 6-15 16-15h40c10 0 16 5 16 15z" fill="url(#pos-top)" />
      <rect x="36" y="34" width="48" height="3.2" rx="1.6" fill="#111317" />
      <rect x="30" y="56" width="60" height="22" rx="5" fill="#16191d" />
      <circle cx="84" cy="49" r="2" fill="#5fd38d" />
    </svg>
  ),
  cashier: () => (
    <svg viewBox="0 0 120 96"><Defs id="csh" /><Floor w={44} />
      <path d="M18 36a8 8 0 0 1 8-8h68a8 8 0 0 1 8 8v42a8 8 0 0 1-8 8H26a8 8 0 0 1-8-8z" fill="url(#csh-body)" />
      <path d="M20 37a7 7 0 0 1 7-7h66a7 7 0 0 1 7 7v9H20z" fill="url(#csh-top)" />
      <rect x="30" y="46" width="60" height="3.2" rx="1.6" fill="#111317" />
      <path d="M33 48h54l-3 30H36z" fill="#fff" stroke="#d5dbe3" strokeWidth=".8" />
      {[56, 62, 68].map((y, i) => <rect key={y} x="41" y={y} width={i === 2 ? 20 : 38} height="1.6" rx=".8" fill="#c9d1db" />)}
      <rect x="86" y="34" width="9" height="4" rx="2" fill="#16191d" />
      <circle cx="26" cy="36" r="1.8" fill="#5fd38d" />
    </svg>
  ),
  mobile: () => (
    <svg viewBox="0 0 120 96"><Defs id="mob" /><Floor w={32} />
      <Receipt x={44} y={10} w={32} h={24} />
      <rect x="32" y="30" width="56" height="56" rx="14" fill="url(#mob-body)" />
      <path d="M32 44a14 14 0 0 1 14-14h28a14 14 0 0 1 14 14z" fill="url(#mob-top)" />
      <rect x="41" y="36" width="38" height="3" rx="1.5" fill="#111317" />
      <circle cx="49" cy="64" r="4" fill="#2a2f36" stroke="#4a515b" />
      <circle cx="61" cy="64" r="4" fill="#2a2f36" stroke="#4a515b" />
      <circle cx="73" cy="64" r="2.2" fill="#5fd38d" />
      <path d="M88 52c8 0 10 6 10 12s-2 12-10 12" fill="none" stroke="#1b1e23" strokeWidth="3" />
    </svg>
  ),
  terminal: () => (
    <svg viewBox="0 0 120 96"><Defs id="ter" /><Floor w={28} />
      <Receipt x={45} y={2} w={30} h={20} />
      <path d="M38 24a8 8 0 0 1 8-8h28a8 8 0 0 1 8 8v54a8 8 0 0 1-8 8H46a8 8 0 0 1-8-8z" fill="url(#ter-body)" />
      <rect x="44" y="17" width="32" height="2.6" rx="1.3" fill="#111317" />
      <rect x="45" y="25" width="30" height="20" rx="3" fill="#7fb4e6" />
      <rect x="45" y="25" width="30" height="20" rx="3" fill="url(#ter-top)" opacity=".35" />
      {[0, 1, 2, 3].map((r) => [0, 1, 2].map((col) => (
        <rect key={`${r}${col}`} x={47 + col * 9.5} y={50 + r * 7.5} width="7" height="5" rx="1.5" fill={r === 3 && col === 2 ? '#5fd38d' : '#4a515b'} />
      )))}
    </svg>
  ),
  handheld: () => (
    <svg viewBox="0 0 120 96"><Defs id="hnd" /><Floor w={26} />
      <Receipt x={47} y={4} w={26} h={18} />
      <path d="M40 26a9 9 0 0 1 9-9h22a9 9 0 0 1 9 9v30l-6 22a8 8 0 0 1-8 6H54a8 8 0 0 1-8-6l-6-22z" fill="url(#hnd-body)" />
      <rect x="47" y="18" width="26" height="2.4" rx="1.2" fill="#111317" />
      <rect x="47" y="26" width="26" height="17" rx="2.5" fill="#7fb4e6" />
      {[0, 1, 2].map((r) => [0, 1, 2].map((col) => (
        <rect key={`${r}${col}`} x={48.5 + col * 8} y={48 + r * 6.5} width="6" height="4.2" rx="1.3" fill="#4a515b" />
      )))}
      <rect x="52" y="70" width="16" height="4" rx="2" fill="#5fd38d" />
    </svg>
  ),
  desktop: () => (
    <svg viewBox="0 0 120 96"><Defs id="dsk" /><Floor w={42} />
      <path d="M24 56c0-20 14-32 36-32s36 12 36 32v22a8 8 0 0 1-8 8H32a8 8 0 0 1-8-8z" fill="url(#dsk-body)" />
      <path d="M26 56c0-19 13-30 34-30s34 11 34 30z" fill="url(#dsk-top)" />
      <rect x="34" y="58" width="52" height="3" rx="1.5" fill="#111317" />
      <path d="M38 60h44l4 26H34z" fill="#fff" stroke="#d5dbe3" strokeWidth=".8" />
      <rect x="42" y="64" width="36" height="9" rx="2" fill="none" stroke="#c9d1db" strokeWidth="1.2" />
      <rect x="41" y="76" width="38" height="9" rx="2" fill="none" stroke="#c9d1db" strokeWidth="1.2" />
      <circle cx="60" cy="40" r="2" fill="#5fd38d" />
    </svg>
  ),
  shipping: () => (
    <svg viewBox="0 0 120 96"><Defs id="shp" /><Floor w={42} />
      <path d="M22 40a8 8 0 0 1 8-8h60a8 8 0 0 1 8 8v38a8 8 0 0 1-8 8H30a8 8 0 0 1-8-8z" fill="url(#shp-body)" />
      <path d="M24 41a7 7 0 0 1 7-7h58a7 7 0 0 1 7 7v7H24z" fill="url(#shp-top)" />
      <rect x="32" y="50" width="56" height="3" rx="1.5" fill="#111317" />
      <path d="M36 52h48l3 34H33z" fill="#fff" stroke="#d5dbe3" strokeWidth=".8" />
      {[0, 2, 3, 5, 7, 8, 10, 12, 13, 15, 17, 19, 20, 22].map((x) => (
        <rect key={x} x={42 + x * 1.6} y="58" width={x % 3 ? 0.9 : 1.6} height="12" fill="#2b3036" />
      ))}
      <rect x="42" y="74" width="24" height="1.8" rx=".9" fill="#c9d1db" />
      <rect x="42" y="79" width="16" height="1.8" rx=".9" fill="#c9d1db" />
      <circle cx="88" cy="40" r="2" fill="#5fd38d" />
    </svg>
  ),
  industrial: () => (
    <svg viewBox="0 0 120 96"><Defs id="ind" /><Floor w={40} />
      <rect x="26" y="10" width="68" height="76" rx="6" fill="url(#ind-body)" />
      <rect x="31" y="16" width="34" height="40" rx="3" fill="#9fb0c2" opacity=".35" stroke="#5a626d" />
      <circle cx="48" cy="34" r="11" fill="#f4f6f9" />
      <circle cx="48" cy="34" r="4" fill="#9a7b5a" />
      <rect x="70" y="18" width="18" height="12" rx="2" fill="#7fb4e6" />
      {[0, 1].map((r) => [0, 1, 2].map((col) => <rect key={`${r}${col}`} x={70 + col * 6.4} y={35 + r * 6} width="4.6" height="3.8" rx="1" fill="#4a515b" />))}
      <rect x="32" y="64" width="56" height="3" rx="1.5" fill="#111317" />
      <path d="M36 66h48l2 20H34z" fill="#fff" stroke="#d5dbe3" strokeWidth=".8" />
      <rect x="41" y="70" width="38" height="11" rx="2" fill="none" stroke="#c9d1db" strokeWidth="1.2" />
    </svg>
  ),
  transfer: () => (
    <svg viewBox="0 0 120 96"><Defs id="trf" /><Floor w={42} />
      <path d="M22 48a8 8 0 0 1 8-8h60a8 8 0 0 1 8 8v30a8 8 0 0 1-8 8H30a8 8 0 0 1-8-8z" fill="url(#trf-body)" />
      {/* open lid showing the ribbon roll */}
      <path d="M26 40 L34 12 H86 L94 40 Z" fill="url(#trf-top)" />
      <rect x="40" y="20" width="40" height="11" rx="5.5" fill="#15181c" />
      <ellipse cx="40" cy="25.5" rx="3" ry="5.5" fill="#9a7b5a" />
      <rect x="32" y="56" width="56" height="3" rx="1.5" fill="#111317" />
      <path d="M36 58h48l3 28H33z" fill="#fff" stroke="#d5dbe3" strokeWidth=".8" />
      <rect x="41" y="63" width="38" height="9" rx="2" fill="none" stroke="#c9d1db" strokeWidth="1.2" />
      <rect x="40" y="75" width="40" height="9" rx="2" fill="none" stroke="#c9d1db" strokeWidth="1.2" />
      <circle cx="88" cy="48" r="2" fill="#5fd38d" />
    </svg>
  ),
  industrialBarcode: () => (
    <svg viewBox="0 0 120 96"><Defs id="inb" /><Floor w={40} />
      <rect x="26" y="10" width="68" height="76" rx="6" fill="url(#inb-body)" />
      <rect x="31" y="16" width="34" height="40" rx="3" fill="#9fb0c2" opacity=".35" stroke="#5a626d" />
      <circle cx="48" cy="28" r="7" fill="#15181c" />
      <circle cx="48" cy="28" r="2.6" fill="#9a7b5a" />
      <circle cx="48" cy="46" r="7" fill="#f4f6f9" />
      <circle cx="48" cy="46" r="2.6" fill="#9a7b5a" />
      <rect x="70" y="18" width="18" height="12" rx="2" fill="#7fb4e6" />
      {[0, 1].map((r) => [0, 1, 2].map((col) => <rect key={`${r}${col}`} x={70 + col * 6.4} y={35 + r * 6} width="4.6" height="3.8" rx="1" fill="#4a515b" />))}
      <rect x="32" y="64" width="56" height="3" rx="1.5" fill="#111317" />
      <path d="M36 66h48l2 20H34z" fill="#fff" stroke="#d5dbe3" strokeWidth=".8" />
      {[0, 2, 3, 5, 7, 8, 10, 12, 13, 15, 17, 19].map((x) => <rect key={x} x={42 + x * 1.9} y="70" width={x % 3 ? 1 : 1.8} height="11" fill="#2b3036" />)}
    </svg>
  ),
};

const Clipboard = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="5" y="4" width="14" height="17" rx="2" />
    <path d="M9 4.5V3.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1Z" />
    <path d="M9 10h6M9 13.5h6M9 17h3.5" />
  </svg>
);
