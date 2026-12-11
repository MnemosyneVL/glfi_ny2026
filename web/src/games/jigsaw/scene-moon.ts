// Day 11 picture: a moonlit winter scene, 1000 x 1000 units.
// Every 250 x 250 cell carries its own landmark (see design/puzzles/day11-jigsaw.md, section 6).

// Deterministic star scatter (seeded LCG), kept away from the moon and the hills.
function scatterStars(): string {
  let s = 20261211;
  const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const out: string[] = [];
  let tries = 0;
  while (out.length < 34 && tries < 2000) {
    tries++;
    const x = rnd() * 1000;
    const y = rnd() * 600;
    const dm = Math.hypot(x - 520, y - 400);
    if (dm < 250) continue; // moon and its bright glow
    if (x < 260 && y < 150) continue; // keep the big-star cluster distinct
    if (x > 790 && y < 230) continue; // keep the constellation clean
    if (x > 760 && y > 270 && y < 470) continue; // shooting star area
    if (x < 250 && y > 300 && y < 400) continue; // cloud
    if (x > 600 && x < 700 && y < 160) continue; // planet
    const k = rnd();
    const r = k < 0.6 ? 1.6 : k < 0.9 ? 2.6 : 3.6;
    const fill = rnd() < 0.18 ? '#F2C14E' : '#F4F6FB';
    const op = (0.55 + rnd() * 0.45).toFixed(2);
    out.push(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r}" fill="${fill}" opacity="${op}"/>`);
  }
  return out.join('');
}

// A four-pointed sparkle.
function sparkle(x: number, y: number, r: number, fill: string): string {
  const w = r * 0.28;
  return `<path d="M${x} ${y - r} Q${x + w} ${y - w} ${x + r} ${y} Q${x + w} ${y + w} ${x} ${y + r} Q${x - w} ${y + w} ${x - r} ${y} Q${x - w} ${y - w} ${x} ${y - r}Z" fill="${fill}"/>`;
}

function pine(x: number, base: number, h: number, w: number): string {
  // A tall pine: trunk plus three stacked tiers with snow caps.
  const top = base - h;
  const trunk = `<rect x="${x - w * 0.07}" y="${base - h * 0.22}" width="${w * 0.14}" height="${h * 0.22}" fill="#4A3426"/>`;
  let tiers = '';
  const t = [
    { y0: top, y1: top + h * 0.38, hw: w * 0.26 },
    { y0: top + h * 0.2, y1: top + h * 0.6, hw: w * 0.38 },
    { y0: top + h * 0.42, y1: top + h * 0.82, hw: w * 0.5 },
  ];
  for (const tier of t) {
    tiers += `<path d="M${x} ${tier.y0} L${x + tier.hw} ${tier.y1} L${x - tier.hw} ${tier.y1}Z" fill="#1E4D4A"/>`;
    // moon-side (left) highlight
    tiers += `<path d="M${x} ${tier.y0} L${x - tier.hw} ${tier.y1} L${x - tier.hw * 0.35} ${tier.y1}Z" fill="#2B6460"/>`;
    // snow on the tier edges
    tiers += `<path d="M${x - tier.hw} ${tier.y1} Q${x} ${tier.y1 - 14} ${x + tier.hw} ${tier.y1} Q${x} ${tier.y1 - 4} ${x - tier.hw} ${tier.y1}Z" fill="#E6EDFA"/>`;
  }
  const cap = `<path d="M${x} ${top - 2} L${x + w * 0.12} ${top + h * 0.1} Q${x} ${top + h * 0.07} ${x - w * 0.12} ${top + h * 0.1}Z" fill="#F4F6FB"/>`;
  return trunk + tiers + cap;
}

function tinyPine(x: number, base: number, h: number): string {
  return `<path d="M${x} ${base - h} L${x + h * 0.32} ${base} L${x - h * 0.32} ${base}Z" fill="#4E5F96"/>`;
}

