// art.js — every picture in the game, drawn as inline SVG by hand: the chef,
// the diners of the Hungry Court, card illustrations and UI icons.
// No image files, no fonts, nothing loaded over the network.

const OUT = 'stroke="#241016" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';

export function chefSVG() {
  return `<svg viewBox="0 0 220 260" width="212" height="252" role="img" aria-label="You, the chef-knight">
  <path d="M62 252 L74 150 L146 150 L158 252 Z" fill="#f4ead2" ${OUT}/>
  <path d="M74 150 L146 150 L150 196 L70 196 Z" fill="#b3241a" ${OUT}/>
  <path d="M70 196 L150 196 L154 252 L66 252 Z" fill="#7a3a55" ${OUT}/>
  <circle cx="110" cy="168" r="7" fill="#ffd98a" ${OUT}/>
  <circle cx="110" cy="188" r="7" fill="#ffd98a" ${OUT}/>
  <path d="M66 158 Q30 178 26 214" fill="none" ${OUT}/>
  <circle cx="26" cy="218" r="13" fill="#f2c49b" ${OUT}/>
  <path d="M154 158 Q192 140 198 104" fill="none" ${OUT}/>
  <g transform="rotate(24 198 96)">
    <rect x="192" y="52" width="12" height="46" rx="5" fill="#c98f2e" ${OUT}/>
    <path d="M186 52 L186 22 M198 52 L198 16 M210 52 L210 22" fill="none" ${OUT}/>
    <path d="M186 34 Q198 44 210 34" fill="none" ${OUT}/>
  </g>
  <circle cx="110" cy="112" r="37" fill="#f2c49b" ${OUT}/>
  <circle cx="96" cy="110" r="4.5" fill="#241016"/>
  <circle cx="124" cy="110" r="4.5" fill="#241016"/>
  <path d="M96 128 Q110 138 124 128" fill="none" ${OUT}/>
  <path d="M78 122 Q84 118 88 123 M132 122 Q138 118 142 123" fill="none" stroke="#e08a6a" stroke-width="5" stroke-linecap="round"/>
  <path d="M74 92 Q58 58 88 48 Q92 28 110 28 Q128 28 132 48 Q162 58 146 92 Q128 80 110 80 Q92 80 74 92 Z" fill="#fffaf0" ${OUT}/>
  <rect x="72" y="86" width="76" height="14" rx="7" fill="#e8dcc2" ${OUT}/>
  <path d="M88 140 L110 156 L132 140 L126 128 L110 138 L94 128 Z" fill="#2e8f57" ${OUT}/>
  </svg>`;
}

