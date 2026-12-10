/**
 * Bespoke editorial-grade SVG illustration library for all 25 QuickCard occasions.
 * Each occasion renders unmistakable, layered thematic motifs (balloons & cake for Birthday,
 * velvet red roses & gifts for Wedding/Valentine's, glowing brass lanterns for Eid/Ramadan,
 * oil diyas & rangoli for Diwali, pine & ornaments for Christmas, etc.) that compose cleanly
 * as either decorative framing around photo windows or full centerpiece illustrations.
 */

function balloon(cx, cy, rx, ry, color, highlight, stringLen = 150) {
  return `
    <g>
      <path d="M ${cx} ${cy + ry + 6} Q ${cx - 14} ${cy + ry + stringLen * 0.45} ${cx + 8} ${cy + ry + stringLen * 0.75} T ${cx - 6} ${cy + ry + stringLen}"
        fill="none" stroke="#D8B362" stroke-width="2.2" opacity="0.85"/>
      <polygon points="${cx - 6},${cy + ry + 6} ${cx + 6},${cy + ry + 6} ${cx},${cy + ry - 2}" fill="${color}"/>
      <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${color}"/>
      <ellipse cx="${cx - rx * 0.3}" cy="${cy - ry * 0.28}" rx="${rx * 0.22}" ry="${ry * 0.34}"
        transform="rotate(-18 ${cx - rx * 0.3} ${cy - ry * 0.28})" fill="${highlight}" opacity="0.48"/>
      <circle cx="${cx - rx * 0.16}" cy="${cy - ry * 0.56}" r="${rx * 0.08}" fill="#FFFFFF" opacity="0.65"/>
    </g>
  `;
}

function birthdayCake(cx, cy, scale = 1, accent = "#E66D4B", icing = "#FFF8EE") {
  return `
    <g transform="translate(${cx},${cy}) scale(${scale})">
      <!-- Cake stand -->
      <ellipse cx="0" cy="112" rx="135" ry="18" fill="#D4A64A" opacity="0.9"/>
      <rect x="-18" y="112" width="36" height="32" rx="6" fill="#C49338"/>
      <ellipse cx="0" cy="144" rx="64" ry="12" fill="#D4A64A"/>
      <!-- Bottom tier -->
      <rect x="-112" y="34" width="224" height="76" rx="12" fill="#F5DCE0"/>
      <path d="M -112 46 Q -94 64 -76 46 Q -58 66 -40 46 Q -22 64 -4 46 Q 14 66 32 46 Q 50 64 68 46 Q 86 66 104 46 L 112 46 L 112 34 Q 112 28 100 28 L -100 28 Q -112 28 -112 34 Z" fill="${icing}"/>
      <!-- Decorative dots on bottom tier -->
      <circle cx="-75" cy="82" r="5" fill="#D4A64A"/><circle cx="-38" cy="82" r="5" fill="${accent}"/>
      <circle cx="0" cy="82" r="5" fill="#D4A64A"/><circle cx="38" cy="82" r="5" fill="${accent}"/>
      <circle cx="75" cy="82" r="5" fill="#D4A64A"/>
      <!-- Top tier -->
      <rect x="-78" y="-34" width="156" height="64" rx="10" fill="#FCE9C8"/>
      <path d="M -78 -22 Q -62 -6 -46 -22 Q -30 -4 -14 -22 Q 2 -6 18 -22 Q 34 -4 50 -22 Q 66 -6 78 -22 L 78 -34 Q 78 -40 68 -40 L -68 -40 Q -78 -40 -78 -34 Z" fill="${icing}"/>
      <line x1="-78" y1="6" x2="78" y2="6" stroke="${accent}" stroke-width="4" opacity="0.75"/>
      <!-- 3 glowing candles -->
      ${[-42, 0, 42]
        .map(
          (kx) => `
        <rect x="${kx - 6}" y="-86" width="12" height="48" rx="4" fill="${kx === 0 ? accent : "#3A948A"}"/>
        <line x1="${kx}" y1="-86" x2="${kx}" y2="-94" stroke="#3A2820" stroke-width="2"/>
        <circle cx="${kx}" cy="-106" r="24" fill="#FFD66B" opacity="0.28"/>
        <path d="M ${kx} -124 C ${kx + 11} -108 ${kx + 9} -94 ${kx} -94 C ${kx - 9} -94 ${kx - 11} -108 ${kx} -124 Z" fill="#FFAA33"/>
        <path d="M ${kx} -118 C ${kx + 5} -107 ${kx + 4} -97 ${kx} -97 C ${kx - 4} -97 ${kx - 5} -107 ${kx} -118 Z" fill="#FFF7C8"/>
      `,
        )
        .join("")}
    </g>
  `;
}

function velvetRose(cx, cy, scale = 1, outer = "#9E1B32", mid = "#C92A42", inner = "#E85D75") {
  return `
    <g transform="translate(${cx},${cy}) scale(${scale})">
      <!-- Leaves -->
      <path d="M -10 22 C -54 24 -70 6 -56 -12 C -36 -8 -18 4 -8 18 Z" fill="#2A5A42"/>
      <path d="M 10 20 C 56 18 72 -2 54 -18 C 34 -12 18 2 8 16 Z" fill="#356B4E"/>
      <path d="M 0 28 C -20 62 -4 78 14 68 C 20 52 10 38 2 24 Z" fill="#244D39"/>
      <!-- Outer petals -->
      <circle cx="-18" cy="-8" r="24" fill="${outer}"/>
      <circle cx="18" cy="-8" r="24" fill="${outer}"/>
      <circle cx="0" cy="14" r="25" fill="${outer}"/>
      <circle cx="0" cy="-18" r="23" fill="${outer}"/>
      <!-- Mid petals -->
      <circle cx="-12" cy="-4" r="18" fill="${mid}"/>
      <circle cx="12" cy="-4" r="18" fill="${mid}"/>
      <circle cx="0" cy="8" r="18" fill="${mid}"/>
      <circle cx="0" cy="-12" r="17" fill="${mid}"/>
      <!-- Inner spiral rosebud -->
      <circle cx="0" cy="-2" r="13" fill="${inner}"/>
      <path d="M -8 -2 A 8 8 0 1 1 6 5 A 5 5 0 1 1 -3 -3" fill="none" stroke="#FFE0E6" stroke-width="2" stroke-linecap="round" opacity="0.72"/>
    </g>
  `;
}