function footprints(): string {
  // From the cabin door (about 230, 905) toward Pip (about 610, 745).
  const pts: string[] = [];
  const x0 = 235, y0 = 905, x1 = 585, y1 = 770;
  const n = 11;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const x = x0 + (x1 - x0) * t + Math.sin(t * 6) * 10;
    const y = y0 + (y1 - y0) * t;
    const side = i % 2 === 0 ? -7 : 7;
    const sc = 1 - t * 0.35;
    pts.push(`<ellipse cx="${(x).toFixed(1)}" cy="${(y + side).toFixed(1)}" rx="${(9 * sc).toFixed(1)}" ry="${(5 * sc).toFixed(1)}" fill="#A9B8DC" transform="rotate(-20 ${x.toFixed(1)} ${(y + side).toFixed(1)})"/>`);
  }
  return pts.join('');
}

export const sceneMoonSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0B1026"/>
    <stop offset="0.38" stop-color="#1B2A5E"/>
    <stop offset="0.64" stop-color="#34457F"/>
    <stop offset="1" stop-color="#34457F"/>
  </linearGradient>
  <radialGradient id="glow" cx="520" cy="400" r="380" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#FFE9A8" stop-opacity="0.35"/>
    <stop offset="0.55" stop-color="#FFE9A8" stop-opacity="0.16"/>
    <stop offset="0.8" stop-color="#FFE9A8" stop-opacity="0.07"/>
    <stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="aurora" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#3DD6C4" stop-opacity="0.75"/>
    <stop offset="0.55" stop-color="#6FA3F0" stop-opacity="0.6"/>
    <stop offset="1" stop-color="#9B6BFF" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="auroraV" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/>
    <stop offset="0.5" stop-color="#fff" stop-opacity="1"/>
    <stop offset="1" stop-color="#fff" stop-opacity="0.2"/>
  </linearGradient>
  <mask id="auroraMask"><rect width="1000" height="1000" fill="url(#auroraV)"/></mask>
  <filter id="soft" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="softer" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
  <linearGradient id="farHill" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#8FA3D1"/><stop offset="0.5" stop-color="#9DB0DB"/><stop offset="1" stop-color="#8396C6"/>
  </linearGradient>
  <linearGradient id="midHill" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#B8C7E8"/><stop offset="0.55" stop-color="#C7D4EF"/><stop offset="1" stop-color="#AABAE0"/>
  </linearGradient>
  <linearGradient id="nearHill" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#E6EDFA"/><stop offset="0.5" stop-color="#F0F4FC"/><stop offset="1" stop-color="#DCE4F6"/>
  </linearGradient>
  <linearGradient id="tail" x1="0" y1="1" x2="1" y2="0">
    <stop offset="0" stop-color="#FFF6D8" stop-opacity="1"/>
    <stop offset="1" stop-color="#FFF6D8" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="warm" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#FF9F45" stop-opacity="0.55"/>
    <stop offset="1" stop-color="#FF9F45" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="lanternGlow" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#F2C14E" stop-opacity="0.85"/>
    <stop offset="0.4" stop-color="#FF9F45" stop-opacity="0.35"/>
    <stop offset="1" stop-color="#FF9F45" stop-opacity="0"/>
  </radialGradient>
  <clipPath id="moonCut"><path d="M0 0H1000V1000H0Z M610 165 A185 185 0 1 0 610.01 165Z" clip-rule="evenodd"/></clipPath>
</defs>

<!-- sky -->
<rect width="1000" height="1000" fill="url(#sky)"/>

<!-- (1,1)-(2,1) aurora ribbon, teal to violet -->
<g mask="url(#auroraMask)" filter="url(#soft)">
  <path d="M-20 175 C 80 120, 160 230, 260 150 S 420 60, 520 95 L 520 140 C 420 115, 340 200, 260 215 S 80 200, -20 250Z" fill="url(#aurora)"/>
  <path d="M-20 200 C 90 160, 170 250, 270 185 S 410 110, 500 125" fill="none" stroke="#B9FFF2" stroke-opacity="0.35" stroke-width="4"/>
