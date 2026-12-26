import { Texts } from './texts';

// Drawings used until the shop's own photos are in. Colors come from styles.css
export type CakeColor = keyof Texts['order']['colors'];

const middle = 260;
const top = { y: 262, rx: 178, ry: 40 };
const bottom = 452;

// Height of the front edge of a round cake at a point from left to right
const edge = (x: number, y: number) => y + top.ry * Math.sqrt(Math.max(0, 1 - ((x - middle) / top.rx) ** 2));

// Icing that runs down the front, in drops of different lengths
function icing() {
  const drops = [48, 62, 40, 78, 46, 70, 36, 60, 46];
  const width = (top.rx * 2) / drops.length;
  let path = `M ${middle - top.rx} ${top.y}`;
  drops.forEach((length, i) => {
    const start = middle - top.rx + i * width;
    const r = width * 0.32;
    const down = edge(start + width / 2, top.y) + length;
    const gapEnd = start + width;
    path += ` L ${start + width / 2 - r} ${down - r} a ${r} ${r} 0 0 0 ${r * 2} 0`;
    path += ` L ${start + width / 2 + r} ${edge(gapEnd, top.y) + 20}`;
    if (i < drops.length - 1) path += ` a ${width / 2 - r} ${width / 2 - r} 0 0 1 ${width - r * 2} 0`;
  });
  return `${path} L ${middle + top.rx} ${top.y} A ${top.rx} ${top.ry} 0 0 0 ${middle - top.rx} ${top.y} Z`;
}

// Piped dots along the front or back edge
function dots(y: number, from: number, to: number, count: number) {
  return Array.from({ length: count }, (_, i) => {
    const angle = ((from + ((to - from) * i) / (count - 1)) * Math.PI) / 180;
    return { x: middle + top.rx * Math.cos(angle), y: y + top.ry * Math.sin(angle) };
  });
}

// Long names go on two lines, split at the space nearest to the middle
export function topperLines(name: string) {
  const text = name.trim();
  const spaces = [...text.matchAll(/\s+/g)].map((space) => space.index);
  if (text.length <= 10 || !spaces.length) return [text];
  const at = spaces.reduce((best, i) => (Math.abs(i - text.length / 2) < Math.abs(best - text.length / 2) ? i : best));
  return [text.slice(0, at).trim(), text.slice(at).trim()];
}

type CakeProps = { name: string; color?: CakeColor; label: string };

export function Cake({ name, color = 'raspberry', label }: CakeProps) {
  const lines = topperLines(name);
  const longest = Math.max(...lines.map((line) => line.length), 1);
  const size = Math.min(lines.length > 1 ? 74 : 118, 700 / longest);
  const first = 186 - (lines.length - 1) * size * 1.05;
  return (
    <svg className={`cake cake-${color}`} viewBox="0 0 520 540" role="img" aria-label={label}>
      <ellipse className="plate-shade" cx={middle} cy="502" rx="236" ry="30" />
      <ellipse className="plate" cx={middle} cy="486" rx="236" ry="40" />
      <ellipse className="plate-rim" cx={middle} cy="482" rx="212" ry="32" />
      <path
        className="cake-body"
        d={`M ${middle - top.rx} ${top.y} V ${bottom} A ${top.rx} ${top.ry} 0 0 0 ${middle + top.rx} ${bottom} V ${top.y} Z`}
      />
      <path
        className="cake-side"
        d={`M ${middle + 70} ${top.y} V ${edge(middle + 70, bottom)} A ${top.rx} ${top.ry} 0 0 0 ${middle + top.rx} ${bottom} V ${top.y} Z`}
      />
      {dots(bottom - 4, 4, 176, 17).map(({ x, y }) => (
        <circle className="piping" key={x} cx={x} cy={y} r="17" />
      ))}
      <path className="icing" d={icing()} />
      <ellipse className="icing-top" cx={middle} cy={top.y} rx={top.rx} ry={top.ry} />
      {dots(top.y - 2, 200, 340, 11).map(({ x, y }) => (
        <circle className="cherry" key={x} cx={x} cy={y + 5} r="11" />
      ))}
      <path className="sticks" d={`M ${middle - 62} 170 V 262 M ${middle + 62} 170 V 262`} />
      <g className="topper" fontSize={size}>
        {(['card', 'letters'] as const).map((layer) =>
          lines.map((line, i) => (
            <text key={layer + i} className={layer} x={middle} y={first + i * size * 1.05} textAnchor="middle">
              {line}
            </text>
          )),
        )}
      </g>
    </svg>
  );
}