function luxuryGiftBox(cx, cy, scale = 1, box = "#B2223C", ribbon = "#E9C36A") {
  return `
    <g transform="translate(${cx},${cy}) scale(${scale})">
      <ellipse cx="0" cy="64" rx="76" ry="12" fill="#000000" opacity="0.16"/>
      <rect x="-60" y="-22" width="120" height="84" rx="8" fill="${box}"/>
      <rect x="-68" y="-42" width="136" height="26" rx="6" fill="${box}" filter="brightness(1.08)"/>
      <rect x="-68" y="-42" width="136" height="26" rx="6" fill="#FFFFFF" opacity="0.1"/>
      <rect x="-12" y="-42" width="24" height="104" fill="${ribbon}"/>
      <rect x="-60" y="10" width="120" height="16" fill="${ribbon}" opacity="0.9"/>
      <!-- Satin bow loops -->
      <path d="M 0 -42 C -32 -78 -56 -52 -24 -40 Z" fill="${ribbon}"/>
      <path d="M 0 -42 C 32 -78 56 -52 24 -40 Z" fill="${ribbon}"/>
      <circle cx="0" cy="-42" r="10" fill="#F7DC94"/>
    </g>
  `;
}

function weddingRings(cx, cy, scale = 1) {
  return `
    <g transform="translate(${cx},${cy}) scale(${scale})">
      <circle cx="-26" cy="4" r="38" fill="none" stroke="#EBC975" stroke-width="9"/>
      <circle cx="-26" cy="4" r="38" fill="none" stroke="#FFF4CE" stroke-width="2.5" opacity="0.75"/>
      <circle cx="26" cy="4" r="38" fill="none" stroke="#D8AE52" stroke-width="9"/>
      <circle cx="26" cy="4" r="38" fill="none" stroke="#FFF4CE" stroke-width="2.5" opacity="0.7"/>
      <!-- Diamond solitaire on left ring -->
      <polygon points="-26,-52 -12,-36 -26,-24 -40,-36" fill="#FFFFFF" stroke="#EBC975" stroke-width="2"/>
      <line x1="-26" y1="-64" x2="-26" y2="-56" stroke="#FFF7D6" stroke-width="2"/>
      <line x1="-46" y1="-44" x2="-39" y2="-40" stroke="#FFF7D6" stroke-width="2"/>
      <line x1="-6" y1="-44" x2="-13" y2="-40" stroke="#FFF7D6" stroke-width="2"/>
    </g>
  `;
}

function champagneFlutes(cx, cy, scale = 1) {
  return `
    <g transform="translate(${cx},${cy}) scale(${scale})">
      <!-- Left glass tilted right -->
      <g transform="translate(-28,0) rotate(14)">
        <path d="M -18 -64 L 18 -64 L 13 6 C 11 22 -11 22 -13 6 Z" fill="#F8E1A0" fill-opacity="0.78" stroke="#FFF6D6" stroke-width="2"/>
        <line x1="0" y1="18" x2="0" y2="74" stroke="#E9C774" stroke-width="3.5"/>
        <ellipse cx="0" cy="76" rx="22" ry="6" fill="#E9C774"/>
      </g>
      <!-- Right glass tilted left -->
      <g transform="translate(28,0) rotate(-14)">
        <path d="M -18 -64 L 18 -64 L 13 6 C 11 22 -11 22 -13 6 Z" fill="#F5D37E" fill-opacity="0.78" stroke="#FFF6D6" stroke-width="2"/>
        <line x1="0" y1="18" x2="0" y2="74" stroke="#E9C774" stroke-width="3.5"/>
        <ellipse cx="0" cy="76" rx="22" ry="6" fill="#E9C774"/>
      </g>
      <!-- Sparkle bubbles -->
      <circle cx="0" cy="-78" r="5" fill="#FFF7D6"/><circle cx="-14" cy="-94" r="3.5" fill="#F4C95D"/>
      <circle cx="16" cy="-92" r="4" fill="#FFF7D6"/><circle cx="2" cy="-110" r="3" fill="#F4C95D"/>
    </g>
  `;
}

function moroccanLantern(cx, topY, scale = 1, chainLen = 90) {
  const cy = topY + chainLen;
  return `
    <g>
      <line x1="${cx}" y1="${topY}" x2="${cx}" y2="${cy}" stroke="#DFB456" stroke-width="2.4"/>
      <g transform="translate(${cx},${cy}) scale(${scale})">
        <!-- Warm radial halo -->
        <circle cx="0" cy="56" r="64" fill="#FFD977" opacity="0.24"/>
        <circle cx="0" cy="56" r="38" fill="#FFE8A3" opacity="0.34"/>
        <!-- Dome cap -->
        <path d="M -22 24 Q 0 -4 22 24 Z" fill="#C99636" stroke="#F6DC93" stroke-width="1.8"/>
        <circle cx="0" cy="4" r="5" fill="#F6DC93"/>
        <!-- Lantern body -->
        <polygon points="-28,24 28,24 22,86 -22,86" fill="#FFF2BE" fill-opacity="0.88" stroke="#C99636" stroke-width="3"/>
        <path d="M -14 28 L -10 82 M 14 28 L 10 82 M 0 24 L 0 86" stroke="#C99636" stroke-width="2" opacity="0.75"/>
        <path d="M -14 54 Q 0 36 14 54" fill="none" stroke="#C99636" stroke-width="2"/>
        <!-- Inner flame -->
        <path d="M 0 42 C 9 54 7 68 0 68 C -7 68 -9 54 0 42 Z" fill="#FFA62B"/>
        <!-- Base finial -->
        <polygon points="-24,86 24,86 0,108" fill="#C99636" stroke="#F6DC93" stroke-width="1.5"/>
      </g>
    </g>
  `;
}