</g>
<g opacity="0.35" filter="url(#softer)">
  <path d="M10 160 L 20 90 M60 150 L 72 70 M120 175 L 130 95 M190 185 L 196 110 M260 160 L 262 80 M330 120 L 334 45 M400 100 L 400 30" stroke="#3DD6C4" stroke-width="10"/>
</g>

<!-- scattered background stars -->
<g>${scatterStars()}</g>

<!-- (1,1) cluster of three large stars -->
<g>
  ${sparkle(70, 62, 26, '#F4F6FB')}
  ${sparkle(150, 38, 20, '#F2C14E')}
  ${sparkle(118, 108, 16, '#F4F6FB')}
</g>

<!-- moon glow -->
<circle cx="520" cy="400" r="380" fill="url(#glow)"/>

<!-- (3,1) small ringed planet -->
<g transform="rotate(-18 655 105)">
  <ellipse cx="655" cy="105" rx="44" ry="11" fill="none" stroke="#E8D5FF" stroke-width="4" opacity="0.9"/>
  <circle cx="655" cy="105" r="22" fill="#C98BC0"/>
  <path d="M633 105 A22 22 0 0 0 677 105 Z" fill="#A86FA4"/>
  <path d="M611 105 A44 11 0 0 0 699 105" fill="none" stroke="#E8D5FF" stroke-width="4" opacity="0.9"/>
</g>

<!-- (4,1) candy cane constellation -->
<g stroke="#F2C14E" stroke-opacity="0.6" stroke-width="2.5" fill="none">
  <polyline points="845,222 845,172 847,122 862,80 893,62 925,72 938,104"/>
</g>
<g>
  ${sparkle(845, 222, 11, '#F2C14E')}${sparkle(845, 172, 9, '#F4F6FB')}${sparkle(847, 122, 10, '#F4F6FB')}
  ${sparkle(862, 80, 9, '#F2C14E')}${sparkle(893, 62, 11, '#F4F6FB')}${sparkle(925, 72, 9, '#F4F6FB')}${sparkle(938, 104, 10, '#F2C14E')}
</g>

<!-- (1,2) long wispy cloud, lit from the right -->
<g opacity="0.8">
  <path d="M8 372 C 30 352, 70 356, 92 348 C 118 330, 160 334, 178 346 C 200 336, 236 344, 244 362 C 246 374, 226 380, 200 378 L 30 384 C 12 384, 2 380, 8 372Z" fill="#5C6BA6"/>
  <path d="M120 344 C 150 330, 170 336, 180 348 C 202 338, 234 346, 242 362 C 230 352, 206 350, 186 360 C 168 350, 140 346, 120 344Z" fill="#AEB9E3"/>
  <path d="M30 395 C 70 388, 140 392, 200 392 C 220 394, 232 400, 226 404 C 160 404, 80 404, 30 395Z" fill="#6E7DB8" opacity="0.8"/>
  <path d="M190 392 C 212 392, 228 398, 226 404 C 214 400, 204 398, 190 392Z" fill="#B4C0EA"/>
</g>

<!-- (4,2) shooting star travelling down-left -->
<g>
  <path d="M808 440 L 975 300 L 980 308 L 814 446 Z" fill="url(#tail)" opacity="0.9"/>
  <path d="M812 436 L 950 330" stroke="#FFF6D8" stroke-width="2" opacity="0.7"/>
  ${sparkle(808, 444, 16, '#FFF6D8')}
</g>

<!-- the moon: outer circle minus the cut circle -->
<g clip-path="url(#moonCut)">
  <circle cx="520" cy="400" r="210" fill="#FFE9A8"/>
  <!-- slightly lighter rim on the lit (left) side -->
  <path d="M520 190 A210 210 0 0 0 520 610 A200 205 0 0 1 520 190Z" fill="#FFF6D2"/>
  <!-- a few soft craters on the body -->
  <circle cx="395" cy="430" r="18" fill="#F2D98E" opacity="0.7"/>
  <circle cx="430" cy="520" r="12" fill="#F2D98E" opacity="0.7"/>
  <circle cx="380" cy="350" r="9" fill="#F2D98E" opacity="0.7"/>
