import type { Terrain } from "@/lib/terrain";

/* Flat illustrations in brand colours. Each is drawn in a 1200 x 540 or 300 x 540 box. */
const c = { sky: "#a9d3f7", far: "#6fa9dc", mid: "#1c6a50", near: "#0c3b2e", ink: "#082a20", nimbu: "#e3f04b", rani: "#d4106c", chalk: "#f7f7f2", sand: "#f2c28b", dune: "#e39a63" };

const Pine = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0-140l-38 60h20l-34 56h24L-50 0H50L28-24h24L18-80h20z" fill={c.ink} />
);

export function Landscape() {
  return (
    <>
      <rect width="1200" height="540" fill={c.sky} />
      <g transform="translate(0 74)">
      <circle cx="724" cy="170" r="88" fill={c.nimbu} />
      <path d="M40 60q30-34 66-8 40-20 60 14H32zM940 96q34-40 74-10 46-18 62 18H930z" fill={c.chalk} />
      <path d="M0 330L170 150 300 270 470 90 660 300 820 180 1010 320 1200 160V540H0z" fill={c.far} />
      <path d="M470 90L560 190 500 178 455 215 415 148zM170 150L232 208 180 200 128 194z" fill={c.chalk} />
      <path d="M470 90l190 210-90 40-60-150z" fill={c.near} opacity=".12" />
      </g>
      <path d="M0 380Q220 270 460 370T900 340T1200 370V540H0z" fill={c.mid} />
      <path d="M0 460Q300 370 620 440T1200 420V540H0z" fill={c.near} />
      <path d="M560 540Q640 470 820 455T960 400Q900 380 860 372L872 368Q960 382 1000 402 980 462 850 476 740 492 720 540z" fill={c.chalk} />
      <g fill={c.chalk}><path d="M330 372h44v26h-44z" /><path d="M396 366h34v30h-34z" /></g>
      <path d="M322 374l30-24 30 24zM390 368l23-20 23 20z" fill={c.rani} />
      <path d="M346 384h10v14h-10zM408 380h9v16h-9z" fill={c.near} />
      <g transform="translate(772 412)">
        <rect width="92" height="44" rx="7" fill={c.rani} />
        <path d="M14-10h50v10H14z" fill={c.nimbu} />
        <path d="M8 8h18v14H8zM32 8h18v14H32zM56 8h28v14H56z" fill={c.chalk} />
        <path d="M0 30h92v5H0z" fill={c.nimbu} />
        <circle cx="20" cy="45" r="9" fill={c.ink} /><circle cx="70" cy="45" r="9" fill={c.ink} />
      </g>
      <Pine x={120} y={548} /><Pine x={215} y={548} s={0.7} /><Pine x={1060} y={548} s={1.05} /><Pine x={1150} y={548} s={0.7} />
      <Pine x={560} y={470} s={0.4} /><Pine x={520} y={462} s={0.3} />
    </>
  );
}

export function TerrainScene({ id }: { id: Terrain }) {
  switch (id) {
    case "hills":
      return (
        <>
          <rect width="300" height="540" fill={c.sky} /><circle cx="204" cy="120" r="40" fill={c.chalk} />
          <path d="M-20 340L110 130 220 290 320 200V540H-20z" fill={c.far} /><path d="M110 130l52 76-34-8-30 26-24-36z" fill={c.chalk} />
          <path d="M0 380Q120 290 300 370V540H0z" fill={c.mid} /><path d="M0 460Q160 400 300 450V540H0z" fill={c.near} />
          <Pine x={60} y={545} s={0.9} /><Pine x={236} y={545} s={1.1} />
        </>
      );
    case "coast":
      return (
        <>
          <rect width="300" height="540" fill={c.chalk} /><circle cx="110" cy="230" r="62" fill={c.rani} />
          <path d="M0 260H300V540H0z" fill={c.far} /><path d="M66 282h88v7H66zM80 304h60v7H80zM92 326h36v7H92z" fill={c.rani} />
          <path d="M0 420Q90 380 170 416T300 400V540H0z" fill={c.chalk} /><path d="M0 446Q90 406 170 442T300 426V540H0z" fill={c.sand} />
          <path d="M236 540Q214 380 252 214l12 2Q232 390 258 540z" fill={c.near} />
          <path d="M256 214q-70-50-116 14 60-20 116-14zM256 214q-44-78-104-60 66 14 104 60zM256 214q10-80 70-84-40 32-70 84zM256 214q60-30 84 32-40-32-84-32z" fill={c.mid} />
        </>
      );
    case "desert":
      return (
        <>
          <rect width="300" height="540" fill={c.rani} /><circle cx="196" cy="120" r="40" fill={c.chalk} />
          <path d="M0 330Q110 230 210 300T300 280V540H0z" fill={c.dune} /><path d="M0 330Q110 230 170 276 110 330 130 540H0z" fill={c.sand} />
          <path d="M0 460Q150 380 300 450V540H0z" fill={c.near} />
          <path d="M150 424l52-72 52 72z" fill={c.nimbu} /><path d="M202 352l16 72h-32z" fill={c.near} />
          <path d="M202 352v-22h22l-7 7 7 7h-22" fill={c.chalk} />
        </>
      );
    case "river":
      return (
        <>
          <rect width="300" height="540" fill={c.mid} /><circle cx="150" cy="110" r="46" fill={c.nimbu} />
          <path d="M0 190Q60 120 130 180L120 330H0zM300 170Q220 120 180 190L186 330H300z" fill={c.near} />
          <path d="M136 210h30q-6 70 40 120T190 540H40Q60 420 116 340 146 290 136 210z" fill={c.sky} />
          <path d="M92 430h74v7H92zM112 460h40v7h-40zM140 330h34v6h-34z" fill={c.chalk} />
          <path d="M104 392h92q-10 26-30 26h-34q-20 0-28-26z" fill={c.rani} /><circle cx="150" cy="362" r="11" fill={c.ink} /><path d="M138 392q0-18 12-18t12 18z" fill={c.chalk} />
          <Pine x={34} y={540} s={1.1} /><Pine x={262} y={545} s={1.3} />
        </>
      );
  }
}