function crescentMoon(cx, cy, r = 46, color = "#F2CA66") {
  return `
    <g>
      <circle cx="${cx}" cy="${cy}" r="${r * 1.45}" fill="${color}" opacity="0.16"/>
      <path d="M ${cx + r * 0.25} ${cy - r} A ${r} ${r} 0 1 0 ${cx + r * 0.25} ${cy + r} A ${r * 0.78} ${r * 0.78} 0 1 1 ${cx + r * 0.25} ${cy - r} Z" fill="${color}"/>
    </g>
  `;
}

function star8(cx, cy, r = 14, color = "#F4D484") {
  const pts = [];
  for (let i = 0; i < 16; i += 1) {
    const a = (i * Math.PI) / 8;
    const rad = i % 2 === 0 ? r : r * 0.36;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(" ")}" fill="${color}"/>`;
}

function oilDiya(cx, cy, scale = 1) {
  return `
    <g transform="translate(${cx},${cy}) scale(${scale})">
      <circle cx="0" cy="-26" r="56" fill="#FFD059" opacity="0.25"/>
      <circle cx="0" cy="-26" r="32" fill="#FFE48F" opacity="0.38"/>
      <!-- Flame -->
      <path d="M 0 -64 C 18 -38 14 -14 0 -14 C -14 -14 -18 -38 0 -64 Z" fill="#FF8C24"/>
      <path d="M 0 -52 C 9 -34 7 -18 0 -18 C -7 -18 -9 -34 0 -52 Z" fill="#FFF4B8"/>
      <!-- Clay lamp bowl -->
      <path d="M -54 -6 C -48 28 -22 40 0 40 C 22 40 48 28 54 -6 Z" fill="#B84B2A" stroke="#F0BD59" stroke-width="2.5"/>
      <ellipse cx="0" cy="-6" rx="54" ry="12" fill="#8A3219" stroke="#F0BD59" stroke-width="2"/>
      <path d="M -38 14 Q -18 28 0 14 Q 18 28 38 14" fill="none" stroke="#F5C963" stroke-width="2.5"/>
    </g>
  `;
}

function rangoliMandala(cx, cy, r = 130, primary = "#E89B2D", secondary = "#B83358") {
  const petals = Array.from({ length: 12 }, (_, i) => {
    const deg = i * 30;
    return `
      <g transform="rotate(${deg} ${cx} ${cy})">
        <path d="M ${cx} ${cy - r * 0.25} Q ${cx + r * 0.22} ${cy - r * 0.68} ${cx} ${cy - r} Q ${cx - r * 0.22} ${cy - r * 0.68} ${cx} ${cy - r * 0.25} Z"
          fill="${i % 2 === 0 ? primary : secondary}" opacity="0.82"/>
        <circle cx="${cx}" cy="${cy - r * 0.78}" r="${r * 0.055}" fill="#FFF7D6"/>
      </g>
    `;
  }).join("");
  return `
    <g>
      <circle cx="${cx}" cy="${cy}" r="${r * 1.06}" fill="none" stroke="#F2C96B" stroke-width="2.5" stroke-dasharray="6 6"/>
      ${petals}
      <circle cx="${cx}" cy="${cy}" r="${r * 0.28}" fill="#F2C96B"/>
      <circle cx="${cx}" cy="${cy}" r="${r * 0.14}" fill="#FFF9E6"/>
    </g>
  `;
}

function christmasBauble(cx, topY, r = 34, color = "#B8292F", stringLen = 80) {
  const cy = topY + stringLen + r;
  return `
    <g>
      <line x1="${cx}" y1="${topY}" x2="${cx}" y2="${cy - r - 6}" stroke="#E3BC63" stroke-width="2.2"/>
      <rect x="${cx - 9}" y="${cy - r - 8}" width="18" height="12" rx="3" fill="#D8AA46"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/>
      <path d="M ${cx - r + 4} ${cy} Q ${cx} ${cy + 14} ${cx + r - 4} ${cy}" fill="none" stroke="#F2CE74" stroke-width="3"/>
      <ellipse cx="${cx - r * 0.32}" cy="${cy - r * 0.3}" rx="${r * 0.18}" ry="${r * 0.3}" transform="rotate(-24 ${cx - r * 0.32} ${cy - r * 0.3})" fill="#FFFFFF" opacity="0.45"/>
    </g>
  `;
}

function hollySprig(cx, cy, scale = 1) {
  return `
    <g transform="translate(${cx},${cy}) scale(${scale})">
      <path d="M 0 0 C -26 -24 -58 -18 -72 6 C -48 16 -22 18 0 0 Z" fill="#1F5E3F"/>
      <path d="M 0 0 C 26 -24 58 -18 72 6 C 48 16 22 18 0 0 Z" fill="#2A734E"/>
      <path d="M 0 0 C -18 22 -14 50 0 64 C 14 50 18 22 0 0 Z" fill="#194E34"/>
      <circle cx="-8" cy="-4" r="9" fill="#C92A2A"/><circle cx="9" cy="-3" r="9" fill="#D93838"/><circle cx="0" cy="8" r="9" fill="#B52222"/>
      <circle cx="-10" cy="-7" r="2.5" fill="#FF9E9E"/><circle cx="7" cy="-6" r="2.5" fill="#FF9E9E"/>
    </g>
  `;
}