</g>

<!-- (3,2) two tiny stars in the hollow of the crescent -->
${sparkle(585, 322, 10, '#F4F6FB')}
${sparkle(655, 405, 8, '#F2C14E')}

<!-- far hill, crest 640-700 -->
<path d="M0 690 C 120 650, 220 640, 330 668 C 440 696, 520 660, 640 650 C 760 640, 880 672, 1000 660 L1000 1000 L0 1000Z" fill="url(#farHill)"/>

<!-- (2,3) distant tiny pines on the horizon -->
<g>
  ${tinyPine(268, 664, 26)}${tinyPine(290, 666, 34)}${tinyPine(312, 670, 22)}${tinyPine(352, 680, 30)}
  ${tinyPine(380, 684, 24)}${tinyPine(420, 688, 36)}${tinyPine(447, 685, 26)}${tinyPine(470, 680, 30)}
</g>

<!-- middle hill, crest 720-780 -->
<path d="M0 790 C 140 760, 260 790, 400 770 C 500 756, 560 730, 640 734 C 740 740, 860 772, 1000 760 L1000 1000 L0 1000Z" fill="url(#midHill)"/>

<!-- (1,3) chimney smoke curling upward -->
<g fill="#C9D3EE">
  <circle cx="150" cy="742" r="11" opacity="0.55"/>
  <circle cx="140" cy="712" r="14" opacity="0.5"/>
  <circle cx="150" cy="678" r="17" opacity="0.45"/>
  <circle cx="132" cy="642" r="20" opacity="0.4"/>
  <circle cx="110" cy="606" r="22" opacity="0.33"/>
  <circle cx="122" cy="566" r="24" opacity="0.25"/>
  <circle cx="150" cy="530" r="22" opacity="0.18"/>
</g>

<!-- near hill, from 820 down -->
<path d="M0 840 C 160 815, 320 830, 470 822 C 620 812, 800 835, 1000 828 L1000 1000 L0 1000Z" fill="url(#nearHill)"/>

<!-- (4,3)-(4,4) three tall snow-capped pines -->
<g>
  ${pine(845, 965, 410, 150)}
  ${pine(935, 990, 450, 160)}
  ${pine(785, 1000, 330, 120)}
</g>

<!-- (4,4) snowdrift with a lost striped scarf -->
<g>
  <path d="M760 1000 C 790 950, 860 935, 920 948 C 960 956, 990 970, 1000 980 L1000 1000Z" fill="#F4F6FB"/>
  <path d="M800 958 C 830 950, 860 962, 890 952 L 894 962 C 864 972, 832 962, 804 968Z" fill="#E5484D"/>
  <path d="M818 954 L 822 966 M842 956 L 846 967 M866 958 L 870 968" stroke="#F4F6FB" stroke-width="4"/>
  <path d="M890 952 L 905 985 L 895 987 L 884 960Z" fill="#E5484D"/>
  <path d="M893 966 L 901 964 M897 976 L 904 974" stroke="#F4F6FB" stroke-width="3"/>
  <path d="M898 987 L 896 995 M902 986 L 903 994 M906 985 L 909 992" stroke="#E5484D" stroke-width="2"/>
</g>

