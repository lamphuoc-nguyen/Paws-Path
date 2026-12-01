/**
 * True Multi-Layer Articulated Chibi Body Rig for Mai (all 10 cultural outfits).
 *
 * Unlike slicing a flat single-layer PNG with `<clipPath>` (which tears adjacent skirt/shoe
 * pixels when limbs rotate), every outfit here renders 6 intact, properly layered body parts
 * on a unified 512×512 coordinate system (centered at cx = 256):
 *   - Left & Right Legs + Cultural Footwear   (hip pivots: 232,396 & 280,396)
 *   - Complete Unbroken Torso & Skirt/Tunic   (waist pivot: 256,392)
 *   - Left & Right Arms + Sleeves + Hands     (shoulder pivots: 218,258 & 294,258)
 *   - Cultural Headpieces (for base-head outfits, moving with the head pivot at 256,238)
 *
 * Rounded shoulder sockets ensure arms can swing up to ±145° (wave, cheer, surprised)
 * with zero seams or missing pixels, while pose-specific bent arms (`thinking` chin-rest,
 * `quizmaster` hand-on-hip) and hand gestures (open wave, point, relaxed) keep Mai lively.
 */
import type { MaiOutfitId } from './maiWardrobe';
import type { MaiPose } from './MaiPuppet';

const SKIN = '#ffe5cc';
const SKIN_STROKE = '#c9936b';

type HandKind = 'relaxed' | 'open' | 'point';

function ChibiHand({
  cx,
  cy,
  side,
  kind,
}: {
  cx: number;
  cy: number;
  side: 'left' | 'right';
  kind: HandKind;
}) {
  const dir = side === 'left' ? 1 : -1; // thumb points inward toward body
  if (kind === 'open') {
    // Cheerful open palm with cute spread thumb & fingers (wave / celebrate / surprised / encourage)
    return (
      <g transform={`translate(${cx} ${cy})`}>
        <ellipse cx="0" cy="0" rx="13.5" ry="13" fill={SKIN} stroke={SKIN_STROKE} strokeWidth="2" />
        <ellipse cx={dir * 11} cy="-2" rx="4.6" ry="7.2" fill={SKIN} stroke={SKIN_STROKE} strokeWidth="1.7" transform={`rotate(${dir * -32} ${dir * 11} -2)`} />
        <ellipse cx={dir * -6} cy="11" rx="3.8" ry="6.2" fill={SKIN} stroke={SKIN_STROKE} strokeWidth="1.5" transform={`rotate(${dir * 18} ${dir * -6} 11)`} />
        <ellipse cx={dir * 1} cy="12.5" rx="3.8" ry="6.5" fill={SKIN} stroke={SKIN_STROKE} strokeWidth="1.5" />
        <ellipse cx={dir * 7.5} cy="10.5" rx="3.6" ry="5.8" fill={SKIN} stroke={SKIN_STROKE} strokeWidth="1.5" transform={`rotate(${dir * -18} ${dir * 7.5} 10.5)`} />
      </g>
    );
  }
  if (kind === 'point') {
    // Playful pointing finger (quizmaster / proud)
    return (
      <g transform={`translate(${cx} ${cy})`}>
        <ellipse cx="0" cy="0" rx="12.5" ry="12" fill={SKIN} stroke={SKIN_STROKE} strokeWidth="2" />
        <ellipse cx={dir * 9} cy="1" rx="4.5" ry="6.5" fill={SKIN} stroke={SKIN_STROKE} strokeWidth="1.6" transform={`rotate(${dir * -24} ${dir * 9} 1)`} />
        <ellipse cx={dir * -2} cy="14" rx="4.4" ry="8.5" fill={SKIN} stroke={SKIN_STROKE} strokeWidth="1.8" />
      </g>
    );
  }
  // Relaxed cute chibi mitt (idle / talking / listening)
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <ellipse cx="0" cy="0" rx="13.5" ry="14" fill={SKIN} stroke={SKIN_STROKE} strokeWidth="2" />
      <ellipse cx={dir * 9.5} cy="2.5" rx="4.6" ry="6.6" fill={SKIN} stroke={SKIN_STROKE} strokeWidth="1.6" transform={`rotate(${dir * -20} ${dir * 9.5} 2.5)`} />
    </g>
  );
}

interface SleeveStyle {
  fill: string;
  stroke: string;
  cuff?: string;
  cuff2?: string;
  wide?: boolean;
  puff?: boolean;
  striped?: boolean;
}