function fireworkBurst(cx, cy, r = 90, c1 = "#F7D06B", c2 = "#E87A5D") {
  const rays = Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI * 2) / 16;
    const len = i % 2 === 0 ? r : r * 0.68;
    const x2 = cx + Math.cos(a) * len;
    const y2 = cy + Math.sin(a) * len;
    const x1 = cx + Math.cos(a) * (r * 0.18);
    const y1 = cy + Math.sin(a) * (r * 0.18);
    return `
      <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${i % 2 === 0 ? c1 : c2}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="${i % 2 === 0 ? 4.5 : 3}" fill="#FFF9E0"/>
    `;
  }).join("");
  return `<g opacity="0.92">${rays}<circle cx="${cx}" cy="${cy}" r="7" fill="#FFF9E0"/></g>`;
}

function graduationCap(cx, cy, scale = 1) {
  return `
    <g transform="translate(${cx},${cy}) scale(${scale})">
      <!-- Laurel wreath arcs -->
      <path d="M -98 18 A 102 102 0 0 0 -16 96" fill="none" stroke="#E3B958" stroke-width="4" stroke-dasharray="10 6"/>
      <path d="M 98 18 A 102 102 0 0 1 16 96" fill="none" stroke="#E3B958" stroke-width="4" stroke-dasharray="10 6"/>
      <!-- Cap base -->
      <path d="M -54 -4 L -54 34 C -54 52 54 52 54 34 L 54 -4 Z" fill="#18223A" stroke="#E3B958" stroke-width="2.5"/>
      <!-- Mortarboard diamond -->
      <polygon points="0,-54 106,-10 0,30 -106,-10" fill="#233256" stroke="#E3B958" stroke-width="3"/>
      <!-- Gold tassel -->
      <circle cx="0" cy="-10" r="6" fill="#F2C864"/>
      <path d="M 0 -10 Q 56 -6 84 14 L 84 58" fill="none" stroke="#F2C864" stroke-width="4"/>
      <polygon points="84,56 74,82 94,82" fill="#F2C864"/>
    </g>
  `;
}

function hotAirBalloon(cx, cy, scale = 1, c1 = "#8CBAD1", c2 = "#F3C9B8") {
  return `
    <g transform="translate(${cx},${cy}) scale(${scale})">
      <path d="M 0 -72 C 48 -72 64 -26 42 18 L 16 44 L -16 44 L -42 18 C -64 -26 -48 -72 0 -72 Z" fill="${c1}"/>
      <path d="M 0 -72 C 26 -72 34 -26 22 18 L 8 44 L -8 44 L -22 18 C -34 -26 -26 -72 0 -72 Z" fill="${c2}"/>
      <path d="M 0 -72 C 10 -72 13 -26 8 18 L 3 44 L -3 44 L -8 18 C -13 -26 -10 -72 0 -72 Z" fill="#FFF8EE"/>
      <line x1="-12" y1="44" x2="-10" y2="62" stroke="#B68E55" stroke-width="2"/>
      <line x1="12" y1="44" x2="10" y2="62" stroke="#B68E55" stroke-width="2"/>
      <rect x="-16" y="62" width="32" height="24" rx="5" fill="#C99A63" stroke="#9B6E3D" stroke-width="2"/>
    </g>
  `;
}

function softCloud(cx, cy, scale = 1, fill = "#FFFFFF") {
  return `
    <g transform="translate(${cx},${cy}) scale(${scale})" opacity="0.88">
      <circle cx="-32" cy="8" r="24" fill="${fill}"/>
      <circle cx="0" cy="-4" r="32" fill="${fill}"/>
      <circle cx="34" cy="8" r="22" fill="${fill}"/>
      <rect x="-32" y="8" width="66" height="24" fill="${fill}"/>
    </g>
  `;
}

function pumpkin(cx, cy, scale = 1, carved = false) {
  return `
    <g transform="translate(${cx},${cy}) scale(${scale})">
      <path d="M -4 -48 C -2 -68 12 -74 18 -64 C 12 -58 8 -50 6 -44 Z" fill="#3B5E38"/>
      <ellipse cx="-32" cy="4" rx="34" ry="44" fill="#D46624"/>
      <ellipse cx="32" cy="4" rx="34" ry="44" fill="#D46624"/>
      <ellipse cx="0" cy="4" rx="38" ry="48" fill="#E87A2E"/>
      <ellipse cx="-12" cy="-12" rx="10" ry="24" fill="#F5A052" opacity="0.45"/>
      ${
        carved
          ? `<polygon points="-24,-14 -8,-14 -16,0" fill="#FFE680"/>
             <polygon points="8,-14 24,-14 16,0" fill="#FFE680"/>
             <path d="M -26 14 Q 0 36 26 14 L 18 22 L 10 14 L 0 24 L -10 14 L -18 22 Z" fill="#FFE680"/>`
          : ""
      }
    </g>
  `;
}

function sunflower(cx, cy, scale = 1) {
  const petals = Array.from({ length: 16 }, (_, i) => {
    return `<ellipse cx="0" cy="-44" rx="10" ry="26" transform="rotate(${i * 22.5})" fill="${i % 2 === 0 ? "#F2BA38" : "#E59D24"}"/>`;
  }).join("");
  return `
    <g transform="translate(${cx},${cy}) scale(${scale})">
      ${petals}
      <circle cx="0" cy="0" r="24" fill="#4E311E"/>
      <circle cx="0" cy="0" r="18" fill="#6B4429" stroke="#8C5D3A" stroke-width="2" stroke-dasharray="3 4"/>
    </g>
  `;
}

function sailboatSunset(cx, cy, scale = 1) {
  return `
    <g transform="translate(${cx},${cy}) scale(${scale})">
      <circle cx="0" cy="-16" r="64" fill="#F4C266" opacity="0.9"/>
      <circle cx="0" cy="-16" r="88" fill="#F4C266" opacity="0.22"/>
      <!-- Sailboat -->
      <polygon points="-2,-64 46,8 -2,8" fill="#FFFDF8"/>
      <polygon points="-8,-48 -42,8 -8,8" fill="#F2E4CE"/>
      <line x1="-5" y1="-68" x2="-5" y2="14" stroke="#364B5E" stroke-width="3"/>
      <path d="M -52 14 L 54 14 L 38 32 L -38 32 Z" fill="#233A4D"/>
      <!-- Calm ocean shimmer lines -->
      <line x1="-110" y1="36" x2="110" y2="36" stroke="#3D6B82" stroke-width="4" stroke-linecap="round"/>
      <line x1="-76" y1="50" x2="76" y2="50" stroke="#F4C266" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
      <line x1="-48" y1="62" x2="48" y2="62" stroke="#3D6B82" stroke-width="3" stroke-linecap="round" opacity="0.6"/>
    </g>
  `;
}