<!-- (1,4) log cabin with snowy roof and a warm window -->
<g>
  <ellipse cx="140" cy="935" rx="120" ry="28" fill="url(#warm)"/>
  <rect x="148" y="772" width="26" height="60" fill="#5A3A2A"/>
  <rect x="144" y="766" width="34" height="12" fill="#F4F6FB"/>
  <rect x="50" y="840" width="180" height="85" fill="#7A4E33"/>
  <g stroke="#5A3A2A" stroke-width="3">
    <line x1="50" y1="857" x2="230" y2="857"/><line x1="50" y1="874" x2="230" y2="874"/>
    <line x1="50" y1="891" x2="230" y2="891"/><line x1="50" y1="908" x2="230" y2="908"/>
  </g>
  <path d="M30 848 L 140 780 L 250 848 L 236 856 L 140 796 L 44 856Z" fill="#F4F6FB"/>
  <path d="M44 856 L 140 796 L 236 856 Z" fill="#7A4E33"/>
  <rect x="80" y="862" width="40" height="34" fill="#FF9F45"/>
  <rect x="84" y="866" width="32" height="26" fill="#F2C14E"/>
  <path d="M100 862 V 896 M80 879 H 120" stroke="#5A3A2A" stroke-width="4"/>
  <rect x="168" y="868" width="34" height="57" fill="#4A3426"/>
  <circle cx="196" cy="898" r="2.5" fill="#F2C14E"/>
  <path d="M40 925 C 90 915, 190 915, 240 925 L 240 932 L 40 932Z" fill="#F4F6FB"/>
</g>

<!-- (2,4) footprints from the cabin toward Pip -->
<g>${footprints()}</g>

<!-- (3,4) small wooden sled with a red ribbon -->
<g>
  <path d="M585 925 L 715 925 C 735 925, 740 910, 728 904" fill="none" stroke="#7A4E33" stroke-width="4" stroke-linecap="round"/>
  <rect x="595" y="890" width="115" height="16" rx="4" fill="#A0673A"/>
  <rect x="595" y="890" width="115" height="5" rx="2" fill="#C48552"/>
  <path d="M612 906 L 612 925 M690 906 L 690 925" stroke="#7A4E33" stroke-width="4"/>
  <path d="M640 890 L 640 906" stroke="#E5484D" stroke-width="6"/>
  <path d="M640 888 C 622 872, 616 892, 640 890 C 664 872, 662 894, 640 890Z" fill="#E5484D"/>
  <path d="M640 891 L 630 910 M640 891 L 650 910" stroke="#E5484D" stroke-width="4"/>
</g>

<!-- (3,3) Pip on the middle hill, looking up at the moon, holding a lantern -->
<g>
  <circle cx="660" cy="712" r="34" fill="url(#lanternGlow)"/>
  <ellipse cx="612" cy="738" rx="24" ry="6" fill="#9AA9D3" opacity="0.6"/>
  <ellipse cx="600" cy="737" rx="8" ry="4" fill="#FF9F45"/>
  <ellipse cx="620" cy="737" rx="8" ry="4" fill="#FF9F45"/>
  <ellipse cx="610" cy="708" rx="22" ry="28" fill="#1B2140"/>
  <ellipse cx="606" cy="712" rx="14" ry="21" fill="#F4F6FB"/>
  <circle cx="604" cy="680" r="17" fill="#1B2140"/>
  <ellipse cx="598" cy="676" rx="10" ry="9" fill="#F4F6FB"/>
  <circle cx="595" cy="672" r="3" fill="#0B1026"/>
  <circle cx="594" cy="671" r="1" fill="#FFFFFF"/>
  <path d="M588 680 L 576 672 L 590 676Z" fill="#FF9F45"/>
  <circle cx="601" cy="683" r="2.5" fill="#FF9FB0"/>
  <path d="M596 694 L 604 698 L 596 702Z M612 694 L 604 698 L 612 702Z" fill="#E5484D"/>
  <circle cx="604" cy="698" r="2.5" fill="#E5484D"/>
  <path d="M590 700 C 580 712, 582 724, 588 728" stroke="#1B2140" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M628 700 C 642 704, 652 704, 656 698" stroke="#1B2140" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M658 694 L 658 700" stroke="#4A3426" stroke-width="2"/>
  <rect x="651" y="700" width="14" height="20" rx="3" fill="#4A3426"/>
  <rect x="654" y="703" width="8" height="14" rx="2" fill="#F2C14E"/>
  <rect x="656" y="706" width="4" height="8" rx="1" fill="#FFF6D8"/>
</g>
</svg>`;