const SLEEVE_STYLES: Record<MaiOutfitId, SleeveStyle> = {
  aodai: { fill: '#bf0000', stroke: '#7f0000' },
  kimono: { fill: '#fbcfe8', stroke: '#db2777', cuff: '#f472b6', wide: true },
  hanbok: { fill: '#fef08a', stroke: '#ca8a04', cuff: '#e11d48', wide: true },
  hanfu: { fill: '#99f6e4', stroke: '#0f766e', cuff: '#fffbeb', wide: true },
  chutthai: { fill: '#fef3c7', stroke: '#b45309', cuff: '#eab308' },
  kebaya: { fill: '#fb7185', stroke: '#be123c', cuff: '#fff1f2' },
  sari: { fill: '#f59e0b', stroke: '#b45309', cuff: '#fde047', cuff2: '#fef08a' },
  silkroad: { fill: '#0284c7', stroke: '#0c4a6e', cuff: '#fbbf24' },
  paris: { fill: '#ffffff', stroke: '#1e3a8a', striped: true },
  nordic: { fill: '#ffffff', stroke: '#94a3b8', cuff: '#dc2626', puff: true },
};

/** Articulated Arm + Cultural Sleeve + Pose-Aware Hand, anchored cleanly at shoulder socket. */
export function OutfitArm({
  outfitId,
  side,
  pose,
}: {
  outfitId: MaiOutfitId;
  side: 'left' | 'right';
  pose: MaiPose;
}) {
  const st = SLEEVE_STYLES[outfitId];
  const isLeft = side === 'left';
  const sx = isLeft ? 218 : 294;
  const sy = 258;

  // Special bent-elbow pose: right hand resting thoughtfully on Mai's chin!
  if (!isLeft && pose === 'thinking') {
    return (
      <g className="mai-rig-arm-r mai-arm-bent">
        {/* Bent upper arm -> elbow -> forearm raised to chin */}
        <path
          d="M288 256 Q324 278 316 300 Q306 312 276 266"
          fill="none"
          stroke={st.stroke}
          strokeWidth="28"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M288 256 Q324 278 316 300 Q306 312 276 266"
          fill="none"
          stroke={st.fill}
          strokeWidth="23.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {st.cuff && (
          <path d="M273 274 L291 259" stroke={st.cuff} strokeWidth="4.5" strokeLinecap="round" />
        )}
        {/* Cute thoughtful chibi hand tucked near chin */}
        <g transform="translate(274 252)">
          <ellipse cx="0" cy="0" rx="12" ry="11.5" fill={SKIN} stroke={SKIN_STROKE} strokeWidth="2" />
          <ellipse cx="-8" cy="-4" rx="4.2" ry="6" fill={SKIN} stroke={SKIN_STROKE} strokeWidth="1.6" transform="rotate(-25 -8 -4)" />
        </g>
      </g>
    );
  }

  // Special bent-elbow pose: left hand akimbo on hip for quizmaster & proud!
  if (isLeft && (pose === 'quizmaster' || pose === 'proud')) {
    return (
      <g className="mai-rig-arm-l mai-arm-akimbo">
        <path
          d="M222 258 Q176 286 185 314 Q194 330 218 326"
          fill="none"
          stroke={st.stroke}
          strokeWidth="28"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M222 258 Q176 286 185 314 Q194 330 218 326"
          fill="none"
          stroke={st.fill}
          strokeWidth="23.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {st.cuff && (
          <path d="M210 315 L212 337" stroke={st.cuff} strokeWidth="4.5" strokeLinecap="round" />
        )}
        <ChibiHand cx={222} cy={326} side="left" kind="relaxed" />
      </g>
    );
  }

  // Hand gesture selection per pose
  let handKind: HandKind = 'relaxed';
  if (pose === 'wave' && !isLeft) handKind = 'open';
  else if (pose === 'celebrate' || pose === 'surprised' || pose === 'encourage') handKind = 'open';
  else if ((pose === 'quizmaster' || pose === 'proud') && !isLeft) handKind = 'point';

  // Standard articulated arm geometry (clean continuous shoulder-to-wrist contour, zero puffball pinch!)
  const hx = isLeft ? 185 : 327;
  const hy = 342;
  const cls = isLeft ? 'mai-rig-arm-l' : 'mai-rig-arm-r';

  return (
    <g className={cls}>
      <ChibiHand cx={hx} cy={hy} side={side} kind={handKind} />
      {st.wide ? (
        // Wide flowing sleeve (Kimono / Hanbok / Hanfu) — smooth natural shoulder curve
        <path
          d={
            isLeft
              ? 'M228 246 Q216 244 208 256 L166 322 Q178 360 206 350 L232 278 Q236 258 228 246 Z'
              : 'M284 246 Q296 244 304 256 L346 322 Q334 360 306 350 L280 278 Q276 258 284 246 Z'
          }
          fill={st.fill}
          stroke={st.stroke}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      ) : st.puff ? (
        // Crisp puff sleeve (Nordic)
        <path
          d={
            isLeft
              ? 'M226 246 Q192 256 173 326 L199 336 Q212 294 231 274 Q236 256 226 246 Z'
              : 'M286 246 Q320 256 339 326 L313 336 Q300 294 281 274 Q276 256 286 246 Z'
          }
          fill={st.fill}
          stroke={st.stroke}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      ) : (
        // Tailored straight chibi sleeve (Áo Dài / Sari / Chut Thai / Kebaya / Silk Road / Paris)
        // Smooth rounded shoulder top seamlessly tangent to straight outer sleeve edge (zero inward pinch!)
        <path
          d={
            isLeft
              ? 'M227 245 Q214 244 206 258 L173 326 L201 338 L231 276 Q236 256 227 245 Z'
              : 'M285 245 Q298 244 306 258 L339 326 L311 338 L281 276 Q276 256 285 245 Z'
          }
          fill={st.fill}
          stroke={st.stroke}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}

      {/* Breton stripes on Parisian sleeve */}
      {st.striped && (
        <g stroke="#1e3a8a" strokeWidth="4" strokeLinecap="round">
          {isLeft ? (
            <>
              <line x1="204" y1="274" x2="222" y2="282" />
              <line x1="194" y1="292" x2="214" y2="301" />
              <line x1="184" y1="310" x2="205" y2="319" />
            </>
          ) : (
            <>
              <line x1="308" y1="274" x2="290" y2="282" />
              <line x1="318" y1="292" x2="298" y2="301" />
              <line x1="328" y1="310" x2="307" y2="319" />
            </>
          )}
        </g>
      )}

      {/* Kimono sakura accents on wide sleeves */}
      {outfitId === 'kimono' && (
        <g fill="#ffffff" opacity=".85">
          <circle cx={isLeft ? 190 : 322} cy="322" r="5" />
          <circle cx={isLeft ? 204 : 308} cy="304" r="3.5" fill="#fde047" />
        </g>
      )}

      {/* Cultural cuff / wrist bangles */}
      {st.cuff && (
        <path
          d={
            st.wide
              ? isLeft
                ? 'M170 322 Q181 354 204 346'
                : 'M342 322 Q331 354 308 346'
              : isLeft
                ? 'M175 322 L199 333'
                : 'M337 322 L313 333'
          }
          fill="none"
          stroke={st.cuff}
          strokeWidth={st.wide ? 4.5 : 4.2}
          strokeLinecap="round"
        />
      )}
      {st.cuff2 && (
        <path
          d={isLeft ? 'M179 314 L203 325' : 'M333 314 L309 325'}
          fill="none"
          stroke={st.cuff2}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      )}
      {/* Subtle unstroked inner shoulder fill (only on solid-color sleeves matching torso) */}
      {(outfitId === 'aodai' || outfitId === 'kimono' || outfitId === 'hanbok' || outfitId === 'sari' || outfitId === 'silkroad' || outfitId === 'kebaya') && (
        <circle cx={isLeft ? sx + 4 : sx - 4} cy={sy + 2} r="11" fill={st.fill} />
      )}
    </g>
  );
}

