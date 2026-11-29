import { cityPoints, mapViewBox, regionPaths } from './saudi-map';
import styles from './serve.module.css';

type CityKey = keyof typeof cityPoints;
type Props = {
  label: string;
  credit: string;
  cities: Record<CityKey, { name: string; region: string }>;
};

/**
 * Map of the Kingdom with the cities we serve: regions drawn from boundary data, a dotted
 * route Jeddah → Riyadh → Dammam, pulsing pins and a label card for each city.
 * Geography never mirrors in Arabic; only the card text does.
 */
const [, , W, H] = mapViewBox.split(' ').map(Number);

/** Where each city's label card starts (left edge, vertical middle; its leader line ends here), in viewBox units. */
const cards: Record<CityKey, { x: number; y: number }> = {
  dammam: { x: 800, y: 205 },
  khobar: { x: 810, y: 380 },
  riyadh: { x: 520, y: 482 },
  jeddah: { x: 232, y: 660 },
};
const order: CityKey[] = ['jeddah', 'riyadh', 'dammam', 'khobar'];

const { jeddah: j, riyadh: r, dammam: d } = cityPoints;
const route = `M${j.x} ${j.y} Q${(j.x + r.x) / 2 - 10} ${r.y - 40} ${r.x} ${r.y} Q${(r.x + d.x) / 2 + 10} ${d.y + 8} ${d.x} ${d.y}`;

export default function ServeMap({ label, credit, cities }: Props) {
  return (
    <figure className={styles.map}>
      <svg viewBox={mapViewBox} role="img" aria-label={label}>
        <defs>
          <filter id="serve-shadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="14" stdDeviation="16" floodColor="#2f6f9f" floodOpacity=".16" />
          </filter>
          <radialGradient id="serve-halo">
            <stop offset="0" stopColor="#5798c9" stopOpacity=".45" />
            <stop offset="1" stopColor="#5798c9" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g filter="url(#serve-shadow)">
          {regionPaths.map((p) => <path key={p.name} className={styles.region} d={p.d} />)}
        </g>
        <path className={styles.route} d={route} />
        {order.map((k) => {
          const p = cityPoints[k];
          const c = cards[k];
          return <line key={`l-${k}`} className={styles.leader} x1={p.x} y1={p.y} x2={c.x} y2={c.y} />;
        })}
        {order.map((k, i) => {
          const p = cityPoints[k];
          return (
            <g key={k}>
              <circle className={styles.pulse} cx={p.x} cy={p.y} r="34" fill="url(#serve-halo)" style={{ animationDelay: `${i * 0.6}s` }} />
              <circle cx={p.x} cy={p.y} r="17" fill="#5798c9" opacity=".18" />
              <circle cx={p.x} cy={p.y} r="8.5" fill="#fff" stroke="#3f7fb3" strokeWidth="4" />
            </g>
          );
        })}
      </svg>
      {order.map((k) => {
        const c = cards[k];
        return (
          <span key={k} className={styles.card} style={{ left: `${(c.x / W) * 100}%`, top: `${(c.y / H) * 100}%` }} aria-hidden="true">
            <b>{cities[k].name}</b>
            <small>{cities[k].region}</small>
          </span>
        );
      })}
      <figcaption className={styles.credit}>{credit}</figcaption>
    </figure>
  );
}
