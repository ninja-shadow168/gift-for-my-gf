// Construct once, then animate the stems, leaves and petal layers as groups.
function drawGarden(svg) {
  const colors = [
    ['#ffdaf1','#ff6998','#9b1146'],
    ['#ffa694','#e32948','#77072c'],
    ['#fff4e2','#ffacc6','#d33468']
  ];
  const paints = colors.map(([rim, mid, base], i) =>
    `<linearGradient id="petal${i}" x2=".18" y2="1">
      <stop stop-color="${rim}"/><stop offset=".3" stop-color="${mid}"/><stop offset="1" stop-color="${base}"/>
    </linearGradient>`).join('');
  const flowers = [[204,69,1.08,0],[99,108,.92,1],[314,95,.87,2],[57,188,.73,0],
    [356,181,.78,1],[258,150,1,1],[149,168,.88,2],[205,220,.77,0]];
  const markup = flowers.map(([x,y,size,c],i) => {
    const bend = 210+(x-210)*.52;
    const petals = [10,8,6,4].map((count, layer) => {
      const ring = Array.from({length:count},(_,j) =>
        `<path transform="rotate(${j*360/count})" d="M0 4C-7-5-36-32-16-46Q-9-53 0-50Q18-54 21-39C23-24 4-7 0 4" />`).join('');
      return `<g transform="rotate(${layer*23}) scale(${1-layer*.21})" fill="url(#petal${c})" stroke="${colors[c][0]}" stroke-width=".65"><g class="ring" style="--layer:${layer}">${ring}</g></g>`;
    }).join('');
    return `<g class="stem" style="--delay:${i*.27}s">
      <path class="stalk" pathLength="1" stroke="url(#green)" stroke-width="5" fill="none" d="M${bend} 316 Q${x} 234 ${x} ${y}"/>
      ${[1,-1].map((side,n)=>`<g transform="translate(${x+(bend-x)*.19} ${y+(300-y)*(.51+n*.15)}) scale(${side*size} ${size})"><use class="leaf" href="#leaf"/></g>`).join('')}
      <g transform="translate(${x} ${y}) rotate(${(x-200)/6}) scale(${size} ${size*.88})">
        <g class="bloom">${petals}<circle r="8" fill="#ffce71"/>${Array.from({length:10},(_,k)=>`<circle transform="rotate(${k*36})" cy="-9" r="2.5" fill="#ffe3a1"/>`).join('')}</g>
      </g></g>`;
  }).join('');
  svg.innerHTML = `<defs>${paints}
    <linearGradient id="green" x2=".4" y2="1"><stop stop-color="#97c58a"/><stop offset=".48" stop-color="#348268"/><stop offset="1" stop-color="#174c3c"/></linearGradient>
    <g id="leaf"><path fill="url(#green)" d="M-3 1Q0-32 53-40Q49-4-3 1"/><path d="M0 0Q20-19 48-36" fill="none" stroke="#bcea9e" stroke-width="1"/></g>
  </defs>${markup}`;
}