/** Articulated Leg + Cultural Footwear, tucked cleanly behind skirt hem (hip pivots: 232,396 & 280,396). */
export function OutfitLeg({
  outfitId,
  side,
}: {
  outfitId: MaiOutfitId;
  side: 'left' | 'right';
}) {
  const isLeft = side === 'left';
  const cx = isLeft ? 232 : 280;
  const cls = isLeft ? 'mai-rig-leg-l' : 'mai-rig-leg-r';

  if (outfitId === 'aodai') {
    // Exact black Áo Dài trousers + wooden guốc mộc sandals with red straps
    return (
      <g className={cls}>
        <rect x={cx - 19} y="388" width="38" height="44" rx="8" fill="#0f0f12" />
        {/* Foot skin */}
        <rect x={cx - 17} y="430" width="34" height="16" rx="7" fill={SKIN} stroke={SKIN_STROKE} strokeWidth="1.6" />
        {/* Red guốc mộc strap */}
        <path d={`M${cx - 19} 436 Q${cx} 427 ${cx + 19} 436 L${cx + 18} 444 Q${cx} 436 ${cx - 18} 444 Z`} fill="#bf0000" stroke="#7f0000" strokeWidth="1.6" />
        {/* Wooden clog sole & twin heels */}
        <rect x={cx - 20} y="446" width="40" height="8" rx="3" fill="#c28e50" stroke="#7c4d1f" strokeWidth="1.8" />
        <rect x={cx - 16} y="454" width="10" height="8" rx="2" fill="#9a6b35" stroke="#6b4218" strokeWidth="1.5" />
        <rect x={cx + 6} y="454" width="10" height="8" rx="2" fill="#9a6b35" stroke="#6b4218" strokeWidth="1.5" />
      </g>
    );
  }

  if (outfitId === 'kimono') {
    // White tabi socks + pink-strapped wooden geta
    return (
      <g className={cls}>
        <rect x={cx - 16} y="392" width="32" height="48" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.8" />
        <path d={`M${cx - 18} 442 Q${cx} 432 ${cx + 18} 442`} fill="none" stroke="#ec4899" strokeWidth="6" strokeLinecap="round" />
        <rect x={cx - 20} y="445" width="40" height="9" rx="3" fill="#d4a373" stroke="#8b5e34" strokeWidth="1.8" />
        <rect x={cx - 14} y="454" width="9" height="7" rx="2" fill="#b07d4f" />
        <rect x={cx + 5} y="454" width="9" height="7" rx="2" fill="#b07d4f" />
      </g>
    );
  }

  if (outfitId === 'hanbok') {
    // White beoseon socks + royal embroidered kkot-sin flower shoes
    return (
      <g className={cls}>
        <rect x={cx - 16} y="392" width="32" height="44" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.8" />
        <ellipse cx={cx} cy="444" rx="21" ry="13" fill="#fef08a" stroke="#ca8a04" strokeWidth="2.2" />
        <path d={`M${cx - 14} 442 Q${cx} 434 ${cx + 14} 442`} fill="none" stroke="#e11d48" strokeWidth="3" strokeLinecap="round" />
        <circle cx={cx} cy="441" r="4" fill="#e11d48" />
      </g>
    );
  }

  if (outfitId === 'paris') {
    // White knee socks + glossy navy Mary Janes with warm buckle highlight
    return (
      <g className={cls}>
        <rect x={cx - 13} y="390" width="26" height="46" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.8" />
        <ellipse cx={cx} cy="444" rx="20" ry="13" fill="#1e293b" stroke="#64748b" strokeWidth="2.2" />
        <ellipse cx={cx - 5} cy="441" rx="6" ry="3" fill="#94a3b8" opacity=".45" />
        <path d={`M${cx - 14} 438 H${cx + 14}`} stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx={cx + (isLeft ? -8 : 8)} cy="441" r="2.8" fill="#fbbf24" />
      </g>
    );
  }

  if (outfitId === 'nordic') {
    // Knit socks + chestnut explorer boots
    return (
      <g className={cls}>
        <rect x={cx - 14} y="392" width="28" height="36" rx="6" fill="#fffbeb" stroke="#d6c3a1" strokeWidth="1.8" />
        <rect x={cx - 19} y="424" width="38" height="29" rx="10" fill="#7c3f18" stroke="#451a03" strokeWidth="2.4" />
        <path d={`M${cx - 8} 432 H${cx + 8} M${cx - 8} 439 H${cx + 8}`} stroke="#fde68a" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    );
  }

  if (outfitId === 'silkroad') {
    return (
      <g className={cls}>
        <rect x={cx - 14} y="392" width="28" height="36" rx="6" fill="#0c4a6e" />
        <rect x={cx - 19} y="424" width="38" height="28" rx="11" fill="#7c2d12" stroke="#431407" strokeWidth="2.4" />
        <path d={`M${cx - 17} 431 H${cx + 17}`} stroke="#fde047" strokeWidth="3" />
      </g>
    );
  }

  // Slippers (Sari, Hanfu, Chut Thai, Kebaya)
  const slipperMap: Record<string, { fill: string; stroke: string; accent: string }> = {
    sari: { fill: '#b91c1c', stroke: '#7f1d1d', accent: '#fde047' },
    hanfu: { fill: '#dc2626', stroke: '#7f1d1d', accent: '#fde047' },
    chutthai: { fill: '#eab308', stroke: '#854d0e', accent: '#fef08a' },
    kebaya: { fill: '#e11d48', stroke: '#881337', accent: '#fde047' },
  };
  const sl = slipperMap[outfitId] ?? slipperMap.sari;
  return (
    <g className={cls}>
      <rect x={cx - 14} y="392" width="28" height="44" rx="7" fill={SKIN} stroke={SKIN_STROKE} strokeWidth="1.6" />
      <ellipse cx={cx} cy="444" rx="20" ry="13" fill={sl.fill} stroke={sl.stroke} strokeWidth="2.4" />
      <circle cx={cx} cy="441" r="4.2" fill={sl.accent} />
    </g>
  );
}