function compassRose(cx, cy, scale = 1) {
  return `
    <g transform="translate(${cx},${cy}) scale(${scale})">
      <circle cx="0" cy="0" r="68" fill="none" stroke="#C8923E" stroke-width="3"/>
      <circle cx="0" cy="0" r="56" fill="none" stroke="#C8923E" stroke-width="1.5" stroke-dasharray="4 5"/>
      <polygon points="0,-64 12,-12 64,0 12,12 0,64 -12,12 -64,0 -12,-12" fill="#D8A64E"/>
      <polygon points="0,-64 12,-12 0,0" fill="#FFF4D0"/>
      <polygon points="64,0 12,12 0,0" fill="#9E6E24"/>
      <polygon points="0,64 -12,12 0,0" fill="#FFF4D0"/>
      <polygon points="-64,0 -12,-12 0,0" fill="#9E6E24"/>
      <circle cx="0" cy="0" r="8" fill="#1F3547" stroke="#F4D484" stroke-width="2.5"/>
    </g>
  `;
}

function peaceLily(cx, cy, scale = 1) {
  return `
    <g transform="translate(${cx},${cy}) scale(${scale})">
      <path d="M 0 84 Q -8 24 0 -10" fill="none" stroke="#4D6E5D" stroke-width="4"/>
      <path d="M -2 54 C -48 34 -62 -10 -34 -34 C -18 -6 -10 24 -2 54 Z" fill="#4D6E5D" opacity="0.72"/>
      <path d="M 2 58 C 48 38 62 -6 34 -30 C 18 -2 10 28 2 58 Z" fill="#5D806E" opacity="0.72"/>
      <!-- White petal spathe -->
      <path d="M 0 -76 C 42 -42 40 10 0 24 C -40 10 -42 -42 0 -76 Z" fill="#FFFFFF" stroke="#D9DFDB" stroke-width="2"/>
      <ellipse cx="0" cy="-22" rx="6" ry="24" fill="#E6C672"/>
    </g>
  `;
}

function easterEgg(cx, cy, scale = 1, base = "#F5D0D8", stripe = "#E2A856") {
  return `
    <g transform="translate(${cx},${cy}) scale(${scale})">
      <path d="M 0 -52 C 30 -52 44 -10 40 20 C 36 44 20 54 0 54 C -20 54 -36 44 -40 20 C -44 -10 -30 -52 0 -52 Z" fill="${base}" stroke="#FFFFFF" stroke-width="2"/>
      <path d="M -38 6 Q -18 -8 0 6 Q 18 20 38 6" fill="none" stroke="${stripe}" stroke-width="5"/>
      <circle cx="-18" cy="-16" r="5" fill="#FFFFFF" opacity="0.85"/>
      <circle cx="0" cy="-22" r="5" fill="#FFFFFF" opacity="0.85"/>
      <circle cx="18" cy="-16" r="5" fill="#FFFFFF" opacity="0.85"/>
      <circle cx="-12" cy="28" r="4.5" fill="${stripe}" opacity="0.85"/>
      <circle cx="12" cy="28" r="4.5" fill="${stripe}" opacity="0.85"/>
    </g>
  `;
}

function confettiScatter(W, H, colors) {
  const pieces = [];
  for (let i = 0; i < 24; i += 1) {
    const x = ((i * 173 + 41) % (W - 80)) + 40;
    const y = i < 12 ? ((i * 67 + 28) % Math.round(H * 0.24)) + 24 : H - ((i * 59 + 34) % Math.round(H * 0.22)) - 28;
    const c = colors[i % colors.length];
    const rot = (i * 37) % 180;
    if (i % 3 === 0) {
      pieces.push(`<circle cx="${x}" cy="${y}" r="6" fill="${c}" opacity="0.72"/>`);
    } else {
      pieces.push(`<rect x="${x}" y="${y}" width="16" height="7" rx="3" transform="rotate(${rot} ${x} ${y})" fill="${c}" opacity="0.75"/>`);
    }
  }
  return pieces.join("");
}

/**
 * Generates occasion-authentic decorative framing (corners/edges) around a photo window
 * OR a rich centerpiece illustration for illustrated/text keepsake cards.
 *
 * mode: "frame" (decorates corners/sides without covering photo window or text)
 *     | "hero"  (centerpiece illustration for top-half of portrait/square/left-half of landscape)
 */
