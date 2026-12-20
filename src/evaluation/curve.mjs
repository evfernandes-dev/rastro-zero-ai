export function trainingCurve({ history, protocol }) {
  const high = Math.max(1, ...history.map(row => row.top));
  const ceiling = 50000 * Math.ceil(high / 50000);
  const x = i => 74 + 626 * i / Math.max(1, history.length - 1);
  const y = score => 224 - 158 * score / ceiling;
  const ticks = [0, 1, 2, 3].map(i => Math.round(ceiling * i / 3));
  const grid = ticks.map(score => `<path d="M74 ${y(score)}H700" stroke="#35414b"/>
    <text x="62" y="${y(score) + 4}" text-anchor="end">${Math.round(score / 1000)}k</text>`).join('\n');
  const labels = history.map(({ generation }, i) =>
    i === 0 || generation % 5 === 0
      ? `<text x="${x(i)}" y="248" text-anchor="middle">${generation}</text>` : '').join('');
  const line = (key, color) => {
    const points = history.map((row, i) => `${x(i).toFixed(1)},${y(row[key]).toFixed(1)}`).join(' ');
    const end = history.at(-1)[key];
    return `<polyline fill="none" stroke="${color}" stroke-width="3" points="${points}"/>
    <circle cx="700" cy="${y(end)}" r="4" fill="${color}"/>`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 280" role="img" aria-labelledby="title desc">
  <title id="title">Mean training score by generation</title>
  <desc id="desc">The population mean went from ${history[0].average} to ${history.at(-1).average} points.</desc>
  <rect width="760" height="280" rx="14" fill="#111b25"/>
  <g font-family="monospace" font-size="14" fill="#bbc8d4">
    <text x="30" y="34" font-weight="bold" fill="#f5fbff">TRAINING / MEAN SCORE</text>
    <text x="483" y="34" fill="#77e7ce">All ${protocol.population} pilots</text>
    <text x="635" y="34" fill="#ffb76c">Top ${protocol.keep}</text>
    ${grid}
    ${labels}
    <text x="387" y="267" text-anchor="middle">Generation</text>
    ${line('top', '#ffb76c')}
    ${line('average', '#77e7ce')}
  </g>
</svg>
`;
}