/** Complete, Unbroken Cultural Torso & Skirt/Tunic (centered at cx = 256, zero gaps behind arms). */
export function OutfitTorso({ outfitId }: { outfitId: MaiOutfitId }) {
  switch (outfitId) {
    case 'aodai':
      return (
        <g className="mai-rig-torso">
          {/* Mandarin collar */}
          <path d="M238 238 Q256 248 274 238 L278 250 Q256 258 234 250 Z" fill="#9e0000" stroke="#660000" strokeWidth="2" />
          {/* Back Áo Dài flap peek + black trouser side edges */}
          <path d="M214 316 L198 408 L216 408 L226 320 Z" fill="#0f0f12" />
          <path d="M298 316 L314 408 L296 408 L286 320 Z" fill="#0f0f12" />
          {/* Main flowing red Áo Dài tunic */}
          <path
            d="M216 244 Q256 234 296 244 L310 406 Q256 418 202 406 Z"
            fill="#bf0000"
            stroke="#7f0000"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Iconic Áo Dài dark side slits */}
          <path d="M217 316 L207 405" stroke="#180808" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M295 316 L305 405" stroke="#180808" strokeWidth="4.2" strokeLinecap="round" />
          {/* Subtle fabric sheen highlight */}
          <path d="M232 290 Q242 346 234 398" fill="none" stroke="#e02424" strokeWidth="3.5" strokeLinecap="round" opacity=".4" />
          {/* Vietnam golden 5-point star on chest (exact CHIBI_7 emblem) */}
          <polygon
            points="256,262 259.6,272.2 270.4,272.5 261.8,279 264.9,289.4 256,283.2 247.1,289.4 250.2,279 241.6,272.5 252.4,272.2"
            fill="#ffe33b"
            stroke="#b45309"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </g>
      );

    case 'kimono':
      return (
        <g className="mai-rig-torso">
          {/* Pink Sakura Kimono full body */}
          <path d="M214 244 Q256 234 298 244 L314 422 Q256 432 198 422 Z" fill="#fbcfe8" stroke="#db2777" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Crossed white & rose juban collar */}
          <path d="M234 240 L256 276 L278 240" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M234 240 L256 276 L278 240" fill="none" stroke="#f472b6" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          {/* Sakura blossom motifs on skirt */}
          <g fill="#ffffff" opacity=".88">
            <circle cx="222" cy="368" r="7" /><circle cx="288" cy="388" r="8" /><circle cx="242" cy="402" r="6" />
          </g>
          <g fill="#f472b6">
            <circle cx="222" cy="368" r="2.8" /><circle cx="288" cy="388" r="3" /><circle cx="242" cy="402" r="2.4" />
          </g>
          {/* Crimson Obi sash + golden obijime cord */}
          <rect x="207" y="302" width="98" height="34" rx="6" fill="#dc2626" stroke="#881337" strokeWidth="2.4" />
          <line x1="209" y1="319" x2="303" y2="319" stroke="#fde047" strokeWidth="4.5" />
          <circle cx="256" cy="319" r="7.5" fill="#fbbf24" stroke="#92400e" strokeWidth="2" />
          <path d="M250 326 L242 350 M262 326 L270 350" stroke="#fde047" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );

    case 'hanbok':
      return (
        <g className="mai-rig-torso">
          {/* Billowing Royal-Blue Chima skirt */}
          <path d="M210 288 Q256 280 302 288 L330 426 Q256 440 182 426 Z" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M232 296 L216 424 M256 294 L256 428 M280 296 L296 424" stroke="#1e40af" strokeWidth="2.2" opacity=".55" />
          {/* Golden embroidery band along skirt hem */}
          <path d="M185 410 Q256 422 327 410" fill="none" stroke="#fde047" strokeWidth="5.5" />
          <path d="M187 410 Q256 422 325 410" fill="none" stroke="#ffffff" strokeWidth="2" strokeDasharray="5 5" />
          {/* Butter-Yellow Jeogori short jacket */}
          <path d="M214 244 Q256 234 298 244 L302 298 Q256 306 210 298 Z" fill="#fef08a" stroke="#ca8a04" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Crisp white dongjeong collar */}
          <path d="M234 240 L256 272 L278 240" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M234 240 L256 272 L278 240" fill="none" stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Crimson Goreum bow & ribbons */}
          <path d="M262 284 L250 364 L264 360 Z" fill="#e11d48" stroke="#881337" strokeWidth="1.8" />
          <path d="M270 284 L286 356 L272 358 Z" fill="#f43f5e" stroke="#881337" strokeWidth="1.8" />
          <ellipse cx="266" cy="284" rx="11" ry="7" fill="#e11d48" stroke="#881337" strokeWidth="1.8" />
        </g>
      );

    case 'paris':
      return (
        <g className="mai-rig-torso">
          {/* Pleated Navy Parisian Skirt */}
          <path d="M210 314 L302 314 L322 414 Q256 424 190 414 Z" fill="#1e3a8a" stroke="#0f172a" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M232 318 L224 414 M256 318 L256 416 M280 318 L288 414" stroke="#0f172a" strokeWidth="2.2" opacity=".45" />
          {/* White & Navy Breton Striped Shirt */}
          <path d="M214 244 Q256 236 298 244 L302 318 L210 318 Z" fill="#ffffff" stroke="#1e3a8a" strokeWidth="2.4" />
          <g stroke="#1e3a8a" strokeWidth="5.5">
            <line x1="215" y1="262" x2="297" y2="262" />
            <line x1="213" y1="278" x2="299" y2="278" />
            <line x1="212" y1="294" x2="300" y2="294" />
            <line x1="211" y1="310" x2="301" y2="310" />
          </g>
          {/* Chic Red Parisian Neck Scarf */}
          <path d="M228 242 Q256 256 284 242 L280 256 Q256 266 232 256 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
          <path d="M262 254 L276 286 L262 284 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.8" />
          <circle cx="264" cy="254" r="6" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.8" />
        </g>
      );

    case 'sari':
      return (
        <g className="mai-rig-torso">
          <path d="M214 244 Q256 234 298 244 L303 318 L209 318 Z" fill="#f59e0b" stroke="#b45309" strokeWidth="2.4" />
          <path d="M238 242 Q256 260 274 242" fill={SKIN} stroke="#b45309" strokeWidth="2" />
          <path d="M209 312 Q256 306 303 312 L323 426 Q256 436 189 426 Z" fill="#d62839" stroke="#881337" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M231 316 L223 426 M249 316 L247 428 M267 316 L271 428 M285 316 L295 426" stroke="#9f1239" strokeWidth="2" opacity=".55" />
          <path d="M191 412 Q256 422 321 412 L323 426 Q256 436 189 426 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="1.8" />
          <path d="M195 419 Q256 428 317 419" fill="none" stroke="#fef08a" strokeWidth="2.5" strokeDasharray="5 5" strokeLinecap="round" />
          <path d="M215 244 L241 244 L307 324 L303 348 L209 270 Z" fill="#e11d48" stroke="#881337" strokeWidth="2.2" />
          <path d="M219 248 L303 336" stroke="#fde047" strokeWidth="4" strokeLinecap="round" />
        </g>
      );

    case 'hanfu':
      return (
        <g className="mai-rig-torso">
          <path d="M215 244 Q256 236 297 244 L299 300 L213 300 Z" fill="#fffbeb" stroke="#0f766e" strokeWidth="2.4" />
          <path d="M231 242 L269 288 L257 292 L223 246 Z" fill="#14b8a6" stroke="#0f766e" strokeWidth="1.8" />
          <path d="M281 242 L249 280" stroke="#0f766e" strokeWidth="4" strokeLinecap="round" />
          <path d="M211 290 Q256 284 301 290 L327 430 Q256 440 185 430 Z" fill="#e11d48" stroke="#881337" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M231 296 L219 428 M256 296 L256 432 M281 296 L293 428" stroke="#9f1239" strokeWidth="2" opacity=".5" />
          <path d="M187 414 Q256 424 325 414 L327 430 Q256 440 185 430 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="1.8" />
          <rect x="209" y="286" width="94" height="14" rx="5" fill="#fbbf24" stroke="#92400e" strokeWidth="2" />
          <path d="M249 300 L241 372 L253 366 Z" fill="#fde047" stroke="#92400e" strokeWidth="1.6" />
          <path d="M263 300 L271 372 L259 366 Z" fill="#fde047" stroke="#92400e" strokeWidth="1.6" />
          <circle cx="256" cy="318" r="8" fill="#10b981" stroke="#065f46" strokeWidth="2" />
          <circle cx="256" cy="318" r="3" fill="#d1fae5" />
        </g>
      );

    case 'chutthai':
      return (
        <g className="mai-rig-torso">
          <path d="M215 244 Q256 236 297 244 L301 320 L211 320 Z" fill="#fffbeb" stroke="#b45309" strokeWidth="2.4" />
          <path d="M211 314 Q256 308 301 314 L315 428 Q256 436 197 428 Z" fill="#0f766e" stroke="#134e4a" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M253 314 L253 430 L271 428 L267 314 Z" fill="#115e59" opacity=".65" />
          <path d="M199 406 Q256 414 313 406 L315 428 Q256 436 197 428 Z" fill="#eab308" stroke="#854d0e" strokeWidth="2" />
          <path d="M201 417 L213 411 L225 417 L237 411 L249 417 L261 411 L273 417 L285 411 L297 417 L311 412" fill="none" stroke="#fef9c3" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M217 244 L249 244 L303 322 L299 346 L211 272 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="2.4" />
          <path d="M223 248 L301 328 M231 246 L302 320 M217 258 L299 338" stroke="#fde047" strokeWidth="2" opacity=".85" />
          <rect x="209" y="310" width="94" height="11" rx="4" fill="#fbbf24" stroke="#854d0e" strokeWidth="2" />
          <polygon points="256,305 266,315 256,325 246,315" fill="#fef08a" stroke="#92400e" strokeWidth="2" />
        </g>
      );

    case 'kebaya':
      return (
        <g className="mai-rig-torso">
          <path d="M211 322 L301 322 L313 430 Q256 436 199 430 Z" fill="#1e3a8a" stroke="#172554" strokeWidth="2.6" strokeLinejoin="round" />
          <g fill="#fbbf24" opacity=".88">
            <polygon points="229,354 237,364 229,374 221,364" />
            <polygon points="256,354 264,364 256,374 248,364" />
            <polygon points="283,354 291,364 283,374 275,364" />
            <polygon points="217,388 225,398 217,408 209,398" />
            <polygon points="243,388 251,398 243,408 235,398" />
            <polygon points="269,388 277,398 269,408 261,398" />
            <polygon points="295,388 303,398 295,408 287,398" />
          </g>
          <path d="M201 418 Q256 424 311 418" stroke="#fde047" strokeWidth="3" fill="none" />
          <path d="M215 244 Q256 236 297 244 L305 344 Q280 354 256 336 Q232 354 207 344 Z" fill="#fb7185" stroke="#be123c" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M235 244 L256 336 L277 244" fill="none" stroke="#fff1f2" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="256" cy="274" r="5.2" fill="#fde047" stroke="#92400e" strokeWidth="1.6" />
          <circle cx="256" cy="294" r="4.6" fill="#fde047" stroke="#92400e" strokeWidth="1.6" />
          <circle cx="256" cy="312" r="4.2" fill="#fde047" stroke="#92400e" strokeWidth="1.6" />
        </g>
      );

    case 'nordic':
      return (
        <g className="mai-rig-torso">
          <path d="M215 244 Q256 236 297 244 L301 320 L211 320 Z" fill="#1e3a8a" stroke="#172554" strokeWidth="2.4" />
          <path d="M237 242 L256 288 L275 242 Z" fill="#ffffff" stroke="#172554" strokeWidth="1.8" />
          <path d="M241 266 H271 M239 284 H273 M239 302 H273" stroke="#fde047" strokeWidth="3" strokeLinecap="round" />
          <path d="M209 318 Q256 312 303 318 L329 416 Q256 426 183 416 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M233 318 L279 318 L289 412 Q256 418 223 412 Z" fill="#fffdf7" stroke="#cbd5e1" strokeWidth="2" />
          <path d="M187 398 Q256 408 325 398" fill="none" stroke="#1e3a8a" strokeWidth="9" />
          <path d="M189 398 Q256 408 323 398" fill="none" stroke="#fde047" strokeWidth="3" strokeDasharray="6 6" />
        </g>
      );

    case 'silkroad':
      return (
        <g className="mai-rig-torso">
          <path d="M213 244 Q256 234 299 244 L323 426 Q256 436 189 426 Z" fill="#0284c7" stroke="#0c4a6e" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M241 242 L271 242 L271 428 L241 428 Z" fill="#0e7490" stroke="#fbbf24" strokeWidth="2.6" />
          <path d="M256 248 V424" stroke="#fde047" strokeWidth="2.4" strokeDasharray="6 6" />
          <path d="M191 412 Q256 422 321 412 L323 426 Q256 436 189 426 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="1.8" />
          <rect x="207" y="310" width="98" height="18" rx="6" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2.2" />
          <rect x="211" y="316" width="90" height="6" rx="2" fill="#fde047" />
          <circle cx="256" cy="319" r="9" fill="#fbbf24" stroke="#92400e" strokeWidth="2" />
          <circle cx="256" cy="319" r="4" fill="#38bdf8" />
        </g>
      );
  }
}