const CREATURES = {
  imp: `<path d="M110 246 Q48 246 44 176 Q40 104 78 74 Q66 40 40 26 Q74 22 92 48 Q110 34 128 48 Q146 22 180 26 Q154 40 142 74 Q180 104 176 176 Q172 246 110 246 Z" fill="#c94f36" ${OUT}/>
  <ellipse cx="110" cy="196" rx="46" ry="40" fill="#f2c49b" ${OUT}/>
  <path d="M64 148 Q110 196 156 148 Q150 190 110 192 Q70 190 64 148 Z" fill="#5c1408" ${OUT}/>
  <path d="M78 158 L88 158 L83 174 Z M104 166 L114 166 L109 182 Z M130 158 L140 158 L135 174 Z" fill="#fff6e0" ${OUT}/>
  <circle cx="82" cy="104" r="13" fill="#fff6e0" ${OUT}/><circle cx="138" cy="104" r="13" fill="#fff6e0" ${OUT}/>
  <circle cx="84" cy="106" r="6" fill="#241016"/><circle cx="136" cy="106" r="6" fill="#241016"/>
  <path d="M62 84 L96 96 M158 84 L124 96" fill="none" ${OUT}/>
  <path d="M46 190 Q18 200 14 228 M174 190 Q202 200 206 228" fill="none" ${OUT}/>
  <circle cx="14" cy="232" r="11" fill="#c94f36" ${OUT}/><circle cx="206" cy="232" r="11" fill="#c94f36" ${OUT}/>`,
  lurker: `<path d="M110 248 Q40 248 38 168 Q36 92 84 62 Q110 44 136 62 Q184 92 182 168 Q180 248 110 248 Z" fill="#5a6e46" ${OUT}/>
  <path d="M52 120 Q30 96 34 62 M168 120 Q190 96 186 62" fill="none" ${OUT}/>
  <circle cx="34" cy="56" r="14" fill="#8fae6a" ${OUT}/><circle cx="186" cy="56" r="14" fill="#8fae6a" ${OUT}/>
  <ellipse cx="110" cy="204" rx="50" ry="36" fill="#c9d8a8" ${OUT}/>
  <path d="M58 150 Q110 184 162 150 L156 176 Q110 202 64 176 Z" fill="#2c3a1c" ${OUT}/>
  <path d="M72 158 L84 158 L78 176 Z M136 158 L148 158 L142 176 Z" fill="#fff6e0" ${OUT}/>
  <circle cx="84" cy="104" r="15" fill="#ffe28a" ${OUT}/><circle cx="136" cy="104" r="15" fill="#ffe28a" ${OUT}/>
  <rect x="81" y="92" width="6" height="24" rx="3" fill="#241016"/><rect x="133" y="92" width="6" height="24" rx="3" fill="#241016"/>
  <path d="M84 66 Q110 52 136 66" fill="none" stroke="#8fae6a" stroke-width="9" stroke-linecap="round"/>
  <circle cx="66" cy="134" r="7" fill="#42542e"/><circle cx="154" cy="134" r="7" fill="#42542e"/><circle cx="110" cy="84" r="6" fill="#42542e"/>`,
  hag: `<path d="M110 248 L58 248 Q66 170 84 138 L136 138 Q154 170 162 248 Z" fill="#4a2c5e" ${OUT}/>
  <path d="M84 138 L110 196 L136 138 L124 132 L110 160 L96 132 Z" fill="#2e1a3d" ${OUT}/>
  <circle cx="110" cy="100" r="38" fill="#a8c686" ${OUT}/>
  <path d="M72 92 Q60 40 110 34 Q160 40 148 92 Q138 66 110 66 Q82 66 72 92 Z" fill="#d8d2c4" ${OUT}/>
  <circle cx="94" cy="98" r="5" fill="#241016"/><circle cx="126" cy="98" r="5" fill="#241016"/>
  <path d="M84 86 L102 92 M136 86 L118 92" fill="none" ${OUT}/>
  <path d="M110 104 Q104 120 114 124" fill="none" ${OUT}/>
  <path d="M92 134 Q110 144 128 134" fill="none" ${OUT}/>
  <path d="M100 140 L106 140 L103 152 Z" fill="#fff6e0" ${OUT}/>
  <path d="M64 176 Q30 190 24 220 M156 176 Q190 190 196 220" fill="none" ${OUT}/>
  <path d="M24 220 L10 196 M24 220 L38 198" fill="none" ${OUT}/>
  <ellipse cx="110" cy="232" rx="52" ry="18" fill="#241016"/>
  <path d="M66 224 Q110 204 154 224 L148 244 Q110 256 72 244 Z" fill="#38303f" ${OUT}/>
  <ellipse cx="110" cy="224" rx="44" ry="11" fill="#7fae3a" ${OUT}/>
  <circle cx="92" cy="220" r="6" fill="#b9e69a"/><circle cx="126" cy="226" r="5" fill="#b9e69a"/>`,
  crab: `<ellipse cx="110" cy="168" rx="76" ry="62" fill="#d95f36" ${OUT}/>
  <path d="M40 150 Q110 108 180 150" fill="none" stroke="#a83c1c" stroke-width="8"/>
  <path d="M52 190 Q110 156 168 190" fill="none" stroke="#a83c1c" stroke-width="8"/>
  <circle cx="84" cy="96" r="16" fill="#fff6e0" ${OUT}/><circle cx="136" cy="96" r="16" fill="#fff6e0" ${OUT}/>
  <path d="M84 110 L84 128 M136 110 L136 128" fill="none" ${OUT}/>
  <circle cx="84" cy="94" r="7" fill="#241016"/><circle cx="136" cy="94" r="7" fill="#241016"/>
  <path d="M78 196 Q110 218 142 196 L136 216 Q110 230 84 216 Z" fill="#5c1408" ${OUT}/>
  <path d="M92 204 L100 204 L96 216 Z M120 204 L128 204 L124 216 Z" fill="#fff6e0" ${OUT}/>
  <path d="M38 150 Q6 138 8 104 Q10 76 36 78 Q56 80 52 104 Q48 124 30 122 Q44 132 52 128" fill="#e87a4a" ${OUT}/>
  <path d="M182 150 Q214 138 212 104 Q210 76 184 78 Q164 80 168 104 Q172 124 190 122 Q176 132 168 128" fill="#e87a4a" ${OUT}/>
  <path d="M56 224 L38 248 M84 232 L74 252 M136 232 L146 252 M164 224 L182 248" fill="none" ${OUT}/>`,
  eel: `<path d="M58 250 Q40 190 78 160 Q116 130 96 96 Q78 64 110 44 Q150 20 176 52 Q198 80 176 112 Q158 138 128 132" fill="none" stroke="#241016" stroke-width="40" stroke-linecap="round"/>
  <path d="M58 250 Q40 190 78 160 Q116 130 96 96 Q78 64 110 44 Q150 20 176 52 Q198 80 176 112 Q158 138 128 132" fill="none" stroke="#3f9d94" stroke-width="31" stroke-linecap="round"/>
  <circle cx="162" cy="66" r="27" fill="#3f9d94" ${OUT}/>
  <path d="M140 84 Q168 104 196 80 Q192 110 164 112 Q140 112 140 84 Z" fill="#123f3a" ${OUT}/>
  <path d="M152 90 L160 90 L156 102 Z M176 88 L184 86 L182 100 Z" fill="#fff6e0" ${OUT}/>
  <circle cx="150" cy="58" r="6" fill="#241016"/>
  <path d="M138 44 L162 52" fill="none" ${OUT}/>
  <path d="M70 196 Q92 186 104 198 M96 130 Q118 122 128 134" fill="none" stroke="#a8e6dd" stroke-width="7" stroke-linecap="round"/>
  <path d="M44 236 Q30 252 14 250 M58 250 Q52 262 40 262" fill="none" ${OUT}/>`,
  sommelier: `<path d="M110 250 L64 250 Q70 168 88 140 L132 140 Q150 168 156 250 Z" fill="#2c2c3a" ${OUT}/>
  <path d="M88 140 L110 210 L132 140 L118 134 L110 168 L102 134 Z" fill="#f4ead2" ${OUT}/>
  <path d="M102 150 L110 142 L118 150 L110 196 Z" fill="#8f1408" ${OUT}/>
  <circle cx="110" cy="102" r="36" fill="#e8b98a" ${OUT}/>
  <path d="M74 96 Q72 58 110 56 Q148 58 146 96 Q146 74 110 72 Q74 74 74 96 Z" fill="#38303f" ${OUT}/>
  <circle cx="95" cy="102" r="4.5" fill="#241016"/><circle cx="125" cy="102" r="4.5" fill="#241016"/>
  <path d="M86 90 Q95 86 104 90 M116 90 Q125 86 134 90" fill="none" ${OUT}/>
  <path d="M92 126 Q110 118 128 126 Q124 140 110 140 Q96 140 92 126 Z" fill="#38303f" ${OUT}/>
  <circle cx="132" cy="104" r="15" fill="none" stroke="#ffd98a" stroke-width="3.5"/>
  <path d="M142 116 L152 132" fill="none" stroke="#ffd98a" stroke-width="3.5"/>
  <path d="M66 172 Q34 186 30 216" fill="none" ${OUT}/>
  <g transform="translate(196 150)">
    <path d="M-18 -44 Q-20 -6 0 -4 Q20 -6 18 -44 Z" fill="#8f1408" ${OUT}/>
    <path d="M0 -4 L0 26 M-16 30 L16 30" fill="none" ${OUT}/>
    <path d="M-18 -44 Q0 -34 18 -44" fill="none" stroke="#ffd98a" stroke-width="4"/>
  </g>
  <path d="M154 172 Q184 168 196 152" fill="none" ${OUT}/>`,
  golem: `<rect x="52" y="118" width="116" height="128" rx="20" fill="#5c5266" ${OUT}/>
  <rect x="70" y="56" width="80" height="70" rx="16" fill="#6e6378" ${OUT}/>
  <circle cx="92" cy="88" r="8" fill="#ffb35a" ${OUT}/><circle cx="128" cy="88" r="8" fill="#ffb35a" ${OUT}/>
  <rect x="84" y="106" width="52" height="12" rx="6" fill="#241016"/>
  <path d="M92 106 L92 118 M104 106 L104 118 M116 106 L116 118 M128 106 L128 118" stroke="#9a8f9e" stroke-width="3"/>
  <circle cx="110" cy="178" r="34" fill="#38303f" ${OUT}/>
  <circle cx="110" cy="178" r="24" fill="#e06a1e"/>
  <circle cx="110" cy="178" r="13" fill="#ffd27a"/>
  <path d="M52 140 Q18 160 16 206 M168 140 Q202 160 204 206" fill="none" ${OUT}/>
  <rect x="2" y="200" width="30" height="40" rx="10" fill="#5c5266" ${OUT}/>
  <rect x="188" y="200" width="30" height="40" rx="10" fill="#5c5266" ${OUT}/>
  <path d="M84 56 L84 34 M110 56 L110 28 M136 56 L136 34" fill="none" ${OUT}/>
  <path d="M72 34 Q84 22 96 34 M98 28 Q110 14 122 28 M124 34 Q136 22 148 34" fill="none" stroke="#9a8f9e" stroke-width="6" stroke-linecap="round"/>
  <circle cx="74" cy="140" r="5" fill="#ffd98a"/><circle cx="146" cy="140" r="5" fill="#ffd98a"/>`,
  maw: `<path d="M110 252 Q30 252 26 160 Q22 66 110 40 Q198 66 194 160 Q190 252 110 252 Z" fill="#7a2c4a" ${OUT}/>
  <path d="M44 84 Q30 40 58 18 Q66 52 78 66 M176 84 Q190 40 162 18 Q154 52 142 66" fill="#ffd98a" ${OUT}/>
  <ellipse cx="110" cy="168" rx="66" ry="58" fill="#4a0c1c" ${OUT}/>
  <ellipse cx="110" cy="196" rx="40" ry="26" fill="#b3244a"/>
  <path d="M52 138 L68 138 L60 166 Z M84 126 L100 126 L92 156 Z M118 126 L134 126 L126 156 Z M150 138 L166 138 L158 166 Z" fill="#fff6e0" ${OUT}/>
  <path d="M68 216 L82 216 L75 196 Z M102 224 L116 224 L109 202 Z M136 216 L150 216 L143 196 Z" fill="#fff6e0" ${OUT}/>
  <circle cx="72" cy="88" r="14" fill="#ffe28a" ${OUT}/><circle cx="148" cy="88" r="14" fill="#ffe28a" ${OUT}/>
  <circle cx="72" cy="90" r="6.5" fill="#241016"/><circle cx="148" cy="90" r="6.5" fill="#241016"/>
  <path d="M48 66 L92 80 M172 66 L128 80" fill="none" ${OUT}/>
  <path d="M30 196 Q4 210 8 238 M190 196 Q216 210 212 238" fill="none" ${OUT}/>
  <path d="M86 44 L96 26 L110 42 L124 26 L134 44 L128 56 L92 56 Z" fill="#ffd98a" ${OUT}/>`,
};