export function renderOccasionArt(slug, mode, W, H, theme) {
  const isLandscape = W > H;
  const cx = mode === "hero" && isLandscape ? Math.round(W * 0.26) : Math.round(W / 2);
  const cy = mode === "hero" ? (isLandscape ? Math.round(H * 0.5) : Math.round(H * 0.31)) : Math.round(H * 0.5);

  switch (slug) {
    case "birthday-cards":
      if (mode === "hero") {
        return `
          ${confettiScatter(W, H, ["#E66D4B", "#F2C96B", "#3A948A", "#E88DA1"])}
          ${balloon(cx - 170, cy - 80, 46, 58, "#E66D4B", "#FFD2C2", 140)}
          ${balloon(cx - 110, cy - 120, 40, 50, "#F2C96B", "#FFF5D4", 150)}
          ${balloon(cx + 168, cy - 76, 46, 58, "#2E8A7E", "#B8EDE5", 140)}
          ${balloon(cx + 112, cy - 118, 40, 50, "#E07B9B", "#FFD6E3", 150)}
          ${birthdayCake(cx, cy + 48, isLandscape ? 0.95 : 1.08, theme.retroAccent)}
        `;
      }
      return `
        ${confettiScatter(W, H, ["#E66D4B", "#F2C96B", "#3A948A", "#E88DA1"])}
        ${balloon(78, 152, 34, 44, "#E66D4B", "#FFD2C2", 120)}
        ${balloon(132, 118, 28, 36, "#F2C96B", "#FFF4CC", 110)}
        ${balloon(W - 78, 152, 34, 44, "#2E8A7E", "#B8EDE5", 120)}
        ${balloon(W - 132, 118, 28, 36, "#E07B9B", "#FFD6E3", 110)}
        ${star8(96, H - 110, 14, "#F2C96B")}
        ${star8(W - 96, H - 110, 14, "#E66D4B")}
      `;

    case "wedding-cards":
      if (mode === "hero") {
        return `
          ${velvetRose(cx - 136, cy - 20, 1.15, "#8E1B32", "#C42A48", "#EB6C85")}
          ${velvetRose(cx + 136, cy - 20, 1.15, "#C46B7D", "#DE8C9E", "#F8C8D2")}
          ${velvetRose(cx - 72, cy + 88, 0.92, "#A8243E", "#D44862", "#F28B9E")}
          ${velvetRose(cx + 72, cy + 88, 0.92, "#A8243E", "#D44862", "#F28B9E")}
          ${weddingRings(cx, cy - 16, 1.35)}
          ${star8(cx, cy - 124, 15, "#E9C36A")}
        `;
      }
      return `
        ${velvetRose(88, 130, 0.85, "#8E1B32", "#C42A48", "#EB6C85")}
        ${velvetRose(W - 88, 130, 0.85, "#B85266", "#D9798C", "#F6BAC7")}
        ${velvetRose(86, H - 108, 0.78, "#9E2038", "#CD3D58", "#F08498")}
        ${velvetRose(W - 86, H - 108, 0.78, "#9E2038", "#CD3D58", "#F08498")}
        ${weddingRings(W - 108, H - 220, 0.48)}
      `;

    case "valentines-day-cards":
      if (mode === "hero") {
        return `
          ${velvetRose(cx - 140, cy - 34, 1.2, "#8C1128", "#BD1E3B", "#E84D6A")}
          ${velvetRose(cx + 140, cy - 34, 1.2, "#8C1128", "#BD1E3B", "#E84D6A")}
          ${luxuryGiftBox(cx, cy + 36, 1.15, "#A61934", "#F2CA6E")}
          ${velvetRose(cx - 88, cy + 92, 0.85, "#780E22", "#B01A36", "#E04A66")}
          ${velvetRose(cx + 88, cy + 92, 0.85, "#780E22", "#B01A36", "#E04A66")}
          ${star8(cx, cy - 118, 16, "#F4D484")}
        `;
      }
      return `
        ${velvetRose(84, 136, 0.92, "#8C1128", "#BD1E3B", "#E84D6A")}
        ${velvetRose(W - 84, 136, 0.92, "#8C1128", "#BD1E3B", "#E84D6A")}
        ${luxuryGiftBox(94, H - 110, 0.56, "#A61934", "#F2CA6E")}
        ${velvetRose(W - 88, H - 106, 0.84, "#8C1128", "#BD1E3B", "#E84D6A")}
      `;

    case "anniversary-cards":
      if (mode === "hero") {
        return `
          ${velvetRose(cx - 144, cy + 36, 1.12, "#8E1A30", "#C42E48", "#EB6C85")}
          ${velvetRose(cx + 144, cy + 36, 1.12, "#8E1A30", "#C42E48", "#EB6C85")}
          ${champagneFlutes(cx, cy + 8, 1.25)}
          ${star8(cx - 98, cy - 96, 14, "#F2C96B")}
          ${star8(cx + 98, cy - 96, 14, "#F2C96B")}
        `;
      }
      return `
        ${velvetRose(86, 136, 0.85, "#8E1A30", "#C42E48", "#EB6C85")}
        ${velvetRose(W - 86, 136, 0.85, "#8E1A30", "#C42E48", "#EB6C85")}
        ${champagneFlutes(92, H - 124, 0.56)}
        ${velvetRose(W - 86, H - 106, 0.82, "#8E1A30", "#C42E48", "#EB6C85")}
      `;

    case "eid-cards":
    case "ramadan-cards":
      if (mode === "hero") {
        return `
          ${crescentMoon(cx, cy - 42, 64, "#F4CE6A")}
          ${moroccanLantern(cx - 148, 28, 1.0, Math.max(70, cy - 110))}
          ${moroccanLantern(cx + 148, 28, 1.0, Math.max(70, cy - 110))}
          ${moroccanLantern(cx, 28, 0.78, Math.max(45, cy - 150))}
          ${star8(cx - 72, cy - 86, 14, "#F7DC8C")}
          ${star8(cx + 76, cy - 68, 18, "#F7DC8C")}
          ${star8(cx + 38, cy + 68, 12, "#F7DC8C")}
        `;
      }
      return `
        ${moroccanLantern(86, 26, 0.76, 76)}
        ${moroccanLantern(W - 86, 26, 0.76, 76)}
        ${crescentMoon(W - 96, H - 112, 32, "#F2CA66")}
        ${star8(86, H - 108, 16, "#F2CA66")}
        ${star8(138, 92, 10, "#F7DC8C")}
        ${star8(W - 138, 92, 10, "#F7DC8C")}
      `;

    case "christmas-cards":
      if (mode === "hero") {
        return `
          ${christmasBauble(cx - 132, 26, 42, "#B8292F", Math.max(60, cy - 110))}
          ${christmasBauble(cx + 132, 26, 42, "#1F6B48", Math.max(60, cy - 110))}
          ${christmasBauble(cx, 26, 52, "#D4A039", Math.max(85, cy - 75))}
          ${hollySprig(cx - 118, cy + 92, 0.92)}
          ${hollySprig(cx + 118, cy + 92, 0.92)}
          ${luxuryGiftBox(cx, cy + 88, 0.85, "#B8292F", "#F2CA6E")}
        `;
      }
      return `
        ${christmasBauble(82, 26, 30, "#B8292F", 68)}
        ${christmasBauble(W - 82, 26, 30, "#D4A039", 68)}
        ${hollySprig(94, H - 96, 0.82)}
        ${hollySprig(W - 94, H - 96, 0.82)}
      `;

    case "diwali-cards":
      if (mode === "hero") {
        return `
          ${rangoliMandala(cx, cy - 18, 136, "#F0A830", "#B83358")}
          ${oilDiya(cx - 126, cy + 92, 0.88)}
          ${oilDiya(cx, cy + 104, 1.05)}
          ${oilDiya(cx + 126, cy + 92, 0.88)}
          ${star8(cx - 148, cy - 108, 16, "#F7D36E")}
          ${star8(cx + 148, cy - 108, 16, "#F7D36E")}
        `;
      }
      return `
        ${rangoliMandala(86, 120, 48, "#F0A830", "#B83358")}
        ${rangoliMandala(W - 86, 120, 48, "#F0A830", "#B83358")}
        ${oilDiya(92, H - 96, 0.72)}
        ${oilDiya(W - 92, H - 96, 0.72)}
      `;

    case "new-year-cards":
      if (mode === "hero") {
        return `
          ${fireworkBurst(cx - 128, cy - 72, 86, "#F7D06B", "#7CC8E8")}
          ${fireworkBurst(cx + 132, cy - 66, 82, "#F7D06B", "#E87A5D")}
          ${champagneFlutes(cx, cy + 48, 1.24)}
          ${confettiScatter(W, H, ["#F7D06B", "#FFF7D6", "#7CC8E8"])}
        `;
      }
      return `
        ${fireworkBurst(88, 126, 52, "#F7D06B", "#7CC8E8")}
        ${fireworkBurst(W - 88, 126, 52, "#F7D06B", "#E87A5D")}
        ${champagneFlutes(88, H - 122, 0.56)}
        ${star8(W - 92, H - 106, 18, "#F7D06B")}
      `;

    case "graduation-cards":
      if (mode === "hero") {
        return `
          ${confettiScatter(W, H, ["#E3B958", "#2B4678", "#FFF7D6"])}
          ${graduationCap(cx, cy + 6, 1.38)}
          ${star8(cx - 148, cy - 82, 16, "#E3B958")}
          ${star8(cx + 148, cy - 82, 16, "#E3B958")}
        `;
      }
      return `
        ${graduationCap(96, 126, 0.55)}
        ${star8(W - 90, 122, 18, "#E3B958")}
        ${confettiScatter(W, H, ["#E3B958", "#2B4678"])}
      `;

    case "baby-shower-cards":
    case "new-baby-cards":
      if (mode === "hero") {
        return `
          ${softCloud(cx - 138, cy + 66, 1.15, "#FFFFFF")}
          ${softCloud(cx + 142, cy + 58, 1.1, "#FFFFFF")}
          ${hotAirBalloon(cx, cy - 12, 1.32, "#8AB8D0", "#F3C7B8")}
          ${crescentMoon(cx + 128, cy - 96, 32, "#E8BF62")}
          ${star8(cx - 124, cy - 86, 14, "#E8BF62")}
          ${star8(cx - 72, cy - 120, 10, "#E8BF62")}
        `;
      }
      return `
        ${hotAirBalloon(86, 134, 0.58, "#8AB8D0", "#F3C7B8")}
        ${crescentMoon(W - 88, 122, 28, "#E8BF62")}
        ${softCloud(96, H - 96, 0.72, "#FFFFFF")}
        ${softCloud(W - 96, H - 96, 0.72, "#FFFFFF")}
      `;

    case "engagement-cards":
      if (mode === "hero") {
        return `
          ${velvetRose(cx - 140, cy + 28, 1.08, "#B84A66", "#DC7890", "#F7B8C8")}
          ${velvetRose(cx + 140, cy + 28, 1.08, "#B84A66", "#DC7890", "#F7B8C8")}
          ${weddingRings(cx, cy - 10, 1.45)}
          ${star8(cx, cy - 122, 18, "#F2CE7E")}
        `;
      }
      return `
        ${weddingRings(94, 130, 0.62)}
        ${velvetRose(W - 88, 130, 0.85, "#B84A66", "#DC7890", "#F7B8C8")}
        ${velvetRose(88, H - 106, 0.8, "#B84A66", "#DC7890", "#F7B8C8")}
        ${star8(W - 90, H - 106, 16, "#F2CE7E")}
      `;

    case "mothers-day-cards":
      if (mode === "hero") {
        return `
          ${velvetRose(cx, cy - 22, 1.42, "#B5385A", "#DB6584", "#F8AFC2")}
          ${velvetRose(cx - 122, cy + 36, 1.15, "#C7526E", "#E6829B", "#FAD0DC")}
          ${velvetRose(cx + 122, cy + 36, 1.15, "#C7526E", "#E6829B", "#FAD0DC")}
          ${velvetRose(cx - 64, cy - 92, 0.88, "#D48854", "#EAA97A", "#FCE0C6")}
          ${velvetRose(cx + 64, cy - 92, 0.88, "#D48854", "#EAA97A", "#FCE0C6")}
        `;
      }
      return `
        ${velvetRose(86, 132, 0.92, "#B5385A", "#DB6584", "#F8AFC2")}
        ${velvetRose(W - 86, 132, 0.92, "#B5385A", "#DB6584", "#F8AFC2")}
        ${velvetRose(86, H - 106, 0.86, "#C7526E", "#E6829B", "#FAD0DC")}
        ${velvetRose(W - 86, H - 106, 0.86, "#C7526E", "#E6829B", "#FAD0DC")}
      `;

    case "fathers-day-cards":
      if (mode === "hero") {
        return `
          ${compassRose(cx, cy - 6, 1.5)}
          ${star8(cx - 140, cy - 86, 14, "#D8A64E")}
          ${star8(cx + 140, cy - 86, 14, "#D8A64E")}
        `;
      }
      return `
        ${compassRose(88, 128, 0.62)}
        ${compassRose(W - 88, H - 108, 0.56)}
        ${star8(W - 88, 126, 14, "#D8A64E")}
      `;

    case "retirement-cards":
      if (mode === "hero") {
        return `
          ${sailboatSunset(cx, cy + 12, 1.4)}
          ${compassRose(cx + 146, cy - 96, 0.52)}
        `;
      }
      return `
        ${sailboatSunset(96, 134, 0.52)}
        ${compassRose(W - 88, 128, 0.58)}
        ${star8(88, H - 106, 14, "#D8A64E")}
      `;

    case "thanksgiving-cards":
      if (mode === "hero") {
        return `
          ${pumpkin(cx - 98, cy + 44, 0.95, false)}
          ${pumpkin(cx + 98, cy + 44, 0.95, false)}
          ${pumpkin(cx, cy + 28, 1.32, false)}
          ${star8(cx - 134, cy - 86, 14, "#EAA852")}
          ${star8(cx + 134, cy - 86, 14, "#EAA852")}
        `;
      }
      return `
        ${pumpkin(88, 136, 0.62, false)}
        ${pumpkin(W - 88, 136, 0.62, false)}
        ${pumpkin(92, H - 98, 0.54, false)}
        ${pumpkin(W - 92, H - 98, 0.54, false)}
      `;

    case "halloween-cards":
      if (mode === "hero") {
        return `
          <circle cx="${cx}" cy="${cy - 44}" r="84" fill="#F9DF9B" opacity="0.9"/>
          <circle cx="${cx}" cy="${cy - 44}" r="112" fill="#F9DF9B" opacity="0.18"/>
          ${pumpkin(cx, cy + 48, 1.32, true)}
          ${star8(cx - 148, cy - 92, 14, "#F5B84B")}
          ${star8(cx + 148, cy - 92, 14, "#F5B84B")}
        `;
      }
      return `
        ${crescentMoon(86, 124, 30, "#F7DC8C")}
        ${pumpkin(W - 88, 134, 0.64, true)}
        ${pumpkin(88, H - 98, 0.62, true)}
        ${star8(W - 88, H - 106, 15, "#F59A3D")}
      `;

    case "easter-cards":
      if (mode === "hero") {
        return `
          ${easterEgg(cx - 94, cy + 26, 1.05, "#CFE6D4", "#5A8F6B")}
          ${easterEgg(cx + 94, cy + 26, 1.05, "#F7E4B6", "#D9963B")}
          ${easterEgg(cx, cy + 12, 1.32, "#F5CED9", "#C45E7D")}
          ${star8(cx, cy - 110, 14, "#E2A856")}
        `;
      }
      return `
        ${easterEgg(84, 130, 0.64, "#F5CED9", "#C45E7D")}
        ${easterEgg(W - 84, 130, 0.64, "#CFE6D4", "#5A8F6B")}
        ${easterEgg(86, H - 100, 0.58, "#F7E4B6", "#D9963B")}
        ${easterEgg(W - 86, H - 100, 0.58, "#D4E4F5", "#5B84B0")}
      `;

    case "get-well-cards":
      if (mode === "hero") {
        return `
          ${sunflower(cx, cy - 8, 1.48)}
          ${sunflower(cx - 134, cy + 54, 0.88)}
          ${sunflower(cx + 134, cy + 54, 0.88)}
        `;
      }
      return `
        ${sunflower(86, 128, 0.72)}
        ${sunflower(W - 86, 128, 0.72)}
        ${sunflower(86, H - 104, 0.65)}
        ${sunflower(W - 86, H - 104, 0.65)}
      `;

    case "sympathy-cards":
      if (mode === "hero") {
        return `
          ${peaceLily(cx, cy + 6, 1.4)}
          ${peaceLily(cx - 116, cy + 44, 0.82)}
          ${peaceLily(cx + 116, cy + 44, 0.82)}
        `;
      }
      return `
        ${peaceLily(84, 136, 0.65)}
        ${peaceLily(W - 84, 136, 0.65)}
      `;

    case "congratulations-cards":
    case "freedom-day-cards":
      if (mode === "hero") {
        return `
          ${fireworkBurst(cx - 122, cy - 58, 86, "#F4C95D", "#4CC2A4")}
          ${fireworkBurst(cx + 122, cy - 58, 86, "#F4C95D", "#E87A5D")}
          ${champagneFlutes(cx, cy + 44, 1.15)}
          ${confettiScatter(W, H, ["#F4C95D", "#4CC2A4", "#E87A5D"])}
        `;
      }
      return `
        ${fireworkBurst(86, 126, 48, "#F4C95D", "#4CC2A4")}
        ${fireworkBurst(W - 86, 126, 48, "#F4C95D", "#E87A5D")}
        ${confettiScatter(W, H, ["#F4C95D", "#4CC2A4"])}
      `;

    default:
      // Thank You, Thinking of You — botanical roses + golden sunbeams
      if (mode === "hero") {
        return `
          ${velvetRose(cx - 112, cy + 28, 1.05, "#5A7D6C", "#7EA390", "#C8E0D4")}
          ${velvetRose(cx + 112, cy + 28, 1.05, "#C89544", "#E3B464", "#FCE5B6")}
          ${sunflower(cx, cy - 18, 1.15)}
          ${star8(cx, cy - 118, 14, "#D69F42")}
        `;
      }
      return `
        ${sunflower(86, 128, 0.64)}
        ${velvetRose(W - 86, 130, 0.78, "#5A7D6C", "#7EA390", "#C8E0D4")}
        ${star8(86, H - 104, 14, "#D69F42")}
        ${star8(W - 86, H - 104, 14, "#D69F42")}
      `;
  }
}