/** Cultural headwear layered inside Mai's head group for the 6 base-head outfits. */
export function OutfitHeadwear({ outfitId }: { outfitId: MaiOutfitId }) {
  if (outfitId === 'sari') {
    return (
      <g>
        <path d="M256 96 L256 154" stroke="#fde047" strokeWidth="2.8" />
        <polygon points="256,148 263,158 256,168 249,158" fill="#fbbf24" stroke="#92400e" strokeWidth="1.6" />
        <circle cx="256" cy="158" r="3.2" fill="#dc2626" />
        <circle cx="256" cy="175" r="3.2" fill="#dc2626" />
      </g>
    );
  }
  if (outfitId === 'hanfu') {
    return (
      <g>
        <g transform="translate(186 128) rotate(-24)">
          <ellipse cx="-12" cy="0" rx="13" ry="8" fill="#e11d48" stroke="#881337" strokeWidth="2" />
          <ellipse cx="12" cy="0" rx="13" ry="8" fill="#e11d48" stroke="#881337" strokeWidth="2" />
          <circle cx="0" cy="0" r="6" fill="#fde047" stroke="#92400e" strokeWidth="1.8" />
        </g>
        <g transform="translate(326 128) rotate(24)">
          <ellipse cx="-12" cy="0" rx="13" ry="8" fill="#e11d48" stroke="#881337" strokeWidth="2" />
          <ellipse cx="12" cy="0" rx="13" ry="8" fill="#e11d48" stroke="#881337" strokeWidth="2" />
          <circle cx="0" cy="0" r="6" fill="#fde047" stroke="#92400e" strokeWidth="1.8" />
        </g>
      </g>
    );
  }
  if (outfitId === 'chutthai') {
    return (
      <g transform="translate(314 134) rotate(18)">
        <path d="M0 -20 C8 -8 8 6 0 14 C-8 6 -8 -8 0 -20 Z" fill="#fde047" stroke="#92400e" strokeWidth="1.8" />
        <path d="M0 10 C-12 8 -18 -2 -16 -12 C-8 -10 -2 -2 0 10 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="1.6" />
        <path d="M0 10 C12 8 18 -2 16 -12 C8 -10 2 -2 0 10 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="1.6" />
        <circle cx="-6" cy="14" r="5" fill="#fffbeb" stroke="#d97706" strokeWidth="1.4" />
        <circle cx="6" cy="14" r="5" fill="#fffbeb" stroke="#d97706" strokeWidth="1.4" />
        <circle cx="0" cy="18" r="5.5" fill="#ffffff" stroke="#d97706" strokeWidth="1.4" />
      </g>
    );
  }
  if (outfitId === 'kebaya') {
    return (
      <g transform="translate(316 132)">
        <circle cx="0" cy="-12" r="10" fill="#f43f5e" stroke="#9f1239" strokeWidth="1.8" />
        <circle cx="11" cy="-4" r="10" fill="#f43f5e" stroke="#9f1239" strokeWidth="1.8" />
        <circle cx="7" cy="9" r="10" fill="#f43f5e" stroke="#9f1239" strokeWidth="1.8" />
        <circle cx="-7" cy="9" r="10" fill="#f43f5e" stroke="#9f1239" strokeWidth="1.8" />
        <circle cx="-11" cy="-4" r="10" fill="#f43f5e" stroke="#9f1239" strokeWidth="1.8" />
        <circle cx="0" cy="0" r="6" fill="#fde047" stroke="#b45309" strokeWidth="1.6" />
      </g>
    );
  }
  if (outfitId === 'nordic') {
    return (
      <g>
        <path d="M174 156 Q256 64 338 156" fill="none" stroke="#dc2626" strokeWidth="13" strokeLinecap="round" />
        <path d="M176 154 Q256 66 336 154" fill="none" stroke="#fde047" strokeWidth="4" strokeDasharray="8 8" strokeLinecap="round" />
        <circle cx="256" cy="108" r="7" fill="#fde047" stroke="#92400e" strokeWidth="2" />
      </g>
    );
  }
  if (outfitId === 'silkroad') {
    return (
      <g transform="translate(256 98)">
        <path d="M-36 10 L-28 -18 Q0 -26 28 -18 L36 10 Q0 18 -36 10 Z" fill="#0c4a6e" stroke="#fbbf24" strokeWidth="2.6" />
        <path d="M-32 4 Q0 12 32 4" fill="none" stroke="#fde047" strokeWidth="3" strokeDasharray="6 5" />
        <circle cx="0" cy="-21" r="5" fill="#fde047" stroke="#92400e" strokeWidth="1.8" />
        <path d="M0 -21 Q22 -30 34 -12" fill="none" stroke="#fde047" strokeWidth="3.2" strokeLinecap="round" />
      </g>
    );
  }
  return null;
}