// From tip to tip: place, size and turn of each fold
const folds = [
  [58, 176, 26, 34, -58],
  [82, 128, 38, 50, -40],
  [124, 92, 48, 60, -20],
  [180, 78, 54, 66, 0],
  [236, 92, 48, 60, 20],
  [278, 128, 38, 50, 40],
  [302, 176, 26, 34, 58],
];

export function Croissant() {
  const order = [0, 6, 1, 5, 2, 4, 3];
  return (
    <svg className="art" viewBox="0 0 360 230" aria-hidden="true">
      <ellipse className="art-shade" cx="180" cy="208" rx="150" ry="14" />
      {order.map((i) => {
        const [x, y, rx, ry, turn] = folds[i];
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${turn})`}>
            <ellipse className="crust" rx={rx} ry={ry} />
            <path
              className="crust-line"
              d={`M ${-rx * 0.45} ${-ry * 0.62} Q ${-rx * 0.75} 0 ${-rx * 0.4} ${ry * 0.6}`}
            />
            <path className="crust-light" d={`M ${rx * 0.1} ${-ry * 0.7} Q ${rx * 0.42} 0 ${rx * 0.12} ${ry * 0.55}`} />
          </g>
        );
      })}
    </svg>
  );
}

export function PetitFour() {
  return (
    <svg className="art" viewBox="0 0 360 230" aria-hidden="true">
      <ellipse className="art-shade" cx="180" cy="200" rx="164" ry="16" />
      <g>
        <rect className="sponge" x="22" y="104" width="92" height="92" rx="8" />
        <rect className="cream" x="22" y="140" width="92" height="14" />
        <path
          className="glaze"
          d="M16 112 q0 -20 20 -20 h64 q20 0 20 20 v14 q-8 12 -17 0 q-9 14 -18 2 q-9 12 -18 0 q-9 14 -18 -2 q-9 12 -17 0 q-8 10 -16 0 Z"
        />
        <circle className="cherry" cx="68" cy="84" r="13" />
      </g>
      <g>
        <path className="crust" d="M130 142 h100 l-14 54 h-72 Z" />
        <path className="crust-line" d="M150 150 l6 40 M172 150 l2 40 M194 150 l-2 40 M214 150 l-7 40" />
        <ellipse className="cream" cx="180" cy="140" rx="54" ry="16" />
        <circle className="berry" cx="156" cy="128" r="17" />
        <circle className="berry" cx="204" cy="128" r="17" />
        <circle className="berry" cx="180" cy="118" r="19" />
      </g>
      <g>
        <ellipse className="cocoa" cx="294" cy="178" rx="46" ry="18" />
        <ellipse className="cream" cx="294" cy="162" rx="42" ry="14" />
        <path className="cocoa" d="M248 150 q0 -44 46 -44 t46 44 q0 12 -46 12 t-46 -12 Z" />
        <path className="art-light" d="M264 138 q6 -18 26 -20" />
      </g>
    </svg>
  );
}

export function Arrow() {
  return (
    <span className="relay" aria-hidden="true">
      {[0, 1].map((i) => (
        <svg key={i} viewBox="0 0 20 14">
          <path d="M1 7h16M12 2l5 5-5 5" />
        </svg>
      ))}
    </span>
  );
}
