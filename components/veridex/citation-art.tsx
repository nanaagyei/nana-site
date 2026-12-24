/** Veridex's picture: an answer's citations traced back to passages, one of them leading nowhere. */
export function CitationArt() {
  const links = [
    { from: 118, to: 96, ok: true },
    { from: 200, to: 200, ok: true },
    { from: 282, to: 356, ok: false },
  ];
  return (
    <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" role="img" aria-label="Diagram: two citations lead to real passages, the third leads to none">
      <rect width="800" height="450" fill="var(--sunk)" />
      {[118, 200, 282].map((y, i) => (
        <g key={y}>
          <rect x="70" y={y - 24} width={[190, 220, 160][i]} height="13" rx="6.5" fill="var(--ink)" opacity=".9" />
          <rect x="70" y={y} width={[150, 120, 190][i]} height="13" rx="6.5" fill="var(--ink)" opacity=".5" />
          <circle cx="322" cy={y - 5} r="11" fill={i === 2 ? "var(--danger)" : "var(--signal)"} />
        </g>
      ))}
      {links.map(({ from, to, ok }) => (
        <path
          key={from}
          d={`M334 ${from - 5} C 430 ${from - 5}, 420 ${to}, 512 ${to}`}
          fill="none"
          stroke={ok ? "var(--signal)" : "var(--danger)"}
          strokeWidth="3"
          strokeDasharray={ok ? undefined : "3 11"}
          strokeLinecap="round"
        />
      ))}
      {[96, 200].map((y) => (
        <g key={y}>
          <rect x="514" y={y - 42} width="222" height="84" rx="6" fill="var(--ink)" />
          {[170, 140, 96].map((w, i) => (
            <rect key={w} x="536" y={y - 22 + i * 18} width={w} height="9" rx="4.5" fill="var(--ground)" opacity={i ? 0.35 : 0.9} />
          ))}
        </g>
      ))}
      <rect x="514" y="314" width="222" height="84" rx="6" fill="none" stroke="var(--danger)" strokeWidth="3" strokeDasharray="3 11" strokeLinecap="round" />
      <path d="M611 342l28 28M639 342l-28 28" stroke="var(--danger)" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
