import { TOWN } from '../data/sikkel';
import type { Resident } from '../engine/types';
import { Glyph } from './Glyph';

interface TownMapProps {
  day: number;
  pulse: string | null;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

function pinEdgeClass(resident: Resident): string {
  if (resident.map.x > 76) return ' pin--right';
  if (resident.map.x < 34) return ' pin--left';
  return '';
}

export function TownMap({ day, pulse, selectedId, onSelect }: TownMapProps) {
  const caption =
    pulse ?? (day === 0 ? 'A sunny, empty polder. Nothing has gone wrong yet.' : 'A quiet day on the Vaart Canal.');

  return (
    <aside className="map-wrap" aria-label="Town map of Sikkel aan de Vaart">
      <div className="map-card">
        <div className="map-card__canvas">
          <svg
            className="town-map"
            viewBox="0 0 720 480"
            role="img"
            aria-labelledby="map-title map-desc"
          >
            <title id="map-title">Hand-drawn map of Sikkel aan de Vaart</title>
            <desc id="map-desc">
              A small polder town inside a sickle-shaped bend of the Vaart Canal. Eight markers show the lock, the
              printers, the bakery, the church, the fish shop, the mill, the café and the dike house.
            </desc>
            <defs>
              <clipPath id="map-clip">
                <rect width="720" height="480" />
              </clipPath>
              <pattern id="awning-stripes" width="8" height="8" patternUnits="userSpaceOnUse">
                <rect width="8" height="8" className="map__awning-a" />
                <rect width="4" height="8" className="map__awning-b" />
              </pattern>
            </defs>

            <g clipPath="url(#map-clip)">
              <rect width="720" height="480" className="map__ground" />

              <g className="map__fields">
                <path d="M310 0H720V122L636 132L520 138L432 112L364 60Z" />
                <path d="M642 132L720 122V480H548L596 404L650 346L692 300Z" className="map__field--deep" />
                <path d="M0 0H316L286 58L232 102L140 122L0 154Z" />
                <path d="M0 326L102 380L208 480H0Z" className="map__field--deep" />
                <path d="M362 18L710 2M378 44L708 22M408 72L710 48M450 103L710 78M560 146L710 128" className="map__ditch" />
                <path d="M24 24H274M40 54H246M62 84H220M18 118L120 100M24 188L96 176M16 252L74 244M22 360L98 404M62 340L146 434" className="map__ditch" />
                <path d="M466 158L510 144M560 172L610 158M470 372L540 382M578 370L598 352" className="map__ditch map__ditch--short" />
              </g>

              <g className="map__sun" aria-hidden="true">
                <circle cx="218" cy="44" r="13" />
                <path d="M218 20v-7M218 68v7M194 44h-7M242 44h7M201 27l-5-5M235 61l5 5M235 27l5-5M201 61l-5 5" />
              </g>

              <path
                className="map__water-edge"
                d="M330 8C244 36 166 92 146 172C122 268 162 356 248 404C350 460 502 452 600 402C650 376 682 342 704 296"
              />
              <path
                className="map__water"
                d="M330 8C244 36 166 92 146 172C122 268 162 356 248 404C350 460 502 452 600 402C650 376 682 342 704 296"
              />
              <path
                className="map__water-shine"
                d="M300 27C230 54 174 106 158 174C138 262 176 338 252 384C352 440 500 434 590 388C634 364 664 334 684 296"
              />
              <text className="map__water-label" x="478" y="444" transform="rotate(-17 478 444)">
                Vaart Canal
              </text>

              <path
                className="map__road"
                d="M372 52C282 84 234 156 236 236C238 322 316 390 430 410C520 424 604 388 650 346"
              />
              <path
                className="map__road-dash"
                d="M372 52C282 84 234 156 236 236C238 322 316 390 430 410C520 424 604 388 650 346"
              />

              <g className="map__lock" aria-hidden="true">
                <path className="map__lock-bridge" d="M310 86H354" />
                <path className="map__lock-post" d="M314 68V112M350 68V112" />
                <path className="map__lock-gate" d="M314 76L350 96M350 76L314 96" />
                <path className="map__lock-post" d="M306 70H322M342 110H358" />
              </g>

              <g className="map__building" aria-hidden="true">
                <rect x="383" y="210" width="22" height="42" className="map__wall" />
                <path d="M394 180L378 212H410Z" className="map__roof" />
                <circle cx="394" cy="179" r="5" className="map__lantern" />
                <path d="M394 173v-5M391 168h6" className="map__ink-line" />
                <rect x="405" y="224" width="40" height="28" className="map__wall" />
                <path d="M403 224L425 208L447 224Z" className="map__roof map__roof--alt" />
                <rect x="390" y="224" width="7" height="12" className="map__window" />
                <path d="M420 252v-13a5 5 0 0 1 10 0v13" className="map__door" />
                <rect x="430" y="231" width="8" height="9" className="map__window" />
              </g>

              <g className="map__building" aria-hidden="true">
                <rect x="438" y="152" width="48" height="30" className="map__wall" />
                <path d="M433 152L462 132L491 152Z" className="map__roof" />
                <rect x="444" y="165" width="9" height="17" className="map__door" />
                <rect x="459" y="160" width="13" height="10" className="map__window" />
                <path d="M478 160h6v5h-6zM478 168h6" className="map__ink-line map__ink-line--thin" />
                <rect x="463" y="140" width="8" height="8" className="map__chimney" />
              </g>

              <g className="map__building" aria-hidden="true">
                <rect x="524" y="210" width="46" height="28" className="map__wall" />
                <path d="M519 210L547 191L575 210Z" className="map__roof map__roof--alt" />
                <rect x="524" y="211" width="46" height="8" fill="url(#awning-stripes)" />
                <rect x="530" y="225" width="10" height="13" className="map__door" />
                <rect x="548" y="221" width="15" height="10" className="map__window" />
                <rect x="562" y="193" width="6" height="9" className="map__chimney" />
              </g>

              <g className="map__building" aria-hidden="true">
                <rect x="590" y="180" width="34" height="31" className="map__wall" />
                <path d="M585 180L607 161L629 180Z" className="map__roof" />
                <rect x="596" y="187" width="8" height="9" className="map__window" />
                <rect x="610" y="187" width="8" height="9" className="map__window" />
                <rect x="603" y="197" width="8" height="14" className="map__door" />
                <rect x="617" y="164" width="5" height="9" className="map__chimney" />
              </g>

              <g className="map__building" aria-hidden="true">
                <rect x="454" y="307" width="50" height="27" className="map__wall" />
                <path d="M449 307L479 288L509 307Z" className="map__roof map__roof--alt" />
                <rect x="460" y="314" width="12" height="11" className="map__window" />
                <rect x="480" y="316" width="9" height="18" className="map__door" />
                <circle cx="519" cy="333" r="5" className="map__table" />
                <path d="M519 338v7M513 345h12M528 330v15M524 339h8" className="map__ink-line map__ink-line--thin" />
              </g>

              <g className="map__building" aria-hidden="true">
                <rect x="358" y="336" width="42" height="20" className="map__wall" />
                <path d="M352 336L379 322L406 336Z" fill="url(#awning-stripes)" />
                <path d="M363 346h10M378 346h10M392 346h5" className="map__ink-line map__ink-line--thin" />
                <path d="M365 357v7M393 357v7" className="map__ink-line map__ink-line--thin" />
                <path d="M395 322c2-3 5-4 8-2l3-2v4l-3 2c-3 2-6 1-8-2z" className="map__fish-sign" />
              </g>

              <g className="map__mill" aria-hidden="true">
                <path d="M637 276L607 246M637 276l30-30M637 276l30 30M637 276l-30 30" className="map__sail-line" />
                <path d="M616 258l12 12M658 258l-12 12M658 294l-12-12M616 294l12-12" className="map__sail" />
                <path d="M627 322L633 280H643L649 322Z" className="map__wall" />
                <path d="M631 281L638 262L645 281Z" className="map__roof" />
                <rect x="634" y="304" width="8" height="18" className="map__door" />
                <circle cx="638" cy="278" r="4" className="map__mill-hub" />
              </g>

              <g className="map__trees" aria-hidden="true">
                <g transform="translate(502 122)"><path d="M0 14v-8" /><circle cx="0" cy="0" r="8" /><circle cx="-6" cy="5" r="6" /><circle cx="6" cy="5" r="6" /></g>
                <g transform="translate(562 146)"><path d="M0 13v-7" /><circle cx="0" cy="0" r="7" /><circle cx="-5" cy="4" r="5" /><circle cx="5" cy="4" r="5" /></g>
                <g transform="translate(342 170)"><path d="M0 13v-7" /><circle cx="0" cy="0" r="7" /><circle cx="-5" cy="4" r="5" /><circle cx="5" cy="4" r="5" /></g>
                <g transform="translate(660 222)"><path d="M0 14v-8" /><circle cx="0" cy="0" r="8" /><circle cx="-6" cy="5" r="6" /><circle cx="6" cy="5" r="6" /></g>
                <g transform="translate(556 354)"><path d="M0 14v-8" /><circle cx="0" cy="0" r="8" /><circle cx="-6" cy="5" r="6" /><circle cx="6" cy="5" r="6" /></g>
                <g transform="translate(678 402)"><path d="M0 12v-7" /><circle cx="0" cy="0" r="7" /><circle cx="-5" cy="4" r="5" /><circle cx="5" cy="4" r="5" /></g>
                <g transform="translate(300 302)"><path d="M0 12v-7" /><circle cx="0" cy="0" r="7" /><circle cx="-5" cy="4" r="5" /><circle cx="5" cy="4" r="5" /></g>
                <g transform="translate(68 274)"><path d="M0 14v-8" /><circle cx="0" cy="0" r="8" /><circle cx="-6" cy="5" r="6" /><circle cx="6" cy="5" r="6" /></g>
                <g transform="translate(58 150)"><path d="M0 12v-7" /><circle cx="0" cy="0" r="7" /><circle cx="-5" cy="4" r="5" /><circle cx="5" cy="4" r="5" /></g>
              </g>

              <g className="map__cows" aria-hidden="true">
                <g transform="translate(56 222)"><rect x="0" y="0" width="15" height="9" rx="3" /><path d="M2 9v5M12 9v5M15 3h5l2 3" /><circle cx="19" cy="0" r="2" /></g>
                <g transform="translate(94 242)"><rect x="0" y="0" width="13" height="8" rx="3" /><path d="M2 8v4M11 8v4M13 3h4l2 2" /></g>
              </g>

              <g className="map__cobbles" aria-hidden="true">
                <path d="M448 266c10-12 38-14 54-5s10 23-8 28-42 1-48-9c-2-4-1-10 2-14z" />
                <path d="M460 270h.01M476 264h.01M492 273h.01M468 283h.01M486 287h.01M498 280h.01" />
              </g>

              <g className="map__trees map__trees--small" aria-hidden="true">
                <g transform="translate(80 360)"><path d="M0 11v-6" /><circle cx="0" cy="0" r="6" /></g>
                <g transform="translate(706 172)"><path d="M0 11v-6" /><circle cx="0" cy="0" r="6" /></g>
                <g transform="translate(524 92)"><path d="M0 11v-6" /><circle cx="0" cy="0" r="6" /></g>
              </g>

              <text x="28" y="39" className="map__title">
                Sikkel aan de Vaart
              </text>
              <text x="29" y="59" className="map__subtitle">
                hand-drawn map · seventh printing
              </text>

              <text x="344" y="142" className="map-label map-label--minor">
                Sikkel Lock
              </text>
              <text x="490" y="204" className="map-label map-label--minor">
                Polder Post Press
              </text>
              <text x="542" y="263" className="map-label map-label--minor">
                Bakery
              </text>
              <text x="414" y="288" className="map-label map-label--minor" textAnchor="middle">
                Lantern Church
              </text>
              <text x="607" y="224" className="map-label map-label--minor" textAnchor="middle">
                Dike House
              </text>
              <text x="479" y="354" className="map-label map-label--minor" textAnchor="middle">
                Café
              </text>
              <text x="378" y="384" className="map-label map-label--minor" textAnchor="middle">
                Fish Shop
              </text>
              <text x="638" y="346" className="map-label map-label--minor" textAnchor="middle">
                Mill
              </text>

              <g className="map__compass" aria-hidden="true">
                <path d="M52 438V410M52 410l-7 12M52 410l7 12" />
                <text x="46" y="456" className="map__compass-text">
                  N
                </text>
              </g>

              <g className="map__scale" aria-hidden="true">
                <path d="M526 464H606M526 459v10M606 459v10M566 461v6" />
                <text x="526" y="454" className="map__scale-text">
                  about 100 metres
                </text>
              </g>

              <g className="map__coffee" transform="translate(632 64) rotate(-12)" aria-hidden="true">
                <circle r="45" className="map__coffee-ring" />
                <circle r="37" className="map__coffee-ring map__coffee-ring--thin" />
                <path d="M-44 12c-10 8-15 14-12 22 2 6 9 5 11-1 2-7 4-12 9-16M39 -22c8 5 16 6 21 2" className="map__coffee-drip" />
                <circle cx="14" cy="16" r="2.4" className="map__coffee-drop" />
                <circle cx="-20" cy="-34" r="1.6" className="map__coffee-drop" />
                <circle cx="4" cy="-25" r="1.2" className="map__coffee-drop" />
              </g>

              <path d="M360 0V480" className="map__fold" />
              <path d="M0 240H720" className="map__fold" />
            </g>
          </svg>

          <div className="map-pins">
            {TOWN.residents.map((resident) => (
              <button
                key={resident.id}
                type="button"
                className={`pin tone-${resident.tone}${selectedId === resident.id ? ' is-selected' : ''}${pinEdgeClass(resident)}`}
                style={{ left: `${resident.map.x}%`, top: `${resident.map.y}%` }}
                aria-label={`${resident.name}, ${resident.role} at ${resident.place}`}
                aria-pressed={selectedId === resident.id}
                onClick={() => onSelect(resident.id)}
              >
                <Glyph name={resident.glyph} size={19} />
                <span className="pin__tag">{resident.shortName}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="map-caption">
          <p>
            <span className="map-caption__day">Day {day}</span>
            {caption}
          </p>
          <span className="map-caption__hint">Tap a marker to meet a neighbour</span>
        </div>
      </div>
    </aside>
  );
}
