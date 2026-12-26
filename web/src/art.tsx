import { ReactNode, useId } from 'react';
import { brand } from './brand';
import { Texts } from './texts';

// The shop's gold box, seen from above. Used until the menu has photos. Colors come from site.css
export type CakeColor = keyof Texts['order']['colors'];

// Baking paper printed with the shop's name
function Paper({ children, lid }: { children: ReactNode; lid?: boolean }) {
  const id = useId();
  return (
    <>
      <pattern id={id} width="250" height="72" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
        <text className="print" x="8" y="26">
          {brand.name}
        </text>
        <text className="print" x="-117" y="62">
          {brand.name}
        </text>
        <text className="print" x="133" y="62">
          {brand.name}
        </text>
      </pattern>
      {lid && (
        <>
          <path className="box-lid" d="M52 -128 H548 L588 6 H12 Z" />
          <text className="box-name" x="300" y="-44" textAnchor="middle">
            {brand.name}
          </text>
        </>
      )}
      <rect className="box" width="600" height="600" rx={lid ? 10 : 0} />
      <rect className="box-inside" x="20" y="20" width="560" height="560" rx="4" />
      <rect className="paper" x="32" y="32" width="536" height="536" />
      <rect fill={`url(#${id})`} x="32" y="32" width="536" height="536" />
      {children}
    </>
  );
}

// Long names go on two lines, split at the space nearest to the middle
export function nameLines(name: string) {
  const text = name.trim();
  const spaces = [...text.matchAll(/\s+/g)].map((space) => space.index);
  if (text.length <= 10 || !spaces.length) return [text];
  const at = spaces.reduce((best, i) => (Math.abs(i - text.length / 2) < Math.abs(best - text.length / 2) ? i : best));
  return [text.slice(0, at).trim(), text.slice(at).trim()];
}

// Places on a circle around the middle of the box
const around = (count: number, radius: number) =>
  Array.from({ length: count }, (_, i) => {
    const angle = (i * 2 * Math.PI) / count;
    return { x: 300 + radius * Math.cos(angle), y: 300 + radius * Math.sin(angle), turn: (i * 360) / count };
  });

type CakeProps = { name: string; color?: CakeColor; label: string };

// An open box with a cake in it, and the name written on the cake
export function CakeBox({ name, color = 'raspberry', label }: CakeProps) {
  const lines = nameLines(name);
  const longest = Math.max(...lines.map((line) => line.length), 1);
  const size = Math.min(lines.length > 1 ? 82 : 116, 560 / longest);
  const first = 300 + size * 0.32 - ((lines.length - 1) * size * 1.1) / 2;
  return (
    <svg className={`cake-box cake-${color}`} viewBox="0 -130 600 734" role="img" aria-label={label}>
      <Paper lid>
        <circle className="shade" cx="308" cy="312" r="240" />
        <circle className="board" cx="300" cy="300" r="240" />
        <circle className="cake" cx="300" cy="300" r="222" />
        {around(30, 200).map(({ x, y, turn }) => (
          <g key={turn} transform={`translate(${x} ${y}) rotate(${turn + 70})`}>
            <ellipse className="cream" rx="27" ry="19" />
            <path className="cream-line" d="M-17 6 Q-2 -14 19 -4 M-9 12 Q4 -4 21 5" />
          </g>
        ))}
        {around(10, 163).map(({ x, y, turn }) => (
          <circle className="pearl" key={turn} cx={x} cy={y} r="5" />
        ))}
        {lines.map((line, i) => (
          <text key={i} className="piped" fontSize={size} x="300" y={first + i * size * 1.1} textAnchor="middle">
            {line}
          </text>
        ))}
      </Paper>
    </svg>
  );
}

// From tip to tip: place, size and turn of each fold
const folds = [
  [58, 176, 26, 34, -58],
  [302, 176, 26, 34, 58],
  [82, 128, 38, 50, -40],
  [278, 128, 38, 50, 40],
  [124, 92, 48, 60, -20],
  [236, 92, 48, 60, 20],
  [180, 78, 54, 66, 0],
];

function Croissant({ at }: { at: string }) {
  return (
    <g transform={at}>
      {folds.map(([x, y, rx, ry, turn]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${turn})`}>
          <ellipse className="crust-dark" rx={rx} ry={ry} />
          <ellipse className="crust" rx={rx * 0.82} ry={ry * 0.94} />
          <ellipse className="crust-light" rx={rx * 0.3} ry={ry * 0.7} />
        </g>
      ))}
    </g>
  );
}

function PetitFour({ kind }: { kind: number }) {
  if (kind === 0)
    return (
      <>
        <rect className="cake cake-raspberry" x="-58" y="-58" width="116" height="116" rx="12" />
        <path className="stripe" d="M-58 -12 L-12 -58 M-58 30 L30 -58 M-44 58 L58 -44 M0 58 L58 0" />
      </>
    );
  if (kind === 1)
    return (
      <>
        <circle className="crust-dark" r="62" />
        <circle className="crust" r="54" />
        <circle className="cream" r="44" />
        {[0, 120, 240].map((turn) => (
          <circle key={turn} className="berry" r="17" cy="-19" transform={`rotate(${turn})`} />
        ))}
      </>
    );
  return (
    <>
      <circle className="cake cake-cocoa" r="60" />
      <circle className="ring" r="40" />
      <circle className="pearl" r="9" />
    </>
  );
}

// The inside of a box, for one group of the menu
export function OpenBox({ group }: { group: 'CAKE' | 'CROISSANT' | 'PETIT_FOUR' }) {
  return (
    <svg className="open-box" viewBox="0 0 600 600" aria-hidden="true">
      <Paper>
        {group === 'CROISSANT' && (
          <>
            <Croissant at="translate(70 56) rotate(-8 180 120) scale(1.12)" />
            <Croissant at="translate(150 300) rotate(10 180 120) scale(1.12)" />
          </>
        )}
        {group === 'PETIT_FOUR' &&
          Array.from({ length: 9 }, (_, i) => (
            <g key={i} transform={`translate(${140 + (i % 3) * 160} ${140 + Math.floor(i / 3) * 160})`}>
              <PetitFour kind={(i + Math.floor(i / 3)) % 3} />
            </g>
          ))}
        {group === 'CAKE' && (
          <>
            <circle className="board" cx="300" cy="300" r="240" />
            <circle className="cake cake-butter" cx="300" cy="300" r="222" />
            {around(24, 192).map(({ x, y, turn }) => (
              <circle className="cream" key={turn} cx={x} cy={y} r="24" />
            ))}
            {around(12, 110).map(({ x, y, turn }) => (
              <circle className="berry red" key={turn} cx={x} cy={y} r="25" />
            ))}
            {around(5, 45).map(({ x, y, turn }) => (
              <circle className="berry" key={turn} cx={x} cy={y} r="21" />
            ))}
          </>
        )}
      </Paper>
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