export function creatureSVG(kind) {
  const inner = CREATURES[kind] || CREATURES.imp;
  return `<svg viewBox="0 0 220 260" width="216" height="255" role="img">${inner}</svg>`;
}

// ---- card illustrations: one bold dish per card, on a serving backdrop ----
const DISH = {
  skewer: ['#7a2c14', '#e87a4a', '<path d="M30 78 L118 22" stroke="#c98f2e" stroke-width="6" stroke-linecap="round"/><circle cx="52" cy="64" r="13" fill="#c94f36"/><circle cx="76" cy="50" r="13" fill="#e8a812"/><circle cx="100" cy="36" r="13" fill="#c94f36"/>'],
  lid: ['#274b5e', '#7ab8d9', '<path d="M24 72 Q70 26 116 72 Z" fill="#bfe6ff"/><circle cx="70" cy="34" r="9" fill="#ffd98a"/><rect x="16" y="72" width="108" height="9" rx="4" fill="#5b9bd5"/>'],
  almond: ['#3d6414', '#a5e85a', '<ellipse cx="52" cy="58" rx="17" ry="26" fill="#e8d8b0" transform="rotate(-18 52 58)"/><ellipse cx="88" cy="52" rx="17" ry="26" fill="#d8c49a" transform="rotate(14 88 52)"/><path d="M40 30 Q70 14 100 30" fill="none" stroke="#a5e85a" stroke-width="6" stroke-linecap="round"/>'],
  soup: ['#6e3a12', '#ffb35a', '<path d="M26 52 L114 52 Q108 84 70 84 Q32 84 26 52 Z" fill="#f4ead2"/><ellipse cx="70" cy="52" rx="44" ry="10" fill="#e06a1e"/><circle cx="56" cy="50" r="5" fill="#ffd27a"/><circle cx="84" cy="54" r="4" fill="#ffd27a"/><path d="M52 38 Q58 28 52 20 M76 38 Q82 28 76 20" fill="none" stroke="#fff6e0" stroke-width="5" stroke-linecap="round"/>'],
  ember: ['#5c1408', '#ff8a3c', '<path d="M28 80 L116 24" stroke="#8a5a2e" stroke-width="6" stroke-linecap="round"/><path d="M62 66 Q48 44 66 30 Q70 46 80 40 Q92 56 78 70 Q68 76 62 66 Z" fill="#ff8a3c"/><path d="M68 62 Q62 50 70 42 Q78 52 74 62 Q70 66 68 62 Z" fill="#ffd27a"/>'],
  pepper: ['#5c2c0c', '#e8a812', '<circle cx="48" cy="56" r="9" fill="#241016"/><circle cx="70" cy="42" r="9" fill="#38303f"/><circle cx="92" cy="58" r="9" fill="#241016"/><circle cx="60" cy="72" r="8" fill="#38303f"/><circle cx="84" cy="76" r="8" fill="#241016"/><path d="M30 26 L48 40 M110 24 L94 40 M70 14 L70 30" stroke="#ffd98a" stroke-width="5" stroke-linecap="round"/>'],
  salt: ['#4a3a5e', '#d8c9ff', '<path d="M52 84 L58 40 L82 40 L88 84 Z" fill="#f4ead2"/><rect x="56" y="28" width="28" height="14" rx="4" fill="#9a8f9e"/><circle cx="64" cy="35" r="2.5" fill="#241016"/><circle cx="76" cy="35" r="2.5" fill="#241016"/><path d="M38 24 L44 34 M102 24 L96 34 M70 12 L70 22" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'],
  peas: ['#1c4a3a', '#7ae8b0', '<circle cx="44" cy="62" r="14" fill="#5da244"/><circle cx="72" cy="48" r="14" fill="#7ac95e"/><circle cx="98" cy="64" r="14" fill="#5da244"/><path d="M34 50 Q44 44 54 50 M62 36 Q72 30 82 36" fill="none" stroke="#e6ffd8" stroke-width="4"/>'],
  cleaver: ['#3a3a4a', '#c9d4e8', '<path d="M36 18 L96 18 L96 58 Q64 70 36 58 Z" fill="#d8e2f0"/><circle cx="84" cy="30" r="6" fill="#3a3a4a"/><rect x="88" y="52" width="14" height="36" rx="6" fill="#8a5a2e" transform="rotate(-24 95 70)"/>'],
  bomb: ['#4a1c2c', '#ff7a9e', '<circle cx="70" cy="60" r="30" fill="#38303f"/><circle cx="58" cy="48" r="9" fill="#6e6378"/><path d="M70 32 Q74 18 88 16" fill="none" stroke="#c98f2e" stroke-width="5"/><path d="M88 8 L92 18 L102 14 L94 22 L100 30 L90 26 L86 34 L84 24 L74 26 L82 18 Z" fill="#ffd27a"/>'],
  dumpling: ['#4a4a5e', '#d8d2c4', '<path d="M28 70 Q30 38 70 36 Q110 38 112 70 Q90 82 70 82 Q50 82 28 70 Z" fill="#e8e2d4"/><path d="M44 44 Q52 34 60 44 Q68 34 76 44 Q84 34 92 44" fill="none" stroke="#b8ae9a" stroke-width="5"/>'],
  pin: ['#6e4a22', '#e8c49a', '<rect x="34" y="40" width="72" height="24" rx="12" fill="#e8c49a"/><rect x="16" y="47" width="20" height="10" rx="5" fill="#8a5a2e"/><rect x="104" y="47" width="20" height="10" rx="5" fill="#8a5a2e"/>'],
  cloche: ['#5e4a12', '#ffd98a', '<path d="M24 74 Q28 34 70 32 Q112 34 116 74 Z" fill="#ffd98a"/><circle cx="70" cy="26" r="8" fill="#c98f2e"/><rect x="14" y="74" width="112" height="8" rx="4" fill="#c98f2e"/><path d="M40 58 Q48 44 62 42" fill="none" stroke="#fff3c4" stroke-width="6" stroke-linecap="round"/>'],
  broth: ['#2e4d08', '#a5e85a', '<path d="M26 52 L114 52 Q108 84 70 84 Q32 84 26 52 Z" fill="#5c6e46"/><ellipse cx="70" cy="52" rx="44" ry="10" fill="#7fae3a"/><circle cx="54" cy="50" r="6" fill="#c4f29a"/><circle cx="86" cy="54" r="5" fill="#c4f29a"/><path d="M48 36 Q42 26 50 18 M80 36 Q74 26 82 18" fill="none" stroke="#a5e85a" stroke-width="5" stroke-linecap="round"/>'],
  noodles: ['#274b3a', '#b9e69a', '<path d="M30 80 Q34 46 56 52 Q44 34 66 30 Q58 52 78 48 Q70 30 92 34 Q104 52 96 80" fill="none" stroke="#f0dcb2" stroke-width="7" stroke-linecap="round"/><path d="M24 84 L116 84" stroke="#8a5a2e" stroke-width="7" stroke-linecap="round"/>'],
  cheese: ['#4a5e12', '#d7e88a', '<path d="M22 74 L118 74 L118 40 Q70 58 22 74 Z" fill="#e8c93a"/><circle cx="56" cy="64" r="8" fill="#c9a81e"/><circle cx="92" cy="62" r="6" fill="#c9a81e"/><circle cx="76" cy="54" r="5" fill="#7fae3a"/><circle cx="40" cy="70" r="4" fill="#7fae3a"/>'],
  bonbon: ['#3d6414', '#c4f29a', '<circle cx="70" cy="54" r="24" fill="#7fae3a"/><path d="M48 44 L28 32 L34 54 L26 66 L48 64 M92 44 L112 32 L106 54 L114 66 L92 64" fill="#a5e85a"/><circle cx="62" cy="48" r="4" fill="#241016"/><circle cx="80" cy="48" r="4" fill="#241016"/><path d="M60 64 Q70 58 80 64" fill="none" stroke="#241016" stroke-width="4"/>'],
  fish: ['#1c3a4a', '#7ab8d9', '<path d="M18 54 Q52 26 88 40 L116 22 L108 54 L116 86 L88 68 Q52 82 18 54 Z" fill="#7ab8d9"/><circle cx="40" cy="50" r="5" fill="#241016"/><path d="M58 38 Q66 54 58 70" fill="none" stroke="#3f7a9e" stroke-width="5"/><path d="M40 26 Q34 16 42 10 M66 24 Q60 14 68 8" fill="none" stroke="#a5e85a" stroke-width="5" stroke-linecap="round"/>'],
  apron: ['#274b5e', '#a8e6dd', '<path d="M52 16 L88 16 L96 44 L104 86 L36 86 L44 44 Z" fill="#f4ead2"/><path d="M44 44 L96 44" stroke="#b3241a" stroke-width="7"/><rect x="58" y="60" width="24" height="18" rx="3" fill="#e8dcc2"/>'],
  steam: ['#22665f', '#c8f2ec', '<path d="M34 84 Q30 58 48 48 Q38 30 56 20 M70 84 Q66 58 84 48 Q74 30 92 20 M104 84 Q102 64 114 54" fill="none" stroke="#e6fffa" stroke-width="8" stroke-linecap="round"/>'],
  mise: ['#3a2c5e', '#c9b8ff', '<circle cx="42" cy="62" r="17" fill="#f4ead2"/><circle cx="42" cy="62" r="10" fill="#e06a1e"/><circle cx="84" cy="52" r="20" fill="#f4ead2"/><circle cx="84" cy="52" r="12" fill="#5da244"/><circle cx="104" cy="76" r="12" fill="#f4ead2"/><circle cx="104" cy="76" r="6" fill="#e8a812"/>'],
  sauce: ['#5c1408', '#ff6a3c', '<path d="M58 88 L58 44 Q58 34 66 30 L66 16 L76 16 L76 30 Q84 34 84 44 L84 88 Z" fill="#c9241a"/><rect x="58" y="56" width="26" height="20" fill="#f4ead2"/><path d="M71 60 Q64 68 71 74 Q78 68 71 60 Z" fill="#e06a1e"/>'],
  stew: ['#5e3a12', '#ffb35a', '<path d="M24 48 L116 48 L110 86 L30 86 Z" fill="#38303f"/><ellipse cx="70" cy="48" rx="46" ry="10" fill="#c94f36"/><circle cx="52" cy="46" r="6" fill="#e8a812"/><circle cx="84" cy="50" r="6" fill="#7ac95e"/><path d="M16 56 Q8 56 10 66 M124 56 Q132 56 130 66" fill="none" stroke="#38303f" stroke-width="6"/>'],
  boots: ['#4a3412', '#e8c49a', '<path d="M36 18 L58 18 L58 58 L88 70 L88 86 L36 86 Z" fill="#8a5a2e"/><rect x="36" y="78" width="52" height="8" fill="#5c3d1c"/><ellipse cx="52" cy="34" rx="10" ry="6" fill="#ffd98a"/>'],
  funnel: ['#4a1c3d', '#ff9ec4', '<path d="M26 20 L114 20 L80 58 L80 86 L60 86 L60 58 Z" fill="#c98ab8"/><path d="M26 20 Q70 34 114 20" fill="none" stroke="#f0cf9e" stroke-width="6"/>'],
  simmer: ['#3d2c5e', '#b8a0ff', '<path d="M26 50 L114 50 L108 86 L32 86 Z" fill="#5c5266"/><ellipse cx="70" cy="50" rx="44" ry="9" fill="#e06a1e"/><path d="M48 36 Q42 24 50 16 M76 36 Q70 24 78 16" fill="none" stroke="#ffb35a" stroke-width="5" stroke-linecap="round"/>'],
  pot: ['#2c2c3a', '#9a8f9e', '<path d="M28 44 L112 44 L106 86 L34 86 Z" fill="#38303f"/><rect x="22" y="36" width="96" height="11" rx="5" fill="#5c5266"/><circle cx="70" cy="30" r="7" fill="#9a8f9e"/>'],
  mill: ['#4a2c12', '#e8a812', '<path d="M56 88 L60 40 L80 40 L84 88 Z" fill="#8a5a2e"/><circle cx="70" cy="30" r="13" fill="#c98f2e"/><circle cx="60" cy="72" r="3.5" fill="#241016"/><circle cx="76" cy="80" r="3.5" fill="#241016"/><circle cx="70" cy="62" r="3" fill="#241016"/>'],
  grease: ['#2c2c34', '#6e6e7e', '<path d="M70 14 Q96 48 96 66 Q96 88 70 88 Q44 88 44 66 Q44 48 70 14 Z" fill="#8a7a4a"/><ellipse cx="58" cy="64" rx="8" ry="13" fill="#c9b87a"/>'],
};

