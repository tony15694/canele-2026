// 角色與圖示：全部是向量圖（SVG），Jellycat 風的圓滾滾造型
(function () {
  const face = (cx, cy, s = 1, mood = 'smile') => {
    const e = 3.2 * s, dx = 9 * s;
    const mouth = mood === 'sad'
      ? `<path d="M${cx - 4 * s} ${cy + 9 * s} q${4 * s} ${-4 * s} ${8 * s} 0" stroke="#4a2c22" stroke-width="${1.8 * s}" fill="none" stroke-linecap="round"/>`
      : mood === 'open'
        ? `<ellipse cx="${cx}" cy="${cy + 8 * s}" rx="${3.4 * s}" ry="${3 * s}" fill="#7a3b2e"/>`
        : `<path d="M${cx - 4 * s} ${cy + 6 * s} q${4 * s} ${4.5 * s} ${8 * s} 0" stroke="#4a2c22" stroke-width="${1.8 * s}" fill="none" stroke-linecap="round"/>`;
    if (mood === 'cry') {
      // 哀傷：八字眉、下垂嘴角、眼淚
      const tear = (x) => `<path class="tear" d="M${x} ${cy + 3 * s} q${-4 * s} ${6.5 * s} 0 ${9.5 * s} q${4 * s} ${-3 * s} 0 ${-9.5 * s} Z" fill="#8fc8ee" stroke="#6fb2e0" stroke-width="${.5 * s}"/>`;
      return `<path d="M${cx - dx - 4 * s} ${cy - 5 * s} L${cx - dx + 3 * s} ${cy - 7.5 * s}" stroke="#3b2218" stroke-width="${1.6 * s}" stroke-linecap="round"/>
        <path d="M${cx + dx + 4 * s} ${cy - 5 * s} L${cx + dx - 3 * s} ${cy - 7.5 * s}" stroke="#3b2218" stroke-width="${1.6 * s}" stroke-linecap="round"/>
        <circle cx="${cx - dx}" cy="${cy}" r="${e}" fill="#3b2218"/><circle cx="${cx + dx}" cy="${cy}" r="${e}" fill="#3b2218"/>
        <circle cx="${cx - dx + 1.1 * s}" cy="${cy - 1.1 * s}" r="${1.1 * s}" fill="#fff"/><circle cx="${cx + dx + 1.1 * s}" cy="${cy - 1.1 * s}" r="${1.1 * s}" fill="#fff"/>
        ${tear(cx - dx - 1 * s)}${tear(cx + dx + 1 * s)}
        <ellipse cx="${cx - dx - 4 * s}" cy="${cy + 7 * s}" rx="${4 * s}" ry="${2.4 * s}" fill="#f4a6a6" opacity=".5"/>
        <ellipse cx="${cx + dx + 4 * s}" cy="${cy + 7 * s}" rx="${4 * s}" ry="${2.4 * s}" fill="#f4a6a6" opacity=".5"/>
        <path d="M${cx - 4.5 * s} ${cy + 10 * s} q${4.5 * s} ${-4.5 * s} ${9 * s} 0" stroke="#4a2c22" stroke-width="${1.8 * s}" fill="none" stroke-linecap="round"/>`;
    }
    return `<circle cx="${cx - dx}" cy="${cy}" r="${e}" fill="#3b2218"/>
      <circle cx="${cx + dx}" cy="${cy}" r="${e}" fill="#3b2218"/>
      <circle cx="${cx - dx + 1.1 * s}" cy="${cy - 1.1 * s}" r="${1 * s}" fill="#fff"/>
      <circle cx="${cx + dx + 1.1 * s}" cy="${cy - 1.1 * s}" r="${1 * s}" fill="#fff"/>
      <ellipse cx="${cx - dx - 4 * s}" cy="${cy + 6 * s}" rx="${4.5 * s}" ry="${2.8 * s}" fill="#f4a6a6" opacity=".75"/>
      <ellipse cx="${cx + dx + 4 * s}" cy="${cy + 6 * s}" rx="${4.5 * s}" ry="${2.8 * s}" fill="#f4a6a6" opacity=".75"/>
      ${mouth}`;
  };
  const wrap = (body, vb = '0 0 120 120') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" class="art">${body}</svg>`;
  const partyHat = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-12 0 L0 -26 L12 0 Z" fill="#e88c8c"/><path d="M-8 -8 L8 -8 M-4 -17 L4 -17" stroke="#fff" stroke-width="3"/><circle cy="-27" r="4" fill="#f6d57a"/></g>`;
  const santaHat = (x, y) => `<g transform="translate(${x} ${y}) rotate(14) scale(.5) translate(-30 -74)"><path d="M10 66 C12 40 22 14 36 10 C46 7 54 16 56 30 C50 22 44 20 40 26 C46 40 48 54 50 66 Z" fill="#d94b4b"/><path d="M36 10 C46 7 54 16 56 30 C52 26 47 25 44 28" fill="#c23c3c"/><rect x="4" y="60" width="52" height="14" rx="7" fill="#fff" stroke="#f0e6e6" stroke-width="1.5"/><circle cx="55" cy="33" r="8" fill="#fff" stroke="#f0e6e6" stroke-width="1.5"/></g>`;
  const partyTilt = (x, y) => `<g transform="translate(${x} ${y}) rotate(14) scale(.5) translate(-30 -74)"><polygon points="30,8 52,72 8,72" fill="#e88c8c"/><path d="M19 40 L41 40 L45 52 L15 52 Z" fill="#fff"/><path d="M12 62 L48 62 L50 68 L10 68 Z" fill="#fff" opacity=".9"/><ellipse cx="30" cy="73" rx="24" ry="5" fill="#d46f6f"/><circle cx="30" cy="8" r="8" fill="#f2c14e"/></g>`;
  const chefHat = (x, y) => `<g transform="translate(${x} ${y})"><circle cx="-11" cy="-10" r="10" fill="#fff" stroke="#e9e1d8" stroke-width="2"/><circle cx="11" cy="-10" r="10" fill="#fff" stroke="#e9e1d8" stroke-width="2"/><circle cx="0" cy="-16" r="12" fill="#fff" stroke="#e9e1d8" stroke-width="2"/><rect x="-16" y="-6" width="32" height="10" rx="4" fill="#fff" stroke="#e9e1d8" stroke-width="2"/></g>`;

  const C = {};
  // 主角：可麗露
  C.canele = (o = {}) => wrap(`
    <ellipse cx="60" cy="112" rx="34" ry="5" fill="#000" opacity=".08"/>
    <path d="M28 104 Q24 62 34 40 Q60 28 86 40 Q96 62 92 104 Q60 114 28 104 Z" fill="#a8582f"/>
    <path d="M38 104 Q35 70 41 44 M50 108 Q48 70 51 38 M70 108 Q72 70 69 38 M82 104 Q85 70 79 44" stroke="#8c4322" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="60" cy="40" rx="27" ry="10" fill="#c9773f"/>
    <ellipse cx="60" cy="38" rx="17" ry="5.5" fill="#7a3518"/>
    <g>${face(60, 70, 1.15, o.mood)}</g>
    ${o.hat === 'party' ? partyHat(60, 32) : ''}${o.hat === 'chef' ? chefHat(60, 32) : ''}${o.hat === 'santa' ? santaHat(70, 36) : ''}${o.hat === 'party2' ? partyTilt(70, 36) : ''}`);
  // NPC Tony：戴廚師帽的可麗露
  C.tony = (o = {}) => C.canele({ ...o, hat: o.hat || 'chef' });
  C.financier = (o = {}) => wrap(`
    <ellipse cx="60" cy="104" rx="40" ry="5" fill="#000" opacity=".08"/>
    <path d="M18 98 L26 54 Q60 44 94 54 L102 98 Q60 106 18 98 Z" fill="#e6b45f"/>
    <path d="M26 54 Q60 44 94 54 Q60 62 26 54 Z" fill="#f1cd83"/>
    <path d="M36 52 l4 -3 M56 49 l3 -3 M76 51 l4 -3" stroke="#d29a44" stroke-width="3" stroke-linecap="round"/>
    ${face(60, 74, 1, o.mood)}${o.hat === 'party' ? partyHat(60, 50) : ''}${o.hat === 'santa' ? santaHat(66, 54) : ''}`);
  C.brulee = (o = {}) => wrap(`
    <ellipse cx="60" cy="106" rx="42" ry="5" fill="#000" opacity=".08"/>
    <path d="M16 60 L24 100 Q60 110 96 100 L104 60 Z" fill="#fbf6ee"/>
    <path d="M22 76 Q60 84 98 76" stroke="#7fb3d5" stroke-width="3" fill="none"/>
    <ellipse cx="60" cy="60" rx="44" ry="12" fill="#fbf6ee"/>
    <ellipse cx="60" cy="59" rx="38" ry="9" fill="#d98d3a"/>
    <path d="M40 57 l8 3 M62 55 l10 2 M78 61 l-6 1" stroke="#b46a22" stroke-width="2.5" stroke-linecap="round"/>
    ${face(60, 86, .95, o.mood)}${o.hat === 'party' ? partyHat(60, 50) : ''}${o.hat === 'santa' ? santaHat(66, 54) : ''}`);
  C.montblanc = (o = {}) => wrap(`
    <ellipse cx="60" cy="110" rx="34" ry="5" fill="#000" opacity=".08"/>
    <path d="M28 96 L32 108 Q60 114 88 108 L92 96 Z" fill="#c98a5a"/>
    <path d="M26 98 Q22 64 60 26 Q98 64 94 98 Q60 104 26 98 Z" fill="#b98a68"/>
    <path d="M32 90 Q60 80 88 90 M34 78 Q60 66 86 78 M40 64 Q60 52 80 64 M48 50 Q60 40 72 50" stroke="#9b6e4e" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="60" cy="24" r="8" fill="#fff"/><circle cx="62" cy="20" r="5" fill="#e3b04b"/>
    ${face(60, 82, .95, o.mood)}${o.hat === 'party' ? partyHat(60, 22) : ''}${o.hat === 'santa' ? santaHat(66, 26) : ''}`);
  C.lemontart = (o = {}) => wrap(`
    <ellipse cx="60" cy="104" rx="44" ry="5" fill="#000" opacity=".08"/>
    <path d="M14 66 L20 96 Q60 108 100 96 L106 66 Z" fill="#e7b56c"/>
    <path d="M18 70 q4 -6 8 0 q4 -6 8 0 q4 -6 8 0 q4 -6 8 0 q4 -6 8 0 q4 -6 8 0 q4 -6 8 0 q4 -6 8 0 q4 -6 8 0 q4 -6 8 0 q4 -6 8 0" stroke="#d39a4a" stroke-width="3" fill="none"/>
    <ellipse cx="60" cy="64" rx="46" ry="12" fill="#e7b56c"/>
    <ellipse cx="60" cy="62" rx="40" ry="9" fill="#f9e27a"/>
    <path d="M50 52 Q58 40 70 50 Q60 56 50 52 Z" fill="#fff" opacity=".9"/>
    ${face(60, 84, .95, o.mood)}${o.hat === 'party' ? partyHat(60, 48) : ''}${o.hat === 'santa' ? santaHat(66, 52) : ''}`);
  C.madeleine = (o = {}) => wrap(`
    <ellipse cx="60" cy="106" rx="40" ry="5" fill="#000" opacity=".08"/>
    <path d="M60 22 Q104 30 104 78 Q100 100 60 102 Q20 100 16 78 Q16 30 60 22 Z" fill="#eebd6c"/>
    <path d="M60 28 L60 98 M60 28 L36 96 M60 28 L84 96 M60 28 L22 82 M60 28 L98 82" stroke="#d9a24d" stroke-width="3" opacity=".7"/>
    <ellipse cx="60" cy="70" rx="26" ry="18" fill="#eebd6c"/>
    ${face(60, 68, 1, o.mood)}${o.hat === 'party' ? partyHat(60, 24) : ''}${o.hat === 'santa' ? santaHat(66, 28) : ''}`);
  C.souffle = (o = {}) => wrap(`
    <ellipse cx="60" cy="110" rx="36" ry="5" fill="#000" opacity=".08"/>
    <path d="M24 60 L28 106 Q60 114 92 106 L96 60 Z" fill="#fff" stroke="#efe7dc" stroke-width="2"/>
    <path d="M30 64 v38 M42 66 v40 M54 66 v41 M66 66 v41 M78 66 v40 M90 64 v38" stroke="#efe7dc" stroke-width="3"/>
    <path d="M20 62 Q16 28 60 20 Q104 28 100 62 Q60 72 20 62 Z" fill="#f6d79a"/>
    <path d="M30 40 Q60 30 90 40" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"/>
    <circle cx="44" cy="30" r="2" fill="#fff"/><circle cx="76" cy="34" r="2" fill="#fff"/><circle cx="60" cy="26" r="2" fill="#fff"/>
    ${face(60, 48, 1, o.mood)}${o.hat === 'party' ? partyHat(60, 22) : ''}${o.hat === 'santa' ? santaHat(66, 26) : ''}`);
  // 螞蟻軍團
  C.ant = () => wrap(`
    <ellipse cx="60" cy="108" rx="40" ry="5" fill="#000" opacity=".08"/>
    <path d="M44 78 l-14 24 M60 80 l0 26 M76 78 l14 24" stroke="#3a2c2c" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="88" cy="74" rx="20" ry="16" fill="#5a4646"/>
    <ellipse cx="60" cy="72" rx="14" ry="11" fill="#5a4646"/>
    <circle cx="34" cy="58" r="20" fill="#6b5555"/>
    <path d="M26 40 q-6 -16 -16 -18 M40 40 q4 -16 14 -20" stroke="#3a2c2c" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="26" cy="56" r="3.2" fill="#fff"/><circle cx="40" cy="56" r="3.2" fill="#fff"/>
    <circle cx="27" cy="57" r="1.8" fill="#222"/><circle cx="41" cy="57" r="1.8" fill="#222"/>
    <path d="M28 67 q6 4 12 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M8 46 l10 4" stroke="#c0392b" stroke-width="5" stroke-linecap="round"/>`);

  // 材料圖示
  const I = {};
  I.vanilla = () => wrap(`<path d="M30 96 Q50 60 92 22" stroke="#3b2a1e" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M40 92 Q58 60 96 30" stroke="#5a3f2b" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M70 40 q16 -18 30 -10 q-8 16 -30 10z" fill="#9ccf9a"/><circle cx="34" cy="92" r="4" fill="#f6e3b0"/>`);
  I.milk = () => wrap(`<path d="M40 30 h40 v12 l10 16 v48 q0 6 -6 6 h-48 q-6 0 -6 -6 v-48 l10 -16z" fill="#fff" stroke="#cfe0ef" stroke-width="3"/><rect x="40" y="24" width="40" height="10" rx="3" fill="#8fb7dd"/><rect x="34" y="66" width="52" height="24" rx="6" fill="#d6e8f7"/><text x="60" y="83" font-size="14" text-anchor="middle" fill="#5a86b4" font-family="sans-serif">MILK</text>`);
  I.egg = () => wrap(`<ellipse cx="60" cy="64" rx="32" ry="40" fill="#fff4e2" stroke="#ecd9b6" stroke-width="3"/><ellipse cx="50" cy="46" rx="8" ry="12" fill="#fff" opacity=".8"/>`);
  I.flour = () => wrap(`<path d="M28 40 q32 -14 64 0 l6 60 q-38 12 -76 0z" fill="#f3ead8" stroke="#d9c9a8" stroke-width="3"/><path d="M34 36 q26 -18 52 0" stroke="#d9c9a8" stroke-width="3" fill="none"/><path d="M60 58 q-8 10 0 22 q8 -12 0 -22 M50 64 q4 10 10 12 M70 64 q-4 10 -10 12" stroke="#c9a86a" stroke-width="3" fill="none"/>`);
  I.salt = () => wrap(`<path d="M44 30 h32 l4 14 v52 q0 8 -8 8 h-24 q-8 0 -8 -8 v-52z" fill="#eef4fb" stroke="#bcd0e6" stroke-width="3"/><path d="M42 30 q18 -12 36 0" fill="#9fb9d6"/><circle cx="54" cy="24" r="2" fill="#9fb9d6"/><circle cx="66" cy="24" r="2" fill="#9fb9d6"/><rect x="50" y="60" width="20" height="20" rx="3" fill="#fff" transform="rotate(20 60 70)"/>`);
  I.sugar = () => wrap(`<rect x="24" y="52" width="32" height="32" rx="6" fill="#fff" stroke="#f0d5d5" stroke-width="3"/><rect x="64" y="52" width="32" height="32" rx="6" fill="#fff" stroke="#f0d5d5" stroke-width="3"/><rect x="44" y="22" width="32" height="32" rx="6" fill="#fde7ec" stroke="#f0c4cc" stroke-width="3"/>`);
  I.rum = () => wrap(`<path d="M50 16 h20 v22 q16 8 16 26 v38 q0 6 -6 6 h-40 q-6 0 -6 -6 v-38 q0 -18 16 -26z" fill="#9b4a2a"/><rect x="48" y="10" width="24" height="10" rx="3" fill="#5a2a18"/><rect x="38" y="64" width="44" height="26" rx="5" fill="#f6e3b0"/><text x="60" y="82" font-size="13" text-anchor="middle" fill="#7a3518" font-family="serif">RUM</text>`);
  I.butter = () => wrap(`<path d="M18 70 l24 -26 h60 l-24 26z" fill="#fff2a8"/><path d="M18 70 h60 v26 h-60z" fill="#f7dc6f"/><path d="M78 70 l24 -26 v26 l-24 26z" fill="#eecb4a"/><rect x="14" y="94" width="92" height="8" rx="4" fill="#cfe0ef"/>`);
  I.matcha = (on = true) => wrap(`<path d="M24 46 h72 l-8 46 q-2 10 -12 10 h-32 q-10 0 -12 -10z" fill="${on ? '#d9c9b0' : '#eee'}"/><ellipse cx="60" cy="46" rx="36" ry="10" fill="${on ? '#7fae5a' : '#ddd'}"/><path d="M50 30 q4 -10 0 -18 M66 30 q4 -10 0 -18" stroke="${on ? '#cfe3c0' : '#eee'}" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  I.caneleIcon = (on = true) => on ? C.canele() : wrap(`<path d="M28 104 Q24 62 34 40 Q60 28 86 40 Q96 62 92 104 Q60 114 28 104 Z" fill="#e8e1dc"/><ellipse cx="60" cy="40" rx="27" ry="10" fill="#f2ece8"/>`);
  I.souffleIcon = (on = true) => on ? C.souffle() : wrap(`<path d="M24 60 L28 106 Q60 114 92 106 L96 60 Z" fill="#eee"/><path d="M20 62 Q16 28 60 20 Q104 28 100 62 Q60 72 20 62 Z" fill="#e8e1dc"/>`);
  // Q 版聖誕樹（有表情）
  I.tree = () => wrap(`<ellipse cx="60" cy="112" rx="34" ry="5" fill="#000" opacity=".08"/>
    <rect x="52" y="94" width="16" height="16" rx="3" fill="#a0673f"/>
    <path d="M60 14 L94 58 L80 58 L102 92 Q60 102 18 92 L40 58 L26 58 Z" fill="#7cbf8a" stroke="#5fa06e" stroke-width="2" stroke-linejoin="round"/>
    <path d="M36 62 Q60 72 86 60" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
    <path d="M28 88 Q60 98 94 86" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
    <circle cx="46" cy="46" r="4.5" fill="#e88c8c"/><circle cx="78" cy="78" r="4.5" fill="#f2c14e"/><circle cx="36" cy="80" r="4.5" fill="#e88c8c"/><circle cx="70" cy="42" r="3.5" fill="#f2c14e"/>
    <circle cx="51" cy="70" r="3.2" fill="#4a2c22"/><circle cx="69" cy="70" r="3.2" fill="#4a2c22"/><circle cx="52" cy="69" r="1" fill="#fff"/><circle cx="70" cy="69" r="1" fill="#fff"/>
    <path d="M55 77 Q60 81 65 77" stroke="#4a2c22" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="45" cy="75" rx="4" ry="2.5" fill="#f4a3a3" opacity=".8"/><ellipse cx="75" cy="75" rx="4" ry="2.5" fill="#f4a3a3" opacity=".8"/>
    <path d="M60 4 L63.5 12 L72 12.5 L65.5 18 L67.5 26 L60 21.5 L52.5 26 L54.5 18 L48 12.5 L56.5 12 Z" fill="#f2c14e" stroke="#e0a92e" stroke-width="1"/>`);
  // Q 版小黑熊（原創，不是官方熊本熊）
  I.bear = () => wrap(`<circle cx="30" cy="34" r="14" fill="#2b2421"/><circle cx="90" cy="34" r="14" fill="#2b2421"/><circle cx="30" cy="34" r="6" fill="#4a3d38"/><circle cx="90" cy="34" r="6" fill="#4a3d38"/>
    <ellipse cx="60" cy="68" rx="42" ry="38" fill="#2b2421"/>
    <ellipse cx="60" cy="80" rx="17" ry="12" fill="#fff"/><ellipse cx="60" cy="75" rx="6" ry="4" fill="#2b2421"/>
    <path d="M55 84 Q60 88 65 84" stroke="#2b2421" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="44" cy="62" r="7" fill="#fff"/><circle cx="76" cy="62" r="7" fill="#fff"/><circle cx="45" cy="63" r="3.5" fill="#2b2421"/><circle cx="77" cy="63" r="3.5" fill="#2b2421"/>
    <ellipse cx="34" cy="80" rx="7" ry="4.5" fill="#f4a3a3" opacity=".85"/><ellipse cx="86" cy="80" rx="7" ry="4.5" fill="#f4a3a3" opacity=".85"/>`);
  I.bigCanele = () => wrap(`<defs><radialGradient id="gl" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#fff7d6"/><stop offset="1" stop-color="#fff7d6" stop-opacity="0"/></radialGradient></defs><circle cx="60" cy="60" r="58" fill="url(#gl)"/>` + C.canele({ mood: 'open' }).replace(/^<svg[^>]*>|<\/svg>$/g, ''));


  // 禮物插圖（Q 版）
  const G = {};
  const cheeks = (cx, cy, s = 1) => face(cx, cy, s);
  G.perfume = () => wrap(`
    <ellipse cx="60" cy="110" rx="30" ry="5" fill="#000" opacity=".08"/>
    <rect x="50" y="14" width="20" height="16" rx="4" fill="#e8b04b"/><rect x="54" y="28" width="12" height="10" fill="#f3d9a0"/>
    <path d="M30 52 Q30 38 46 38 H74 Q90 38 90 52 V96 Q90 108 76 108 H44 Q30 108 30 96 Z" fill="#f7c6d0" opacity=".95"/>
    <path d="M30 70 H90 V96 Q90 108 76 108 H44 Q30 108 30 96 Z" fill="#ee9fb2"/>
    <path d="M38 48 Q40 44 46 44" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>
    ${cheeks(60, 80, .95)}
    <circle cx="98" cy="30" r="4" fill="#f7c6d0"/><circle cx="104" cy="44" r="3" fill="#f7c6d0" opacity=".7"/><circle cx="96" cy="16" r="2.5" fill="#f7c6d0" opacity=".6"/>`);
  G.sleepwear = () => wrap(`
    <path d="M60 10 q8 0 8 8 q0 6 -8 8 v6" stroke="#9a8578" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M60 32 L22 46 Q16 48 18 54 L22 60 L40 52 V100 Q60 108 80 100 V52 L98 60 L102 54 Q104 48 98 46 Z" fill="#e88c8c"/>
    <path d="M40 52 Q60 64 80 52" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="3 4"/>
    <path d="M40 96 q5 -5 10 0 q5 -5 10 0 q5 -5 10 0 q5 -5 10 0" stroke="#fff" stroke-width="3" fill="none"/>
    <path d="M54 40 q6 6 12 0" stroke="#fff" stroke-width="3" fill="none"/><circle cx="60" cy="47" r="3" fill="#fff"/>
    ${cheeks(60, 74, .9)}`);
  G.strap = () => wrap(`
    <ellipse cx="60" cy="110" rx="36" ry="5" fill="#000" opacity=".08"/>
    <rect x="46" y="4" width="28" height="40" rx="10" fill="#f3c9c9"/><rect x="46" y="76" width="28" height="40" rx="10" fill="#f3c9c9"/>
    <circle cx="60" cy="14" r="2.5" fill="#d79a9a"/><circle cx="60" cy="24" r="2.5" fill="#d79a9a"/>
    <rect x="30" y="34" width="60" height="52" rx="18" fill="#4a3428"/><rect x="36" y="40" width="48" height="40" rx="13" fill="#fff7ee"/>
    ${cheeks(60, 58, .85)}
    <text x="60" y="102" font-size="9" text-anchor="middle" fill="#a2655e" font-family="sans-serif" font-weight="700">Ariel Yu</text>`);
  G.pokebox = () => wrap(`
    <ellipse cx="60" cy="110" rx="40" ry="5" fill="#000" opacity=".08"/>
    <rect x="20" y="48" width="80" height="58" rx="8" fill="#f9d64a"/><rect x="14" y="36" width="92" height="18" rx="6" fill="#f6c933"/>
    <rect x="54" y="36" width="12" height="70" fill="#e85a4f"/>
    <path d="M60 36 q-22 -26 -30 -6 q10 8 30 6 q20 2 30 -6 q-8 -20 -30 6z" fill="#e85a4f"/>
    <path d="M30 62 l10 0 -6 10 8 0 -14 18 4 -13 -7 0z" fill="#fff6c8" stroke="#e0a92a" stroke-width="1.5"/>
    ${cheeks(80, 76, .8)}`);
  G.party = () => wrap(`
    <path d="M10 22 Q60 40 110 22" stroke="#c9a27c" stroke-width="2" fill="none"/>
    <path d="M18 25 l8 14 8 -11z M40 31 l6 14 10 -11z M64 33 l6 14 8 -13z M88 28 l4 14 10 -12z" fill="#e88c8c"/>
    <path d="M28 28 l8 13 7 -10z M52 33 l7 14 8 -12z M76 31 l6 14 9 -12z" fill="#9cc9a4"/>
    <ellipse cx="40" cy="70" rx="17" ry="20" fill="#f7a8b8"/><path d="M40 90 q-4 10 2 22" stroke="#c9a27c" stroke-width="2" fill="none"/>
    <ellipse cx="78" cy="64" rx="19" ry="22" fill="#f6d57a"/><path d="M78 86 q5 12 -2 26" stroke="#c9a27c" stroke-width="2" fill="none"/>
    <ellipse cx="34" cy="62" rx="4" ry="7" fill="#fff" opacity=".6"/><ellipse cx="71" cy="55" rx="4" ry="8" fill="#fff" opacity=".6"/>
    ${face(78, 64, .75)}`);
  G.stamp = () => wrap(`
    <ellipse cx="60" cy="112" rx="46" ry="5" fill="#000" opacity=".08"/>
    <rect x="62" y="60" width="50" height="36" rx="4" fill="#fffdf8" stroke="#e3d4c4" stroke-width="2" transform="rotate(8 87 78)"/>
    <circle cx="98" cy="84" r="7" fill="none" stroke="#e85a4f" stroke-width="2" transform="rotate(8 87 78)"/>
    <path d="M70 70 h22 M70 78 h18" stroke="#d6c4b2" stroke-width="2" transform="rotate(8 87 78)"/>
    <rect x="8" y="88" width="38" height="18" rx="5" fill="#7a3b2e"/><rect x="12" y="91" width="30" height="8" rx="3" fill="#e85a4f"/>
    <path d="M38 24 Q38 10 50 10 Q62 10 62 24 V56 H38 Z" fill="#c98a5a"/>
    <rect x="30" y="54" width="40" height="14" rx="4" fill="#a86b45"/><rect x="32" y="68" width="36" height="10" rx="3" fill="#e85a4f"/>
    ${face(50, 32, .7)}`);
  G.xmas = () => wrap(`
    <ellipse cx="60" cy="112" rx="40" ry="5" fill="#000" opacity=".08"/>
    <rect x="18" y="74" width="30" height="34" rx="4" fill="#9cc9a4"/><rect x="30" y="74" width="6" height="34" fill="#fff"/>
    <rect x="76" y="80" width="28" height="28" rx="4" fill="#f6d57a"/><rect x="87" y="80" width="6" height="28" fill="#e85a4f"/>
    <path d="M40 40 Q34 104 44 108 H80 Q90 104 82 40 Z" fill="#d9534f"/>
    <path d="M36 42 Q60 30 86 42 Q60 52 36 42 Z" fill="#b63c38"/>
    <path d="M46 36 q14 -18 30 0" stroke="#f6d57a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M60 52 q-10 -10 -14 0 q4 6 14 0 q10 6 14 0 q-4 -10 -14 0z" fill="#f6d57a"/>
    <circle cx="60" cy="16" r="3" fill="#f6d57a"/><path d="M60 8 v16 M52 16 h16" stroke="#f6d57a" stroke-width="2"/>
    ${face(62, 80, .85)}`);
  G.video = () => wrap(`
    <ellipse cx="60" cy="112" rx="44" ry="5" fill="#000" opacity=".08"/>
    <rect x="14" y="22" width="92" height="66" rx="12" fill="#4a3428"/><rect x="20" y="28" width="80" height="54" rx="8" fill="#fde8e8"/>
    <path d="M60 72 C40 58 42 42 52 42 Q58 42 60 50 Q62 42 68 42 C78 42 80 58 60 72 Z" fill="#e88c8c"/>
    <circle cx="88" cy="38" r="8" fill="#fff"/><path d="M85 33 L93 38 L85 43 Z" fill="#e88c8c"/>
    <rect x="44" y="88" width="32" height="8" fill="#6b4a3a"/><rect x="34" y="96" width="52" height="8" rx="4" fill="#6b4a3a"/>
    <text x="34" y="44" font-size="10" fill="#c96a6a" font-family="sans-serif" font-weight="800">4</text>`);
  window.ART = { C, I, G, CAST: ['financier', 'brulee', 'montblanc', 'lemontart', 'madeleine', 'souffle'], ING: ['vanilla', 'milk', 'egg', 'flour', 'salt', 'sugar', 'rum', 'butter'] };
})();
