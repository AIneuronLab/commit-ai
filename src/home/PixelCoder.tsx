/**
 * A small pixel-art scene for the services section: a developer at a desk, typing on a laptop while code scrolls
 * on the screen, a coffee steaming next to him. Every few seconds he stops, takes a sip and goes back to work.
 * Pure SVG on a 64×48 grid, animated with CSS steps (see .px-coder in pixel.css); still with reduced motion.
 */
const SKIN = '#8A5A3C', HAIR = '#15151C', HOODIE = '#1D63D8', SLEEVE = '#1A55BD', PANTS = '#243B63';

/** code lines on the screen: a pattern that repeats every 6 px, so the scroll loops without a jump */
const LINES = Array.from({ length: 12 }, (_, i) => ({ y: 20 + i * 2, x: 38 + (i % 3 === 1 ? 2 : 0), w: [9, 6, 11][i % 3], c: ['#34D399', '#8DB9FF', '#4A8AF0'][i % 3] }));

export function PixelCoder({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 48" className={`px-coder ${className}`} shapeRendering="crispEdges" aria-hidden="true">
      <defs>
        <clipPath id="px-screen"><rect x="37" y="20" width="16" height="12" /></clipPath>
      </defs>
      {/* floor shadow */}
      <rect x="4" y="46" width="58" height="2" fill="#081831" />

      {/* chair */}
      <rect x="12" y="20" width="3" height="18" fill="#17345F" />
      <rect x="13" y="36" width="15" height="2" fill="#17345F" />
      <rect x="19" y="38" width="2" height="8" fill="#17345F" />
      <rect x="15" y="45" width="10" height="1" fill="#17345F" />

      {/* desk */}
      <rect x="30" y="36" width="34" height="3" fill="#2B4D84" />
      <rect x="31" y="39" width="2" height="7" fill="#2B4D84" />
      <rect x="60" y="39" width="2" height="7" fill="#2B4D84" />

      {/* legs */}
      <rect x="17" y="33" width="15" height="4" fill={PANTS} />
      <rect x="29" y="37" width="3" height="8" fill={PANTS} />
      <rect x="29" y="45" width="5" height="1" fill="#0B0B12" />

      {/* body */}
      <rect x="17" y="21" width="10" height="13" fill={HOODIE} />
      <rect x="17" y="21" width="10" height="2" fill="#4A8AF0" />
      <rect x="21" y="19" width="3" height="2" fill={SKIN} />

      {/* head */}
      <rect x="18" y="11" width="9" height="9" fill={SKIN} />
      <rect x="18" y="9" width="9" height="3" fill={HAIR} />
      <rect x="17" y="10" width="2" height="6" fill={HAIR} />
      <rect x="24" y="14" width="1" height="1" fill="#0B1F3F" />
      <rect className="blink" x="24" y="14" width="1" height="1" fill={SKIN} />
      <rect x="25" y="17" width="2" height="1" fill="#5C3A26" />

      {/* laptop */}
      <rect x="36" y="19" width="18" height="14" fill="#C9D5EA" />
      <rect x="37" y="20" width="16" height="12" fill="#081831" />
      <g clipPath="url(#px-screen)">
        <g className="code">
          {LINES.map((l) => <rect key={l.y} x={l.x} y={l.y} width={l.w} height={1} fill={l.c} />)}
        </g>
      </g>
      <rect x="34" y="33" width="22" height="3" fill="#A9B8D3" />
      <rect x="34" y="35" width="22" height="1" fill="#7F90AE" />

      {/* typing arms */}
      <g className="arm-type">
        <rect x="23" y="23" width="3" height="8" fill={SLEEVE} />
        <rect x="25" y="30" width="11" height="2" fill={SLEEVE} />
        <rect className="type-a" x="36" y="31" width="2" height="2" fill={SKIN} />
        <rect className="type-b" x="39" y="31" width="2" height="2" fill={SKIN} />
      </g>

      {/* the sip */}
      <g className="arm-sip">
        <rect x="23" y="23" width="3" height="7" fill={SLEEVE} />
        <rect x="25" y="18" width="3" height="9" fill={SLEEVE} />
        <rect x="26" y="16" width="3" height="2" fill={SKIN} />
      </g>
      <g className="cup-sip">
        <rect x="27" y="12" width="4" height="5" fill="#F4F7FC" />
        <rect x="31" y="13" width="1" height="3" fill="#F4F7FC" />
      </g>

      {/* coffee on the desk */}
      <g className="cup-desk">
        <rect x="57" y="31" width="4" height="5" fill="#F4F7FC" />
        <rect x="61" y="32" width="1" height="3" fill="#F4F7FC" />
        <rect x="57" y="31" width="4" height="1" fill="#6B3F22" />
        <g className="steam"><rect x="58" y="29" width="1" height="1" fill="#A9B8D3" /><rect x="59" y="27" width="1" height="1" fill="#A9B8D3" /></g>
        <g className="steam steam-2"><rect x="60" y="28" width="1" height="1" fill="#A9B8D3" /><rect x="59" y="26" width="1" height="1" fill="#A9B8D3" /></g>
      </g>
    </svg>
  );
}