const Person = ({ x, y = 372, top, skin, hair, bun }: { x: number; y?: number; top: string; skin: string; hair: string; bun?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    {bun && <circle cx="0" cy="-122" r="13" fill={hair} />}
    <path d="M-42 0q-2-62 42-62T42 0z" fill={top} />
    <path d="M-9-72h18v16q-9 9-18 0z" fill={skin} />
    <circle cx="0" cy="-88" r="24" fill={skin} />
    <path d="M-26-86q-2-32 26-32t26 32q-10-16-22-17-14 12-30 17z" fill={hair} />
  </g>
);
const Cup = ({ x, fill }: { x: number; fill: string }) => <path d={`M${x} 350h22l-3 24h-16z`} fill={fill} />;
const s = { a: "#8a4b2d", b: "#c98a5b", c: "#5c3322", d: "#e6b48c" };
const h = { a: "#1b1210", b: "#3a2018" };

/** One long table, seen at four times of day. */
export function TableScene({ i }: { i: number }) {
  const wall = [c.sky, c.nimbu, c.rani, c.ink][i];
  const glass = [c.nimbu, c.sky, "#f28fb5", "#1d5b49"][i];
  const table = [c.rani, c.mid, c.nimbu, c.rani][i];
  return (
    <>
      <rect width="300" height="540" fill={wall} />
      <path d="M70 60h160v150H70z" fill={glass} />
      {i === 0 && <><circle cx="150" cy="180" r="34" fill={c.chalk} /><path d="M70 176q80-30 160 6v28H70z" fill={c.mid} /></>}
      {i === 1 && <path d="M70 190l50-60 36 40 34-30 40 46v24H70z" fill={c.mid} />}
      {i === 2 && <path d="M70 170q80-40 160 0v40H70z" fill={c.near} />}
      {i === 3 && <><circle cx="194" cy="98" r="16" fill={c.chalk} /><path d="M70 180q80-24 160 4v26H70z" fill={c.ink} /></>}
      <path d="M62 52h176v166H62zM70 60v150h76V60zM154 60v150h76V60z" fillRule="evenodd" fill={c.chalk} />
      {i === 0 && <><Person x={150} top={c.near} skin={s.a} hair={h.a} bun /><Cup x={206} fill={c.chalk} /></>}
      {i === 1 && <><Person x={88} top={c.chalk} skin={s.b} hair={h.b} /><Person x={212} top={c.rani} skin={s.c} hair={h.a} /><path d="M112 352l38-8 38 8v20l-38-6-38 6z" fill={c.sky} /></>}
      {i === 2 && (
        <>
          <Person x={150} y={350} top={c.sky} skin={s.d} hair={h.b} bun /><Person x={62} top={c.near} skin={s.a} hair={h.a} /><Person x={238} top={c.chalk} skin={s.b} hair={h.a} />
          <path d="M120 338h60v28q-30 14-60 0z" fill={c.near} /><path d="M114 332h72v8h-72z" fill={c.ink} />
        </>
      )}
      {i === 3 && (
        <>
          <circle cx="150" cy="300" r="118" fill={c.nimbu} opacity=".13" />
          <Person x={92} top={c.rani} skin={s.c} hair={h.a} bun /><Person x={214} top={c.sky} skin={s.b} hair={h.b} />
          <g transform="rotate(-24 214 350)"><path d="M206 344h84v9h-84z" fill={c.ink} /><ellipse cx="200" cy="349" rx="30" ry="24" fill={c.dune} /><circle cx="206" cy="349" r="8" fill={c.ink} /></g>
          <Cup x={138} fill={c.nimbu} />
        </>
      )}
      <path d="M-4 372h308v26H-4z" fill={table} /><path d="M-4 398h308v10H-4z" fill={c.ink} opacity=".25" />
      <path d="M34 408h18v132H34zM248 408h18v132h-18z" fill={table} />
      <path d="M0 500h300v40H0z" fill={i === 3 ? c.near : c.ink} opacity={i === 3 ? 1 : 0.18} />
    </>
  );
}