export function cardArtSVG(art) {
  const d = DISH[art] || DISH.soup;
  return `<svg viewBox="0 0 140 96" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="cg-${art}" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="${d[1]}"/><stop offset="1" stop-color="${d[0]}"/></linearGradient></defs>
  <rect width="140" height="96" fill="url(#cg-${art})"/>
  <ellipse cx="70" cy="88" rx="52" ry="9" fill="rgba(0,0,0,.35)"/>
  ${d[2]}</svg>`;
}

// ---- small UI icons (intent, badges, map nodes, relics) ----
const ICONS = {
  sword: '<path d="M6 26 L24 6 M20 4 L28 4 L28 12 M24 6 L18 12 M8 20 L14 26" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>',
  shield: '<path d="M16 3 L27 7 L27 16 Q27 25 16 29 Q5 25 5 16 L5 7 Z" fill="currentColor"/>',
  skull: '<circle cx="16" cy="14" r="10" fill="currentColor"/><rect x="11" y="20" width="10" height="7" rx="2" fill="currentColor"/><circle cx="12" cy="14" r="3" fill="#fff6e0"/><circle cx="20" cy="14" r="3" fill="#fff6e0"/>',
  flame: '<path d="M16 3 Q10 12 8 18 Q6 26 16 29 Q26 26 24 17 Q23 11 19 7 Q19 12 16 14 Q15 8 16 3 Z" fill="currentColor"/>',
  heart: '<path d="M16 28 Q4 18 4 10 Q4 4 10 4 Q14 4 16 8 Q18 4 22 4 Q28 4 28 10 Q28 18 16 28 Z" fill="currentColor"/>',
  coin: '<circle cx="16" cy="16" r="12" fill="currentColor"/><circle cx="16" cy="16" r="8" fill="none" stroke="#8a5a04" stroke-width="2.4"/>',
  bolt: '<path d="M18 2 L7 18 L14 18 L12 30 L25 13 L17 13 Z" fill="currentColor"/>',
  belly: '<ellipse cx="16" cy="18" rx="11" ry="10" fill="currentColor"/><circle cx="16" cy="17" r="4" fill="#fff6e0" opacity=".55"/>',
  bite: '<path d="M5 8 Q16 18 27 8 L24 20 L19 13 L16 22 L13 13 L8 20 Z" fill="currentColor"/>',
  up: '<path d="M16 4 L27 20 L19 20 L19 28 L13 28 L13 20 L5 20 Z" fill="currentColor"/>',
  down: '<path d="M16 28 L5 12 L13 12 L13 4 L19 4 L19 12 L27 12 Z" fill="currentColor"/>',
  star: '<path d="M16 3 L20 12 L29 13 L22 19 L24 28 L16 23 L8 28 L10 19 L3 13 L12 12 Z" fill="currentColor"/>',
  rest: '<path d="M6 24 L26 24 M9 24 Q9 14 19 14 L26 14 L26 24 M9 24 L9 18" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/><circle cx="12" cy="11" r="4" fill="currentColor"/>',
  shop: '<path d="M5 12 L8 5 L24 5 L27 12 Q24 16 20 13 Q16 17 12 13 Q8 16 5 12 Z M7 15 L7 27 L25 27 L25 15" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
  event: '<path d="M11 9 Q11 4 16 4 Q21 4 21 9 Q21 13 16 15 L16 19" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/><circle cx="16" cy="25" r="2.6" fill="currentColor"/>',
  elite: '<path d="M5 24 L3 10 L11 16 L16 6 L21 16 L29 10 L27 24 Z" fill="currentColor"/>',
  boss: '<path d="M4 12 Q16 4 28 12 Q26 26 16 28 Q6 26 4 12 Z" fill="currentColor"/><path d="M9 13 L12 13 L10.5 19 Z M20 13 L23 13 L21.5 19 Z" fill="#fff6e0"/>',
  ladle: '<path d="M22 4 L14 16" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/><ellipse cx="11" cy="21" rx="8" ry="7" fill="currentColor"/>',
  book: '<path d="M7 5 L25 5 L25 27 L7 27 Z M7 5 Q16 9 25 5" fill="none" stroke="currentColor" stroke-width="3.2"/>',
  mill: '<path d="M11 28 L13 13 L19 13 L21 28 Z" fill="currentColor"/><circle cx="16" cy="8" r="5" fill="currentColor"/>',
  sauce: '<path d="M12 28 L12 13 Q12 10 14 9 L14 4 L18 4 L18 9 Q20 10 20 13 L20 28 Z" fill="currentColor"/>',
  bib: '<path d="M9 4 Q16 10 23 4 L25 22 Q16 29 7 22 Z" fill="currentColor"/>',
  bag: '<path d="M8 10 L24 10 L26 28 L6 28 Z M12 10 Q12 4 16 4 Q20 4 20 10" fill="none" stroke="currentColor" stroke-width="3.2"/>',
  fork: '<path d="M11 3 L11 12 M16 3 L16 12 M21 3 L21 12 M11 12 Q11 17 16 17 Q21 17 21 12 M16 17 L16 29" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>',
  charm: '<circle cx="16" cy="18" r="10" fill="currentColor"/><path d="M16 8 L16 3 M11 5 L21 5" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>',
  deck: '<rect x="7" y="5" width="15" height="21" rx="2.5" fill="currentColor" transform="rotate(-7 14 15)"/><rect x="11" y="5" width="15" height="21" rx="2.5" fill="#fff6e0" stroke="currentColor" stroke-width="2.4" transform="rotate(6 18 15)"/>',
};

export function iconSVG(name, color) {
  const inner = ICONS[name] || ICONS.star;
  const style = color ? ` style="color:${color}"` : '';
  return `<svg viewBox="0 0 32 32"${style} aria-hidden="true">${inner}</svg>`;
}
