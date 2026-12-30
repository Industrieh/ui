import { Icon, type IconName, icons, Logo } from '@industrieh/ui-react'
import type { ReactNode } from 'react'

import type { PageId } from '../catalog'
import {
  Bar,
  Btn,
  Check,
  Chevron,
  Disc,
  Drawing,
  Horizon,
  Hovered,
  Input,
  Panel,
  Raised,
  Ray,
  Ring,
  Rule,
  Text,
  THIN,
  Titled,
  Toggle,
  Warning,
  Well,
} from './picto-parts'

const ICONS: IconName[] = [
  'branch',
  'merge',
  'ticket',
  'calendar',
  'shape-target',
  'shape-triangle',
  'shape-star',
  'shape-diamond',
]

/** The line of a LineChart. */
const CURVE = 'M18 68C30 60 34 46 48 50S70 66 84 54S108 30 120 36S134 30 142 26'

/** A small drawing of each component, for the overview. Its parts are in `picto-parts.tsx`. */
export const PICTOS: Record<PageId, ReactNode> = {
  button: (
    <Drawing>
      <Btn x={18} y={43} w={44} kind="primary" />
      <Btn x={68} y={43} w={36} />
      <Text x={114} y={48} w={26} />
    </Drawing>
  ),

  link: (
    <Drawing>
      <Text x={20} y={32} w={120} tone="fill-line" />
      <Text x={20} y={48} w={34} tone="fill-line" />
      <Text x={60} y={48} w={46} tone="fill-ink" />
      <line x1={60} y1={56} x2={106} y2={56} className="stroke-ink" {...THIN} />
      <Text x={112} y={48} w={28} tone="fill-line" />
      <Text x={20} y={64} w={76} tone="fill-line" />
    </Drawing>
  ),

  tooltip: (
    <Drawing>
      <Raised x={46} y={22} w={68} h={20} />
      <Text x={53} y={30} w={34} tone="fill-ink" />
      <Raised x={93} y={27} w={14} h={10} r={3} />
      <path d="M76 42l4 4 4-4" className="fill-button stroke-button-line" {...THIN} />
      <Raised x={71} y={54} w={18} h={18} r={4} />
      <circle cx={80} cy={63} r={3.5} className="fill-none stroke-ink" {...THIN} />
    </Drawing>
  ),

  explain: (
    <Drawing>
      <Raised x={26} y={16} w={100} h={34} r={6} />
      <Text x={35} y={25} w={80} tone="fill-ink" />
      <Text x={35} y={36} w={52} tone="fill-ink" />
      <Text x={14} y={64} w={34} />
      <Text x={54} y={64} w={34} tone="fill-ink" />
      <line
        x1={54}
        y1={73}
        x2={88}
        y2={73}
        className="stroke-ink"
        strokeDasharray="2 2"
        {...THIN}
      />
      <Text x={94} y={64} w={48} />
      <Text x={14} y={80} w={70} />
    </Drawing>
  ),

  menu: (
    <Drawing>
      <Raised x={40} y={12} w={18} h={14} r={4} />
      {[45, 49, 53].map((x) => (
        <circle key={x} cx={x} cy={19} r={1} className="fill-ink" />
      ))}
      <Raised x={40} y={30} w={84} h={60} r={6} />
      <Hovered x={44} y={34} w={76} h={12} />
      {[38, 51].map((y) => (
        <g key={y}>
          <circle cx={51} cy={y + 2} r={2} className="fill-muted" />
          <Text x={57} y={y} w={36} tone="fill-ink" />
        </g>
      ))}
      <Rule x={44} y={63} w={76} />
      <circle cx={51} cy={76} r={2} className="fill-danger" />
      <Text x={57} y={74} w={26} tone="fill-danger" />
    </Drawing>
  ),

  segmented: (
    <Drawing>
      <Panel x={26} y={40} w={108} h={20} fill="fill-head" />
      <Panel x={28} y={42} w={34} h={16} r={4} fill="fill-selected" stroke="stroke-control" />
      <Text x={36} y={48} w={18} tone="fill-ink" />
      <Text x={72} y={48} w={18} />
      <Text x={106} y={48} w={18} />
    </Drawing>
  ),

  filters: (
    <Drawing>
      <Ring x={31} y={50} r={4} tone="stroke-ok" />
      <Text x={40} y={48} w={28} />
      <Panel x={80} y={38} w={56} h={24} fill="fill-selected" stroke="stroke-control" />
      <Warning x={91} y={46} w={8} h={7} />
      <Text x={100} y={48} w={28} tone="fill-ink" />
    </Drawing>
  ),

  field: (
    <Drawing>
      <Input x={24} y={14} w={112} />
      <Text x={32} y={28} w={30} tone="fill-ink" />
      <Input x={24} y={52} w={112} error />
      <Text x={32} y={66} w={40} tone="fill-ink" />
      <circle cx={27} cy={86} r={2.5} className="fill-danger" />
      <Text x={33} y={84} w={56} tone="fill-danger" />
    </Drawing>
  ),

  select: (
    <Drawing>
      <Input x={30} y={8} w={100} />
      <path d="M38 26.5l3-5 3 5z" className="fill-warn" />
      <Text x={48} y={22} w={30} tone="fill-ink" />
      <Chevron x={119} y={22.5} />
      <Raised x={30} y={38} w={100} h={54} r={6} />
      <Hovered x={34} y={58} w={92} h={14} />
      {[
        { y: 42, w: 26, tone: 'fill-muted' },
        { y: 58, w: 30, tone: 'fill-warn' },
        { y: 74, w: 22, tone: 'fill-ok' },
      ].map(({ y, w, tone }) => (
        <g key={y}>
          <circle cx={42} cy={y + 7} r={2.5} className={tone} />
          <Text x={48} y={y + 5} w={w} tone="fill-ink" />
        </g>
      ))}
      <Check x={113} y={65} tone="stroke-ink" />
    </Drawing>
  ),

  combobox: (
    <Drawing>
      <Input x={30} y={8} w={100} />
      <Text x={38} y={22} w={22} tone="fill-ink" />
      <line x1={62} y1={20} x2={62} y2={28} className="stroke-ink" {...THIN} />
      <Chevron x={119} y={22.5} />
      <Raised x={30} y={38} w={100} h={44} r={6} />
      <Hovered x={34} y={42} w={92} h={14} />
      <Text x={41} y={47} w={40} tone="fill-ink" />
      <Text x={41} y={63} w={34} tone="fill-ink" />
    </Drawing>
  ),

  'date-field': (
    <Drawing>
      <Well x={24} y={14} w={84} h={16} />
      <Text x={31} y={20} w={10} tone="fill-ink" />
      <Text x={44} y={20} w={10} tone="fill-ink" />
      <Text x={57} y={20} w={18} tone="fill-ink" />
      <Panel x={95} y={18} w={7} h={7} r={1.5} fill="fill-none" stroke="stroke-muted" />
      <Raised x={24} y={34} w={112} h={60} r={6} />
      {/* Three weeks, one day chosen. */}
      {Array.from({ length: 21 }, (_, day) => (
        <rect
          key={day}
          x={32 + (day % 7) * 14}
          y={42 + Math.floor(day / 7) * 16}
          width={10}
          height={10}
          rx={2.5}
          className={day === 10 ? 'fill-action' : 'fill-line'}
        />
      ))}
    </Drawing>
  ),

  'radio-group': (
    <Drawing>
      <Panel x={22} y={11} w={116} h={78} r={7} />
      <rect x={23} y={37.5} width={114} height={25} className="fill-selected" />
      <Rule x={22} y={37} w={116} />
      <Rule x={22} y={63} w={116} />
      {[24, 50, 76].map((y) => (
        <g key={y}>
          <circle
            cx={36}
            cy={y}
            r={5}
            className={`fill-well ${y === 50 ? 'stroke-action' : 'stroke-control'}`}
            {...THIN}
          />
          <Text x={48} y={y - 6} w={30} tone="fill-ink" />
          <Text x={48} y={y + 2} w={42} />
          <Text x={110} y={y - 6} w={18} />
        </g>
      ))}
      <circle cx={36} cy={50} r={2.4} className="fill-action" />
    </Drawing>
  ),

  'checkbox-switch': (
    <Drawing>
      <rect x={30} y={18} width={12} height={12} rx={3} className="fill-action" />
      <Check x={33} y={24} />
      <Text x={50} y={22} w={36} tone="fill-ink" />
      <rect x={30} y={38} width={12} height={12} rx={3} className="fill-action" />
      <line
        x1={33.5}
        y1={44}
        x2={38.5}
        y2={44}
        className="stroke-on-action"
        strokeWidth={1.6}
        strokeLinecap="round"
      />
      <Text x={50} y={42} w={48} tone="fill-ink" />
      <Text x={30} y={63} w={56} tone="fill-ink" />
      <Toggle x={108} y={58.5} on />
      <Text x={30} y={83} w={44} tone="fill-ink" />
      <Toggle x={108} y={78.5} />
    </Drawing>
  ),

  'slider-stepper': (
    <Drawing>
      <Text x={24} y={18} w={30} tone="fill-ink" />
      <Text x={120} y={18} w={16} />
      <rect x={24} y={33.25} width={112} height={1.5} className="fill-control" />
      <rect x={24} y={32} width={48} height={4} rx={2} className="fill-accent" />
      <circle cx={72} cy={34} r={6} className="fill-switch-knob stroke-control" {...THIN} />
      <Raised x={46} y={60} w={20} h={20} r={4} />
      <path d="M52 70h8" className="stroke-ink" strokeWidth={1.4} />
      <Text x={72} y={68} w={16} />
      <Raised x={94} y={60} w={20} h={20} r={4} />
      <path d="M100 70h8M104 66v8" className="stroke-ink" strokeWidth={1.4} />
    </Drawing>
  ),

  'status-tag': (
    <Drawing>
      <Ring x={30} y={32} tone="stroke-ok" />
      <Text x={38} y={30} w={22} tone="fill-ok" />
      <Warning x={72} y={27} />
      <Text x={82} y={30} w={22} tone="fill-warn" />
      <Ring x={116} y={32} tone="stroke-danger" />
      <Text x={124} y={30} w={14} tone="fill-danger" />
      <Panel x={24} y={56} w={34} h={14} r={7} fill="fill-none" stroke="stroke-button-line" />
      <Text x={31} y={61} w={20} />
      <Panel x={64} y={56} w={40} h={14} r={7} fill="fill-ok-ground" stroke="stroke-ok-line" />
      <Text x={71} y={61} w={26} tone="fill-ok" />
      <Disc x={117} y={63} r={7} />
      <Disc x={134} y={63} r={7} />
    </Drawing>
  ),

  tier: (
    <Drawing>
      {[
        { y: 26, level: 1 },
        { y: 46, level: 2 },
        { y: 66, level: 4 },
      ].map(({ y, level }) => (
        <g key={y}>
          {[1, 2, 3, 4].map((bar) => {
            const on = bar <= level
            return (
              <rect
                key={bar}
                x={27 + bar * 7}
                y={on ? y : y + 5}
                width={4}
                height={on ? 14 : 4}
                rx={2}
                className={on ? 'fill-ink' : 'fill-control'}
              />
            )
          })}
          <Text x={72} y={y + 5} w={54} />
        </g>
      ))}
    </Drawing>
  ),

  identity: (
    <Drawing>
      {[
        { y: 26, w: 44, color: 'fill-identity-1' },
        { y: 46, w: 34, color: 'fill-identity-2' },
        { y: 66, w: 50, color: 'fill-identity-3' },
      ].map(({ y, w, color }) => (
        <g key={y}>
          <rect x={30} y={y + 1} width={12} height={12} rx={3} className={color} />
          <Text x={50} y={y + 5} w={w} tone="fill-ink" />
        </g>
      ))}
    </Drawing>
  ),

  notice: (
    <Drawing>
      <Panel x={14} y={34} w={132} h={32} r={7} fill="fill-warn-ground" stroke="stroke-warn-line" />
      <Warning x={25} y={44} />
      <Text x={36} y={44} w={40} tone="fill-ink" />
      <Text x={36} y={52} w={56} />
      <Btn x={108} y={43} w={30} />
    </Drawing>
  ),

  toast: (
    <Drawing>
      <Text x={20} y={16} w={60} tone="fill-line" />
      <Text x={20} y={26} w={100} tone="fill-line" />
      <Text x={20} y={36} w={84} tone="fill-line" />
      <Raised x={28} y={62} w={104} h={24} r={7} />
      <Text x={38} y={72} w={50} tone="fill-ink" />
      <Text x={100} y={72} w={22} tone="fill-accent" />
    </Drawing>
  ),

  dialog: (
    <Drawing>
      <rect x={0} y={0} width={160} height={100} className="fill-ground" />
      <Titled x={26} y={14} w={108} h={72} r={8} band={16} />
      <Text x={34} y={21} w={36} tone="fill-ink" />
      <Text x={34} y={40} w={88} />
      <Text x={34} y={48} w={60} />
      <Rule x={26} y={62} w={108} />
      <Btn x={70} y={67} w={28} />
      <Btn x={102} y={67} w={26} kind="solid" />
    </Drawing>
  ),

  'save-bar': (
    <Drawing>
      {[14, 30, 46].map((y) => (
        <g key={y}>
          <Text x={20} y={y} w={40} tone="fill-ink" />
          <Toggle x={116} y={y - 4.5} on={y === 30} />
        </g>
      ))}
      <Raised x={14} y={66} w={132} h={24} r={7} />
      <Text x={24} y={76} w={40} tone="fill-ink" />
      <Text x={84} y={76} w={18} />
      <Btn x={108} y={71} w={32} kind="primary" />
    </Drawing>
  ),

  'empty-state': (
    <Drawing>
      <Panel x={20} y={10} w={120} h={80} r={8} />
      <Panel x={72} y={22} w={16} h={16} r={4} fill="fill-none" stroke="stroke-muted" />
      <Text x={56} y={46} w={48} tone="fill-ink" />
      <Text x={48} y={54} w={64} />
      <Btn x={62} y={66} w={36} />
    </Drawing>
  ),

  'box-list': (
    <Drawing>
      <Titled x={16} y={8} w={128} h={84} r={8} band={16} />
      <Text x={24} y={14} w={30} tone="fill-ink" />
      <Rule x={16} y={49} w={128} />
      <Rule x={16} y={71} w={128} />
      {[
        { y: 30, tone: 'stroke-ok' },
        { y: 52, tone: 'stroke-warn' },
        { y: 74, tone: 'stroke-ok' },
      ].map(({ y, tone }) => (
        <g key={y}>
          <Ring x={27} y={y + 6} r={3.5} tone={tone} />
          <Text x={36} y={y + 1} w={34} tone="fill-ink" />
          <Text x={36} y={y + 9} w={50} />
          <Text x={116} y={y + 4} w={20} />
        </g>
      ))}
    </Drawing>
  ),

  'stats-progress': (
    <Drawing>
      <Panel x={14} y={14} w={132} h={44} r={7} />
      <path d="M58 14v44M102 14v44" className="stroke-line" {...THIN} />
      {[
        { x: 22, tone: 'fill-muted' },
        { x: 66, tone: 'fill-warn' },
        { x: 110, tone: 'fill-ok' },
      ].map(({ x, tone }) => (
        <g key={x}>
          <Text x={x} y={24} w={22} tone={tone} />
          <Text x={x} y={36} w={12} h={12} tone="fill-ink" />
        </g>
      ))}
      <rect x={14} y={74} width={96} height={6} rx={3} className="fill-track" />
      <rect x={14} y={74} width={30} height={6} rx={3} className="fill-ok-bar" />
      <rect x={46} y={74} width={16} height={6} className="fill-warn-bar" />
      <rect x={64} y={74} width={20} height={6} className="fill-muted" />
    </Drawing>
  ),

  tabs: (
    <Drawing>
      <Text x={20} y={20} w={28} tone="fill-ink" />
      <Text x={60} y={20} w={28} />
      <Text x={100} y={20} w={24} />
      <Rule x={14} y={34} w={132} />
      <rect x={14} y={32} width={40} height={2.5} rx={1} className="fill-accent" />
      <Text x={20} y={48} w={110} tone="fill-line" />
      <Text x={20} y={58} w={90} tone="fill-line" />
      <Text x={20} y={68} w={100} tone="fill-line" />
    </Drawing>
  ),

  accordion: (
    <Drawing>
      <Panel x={16} y={8} w={128} h={84} r={8} />
      <Text x={26} y={18} w={42} tone="fill-ink" />
      <Text x={106} y={18} w={22} />
      <Chevron x={130} y={18} />
      <Btn x={26} y={32} w={34} />
      {[54, 74].map((y) => (
        <g key={y}>
          <Rule x={16} y={y} w={128} />
          <Text x={26} y={y + 8} w={38} tone="fill-ink" />
          <Chevron x={132} y={y + 7} right />
        </g>
      ))}
    </Drawing>
  ),

  'sortable-list': (
    <Drawing>
      <Panel x={16} y={8} w={128} h={84} r={8} />
      <Rule x={16} y={36} w={128} />
      <Rule x={16} y={64} w={128} />
      {[20, 76].map((y) => (
        <SortedRow key={y} y={y} />
      ))}
      {/* The one in hand is above the others. */}
      <Panel x={10} y={38} w={128} h={26} r={6} fill="fill-button" stroke="stroke-control" />
      <SortedRow x={-6} y={49} lit />
    </Drawing>
  ),

  drawer: (
    <Drawing>
      <Text x={14} y={16} w={50} tone="fill-line" />
      <Text x={14} y={28} w={66} tone="fill-line" />
      <Text x={14} y={40} w={58} tone="fill-line" />
      <Text x={14} y={52} w={66} tone="fill-line" />
      <Panel x={90} y={0} w={70} h={100} r={0} stroke="stroke-button-line" />
      <Text x={98} y={10} w={28} tone="fill-ink" />
      <Rule x={90} y={22} w={70} />
      <Text x={98} y={32} w={24} />
      <Well x={98} y={40} w={54} h={14} />
      <Text x={98} y={64} w={24} />
      <Well x={98} y={72} w={54} h={14} />
    </Drawing>
  ),

  'app-bar': (
    <Drawing>
      <Bar y={24} h={46} />
      <circle cx={18} cy={37} r={5} className="fill-logo" />
      <Text x={28} y={35} w={26} tone="fill-ink" />
      <circle cx={142} cy={37} r={6} className="fill-button-hover" />
      <Text x={14} y={56} w={24} tone="fill-ink" />
      <Text x={50} y={56} w={24} />
      <Text x={86} y={56} w={24} />
      <rect x={10} y={67.5} width={32} height={2.5} rx={1} className="fill-accent" />
    </Drawing>
  ),

  'tab-bar': (
    <Drawing>
      <Text x={14} y={14} w={96} tone="fill-line" />
      <Text x={14} y={26} w={84} tone="fill-line" />
      <Text x={14} y={38} w={104} tone="fill-line" />
      <Bar y={60} h={40} />
      <rect x={6} y={59} width={46} height={2.5} rx={1} className="fill-accent" />
      {[29, 80, 131].map((x, i) => (
        <g key={x}>
          <Ring x={x} y={73} tone={i === 0 ? 'stroke-ink' : 'stroke-muted'} />
          <Text x={x - 13} y={85} w={26} tone={i === 0 ? 'fill-ink' : undefined} />
        </g>
      ))}
    </Drawing>
  ),

  page: (
    <Drawing>
      <Text x={16} y={16} w={44} h={8} tone="fill-ink" />
      <Text x={66} y={18} w={20} />
      <Btn x={108} y={13} w={36} kind="primary" />
      <Titled x={16} y={36} w={128} h={54} r={7} band={14} />
      <Text x={24} y={41} w={28} tone="fill-ink" />
      <Text x={24} y={60} w={84} tone="fill-line" />
      <Text x={24} y={74} w={60} tone="fill-line" />
    </Drawing>
  ),

  'screen-bar': (
    <Drawing>
      <Bar y={0} h={42} />
      <path
        d="M20 14l-4 4 4 4M16 18h9"
        className="fill-none stroke-ink"
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Text x={34} y={16} w={52} tone="fill-ink" />
      <Disc x={126} y={18} r={5} />
      <Disc x={143} y={18} r={5} />
      <Text x={14} y={31} w={26} />
      <Text x={48} y={31} w={26} />
      <Text x={14} y={56} w={104} tone="fill-line" />
      <Text x={14} y={68} w={84} tone="fill-line" />
      <Text x={14} y={80} w={96} tone="fill-line" />
    </Drawing>
  ),

  'action-bar': (
    <Drawing>
      <Text x={14} y={16} w={96} tone="fill-line" />
      <Text x={14} y={28} w={84} tone="fill-line" />
      <Text x={14} y={40} w={104} tone="fill-line" />
      <Bar y={62} h={38} />
      <path
        d="M20 77l-4 4 4 4M16 81h9"
        className="fill-none stroke-ink"
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Text x={36} y={79} w={40} />
      <Btn x={98} y={74} w={48} kind="primary" />
    </Drawing>
  ),

  'step-nav': (
    <Drawing>
      <path d="M34 42h12M66 42h28M114 42h12" className="stroke-line" {...THIN} />
      <Ring x={24} y={42} r={8} tone="stroke-control" />
      <Check x={20.5} y={42} tone="stroke-ok" />
      <Ring x={56} y={42} r={8} tone="stroke-control" />
      <Check x={52.5} y={42} tone="stroke-ok" />
      <circle cx={104} cy={42} r={8} className="fill-none stroke-action" strokeWidth={2.4} />
      <Ring x={136} y={42} r={8} tone="stroke-control" />
      <Text x={15} y={58} w={18} />
      <Text x={46} y={58} w={20} />
      <Text x={91} y={58} w={26} tone="fill-ink" />
      <Text x={127} y={58} w={18} />
    </Drawing>
  ),

  'side-nav': (
    <Drawing>
      <Raised x={12} y={14} w={46} h={16} r={4} />
      <Text x={18} y={20} w={26} tone="fill-ink" />
      <Text x={18} y={40} w={22} />
      <Text x={18} y={56} w={28} />
      <Text x={18} y={72} w={20} />
      <Panel x={68} y={14} w={80} h={72} r={7} />
      <Rule x={68} y={50} w={80} />
      <Text x={76} y={26} w={26} tone="fill-ink" />
      <Text x={76} y={34} w={20} />
      <Toggle x={118} y={24.5} on />
      <Text x={76} y={62} w={22} tone="fill-ink" />
      <Text x={76} y={70} w={26} />
      <Well x={112} y={60} w={28} h={14} />
    </Drawing>
  ),

  'command-palette': (
    <Drawing>
      <Raised x={22} y={12} w={116} h={76} r={8} />
      <circle cx={34} cy={23.5} r={3} className="fill-none stroke-muted" {...THIN} />
      <line x1={36.2} y1={25.7} x2={39} y2={28.5} className="stroke-muted" {...THIN} />
      <Text x={45} y={22} w={24} tone="fill-ink" />
      <line x1={71} y1={20} x2={71} y2={28} className="stroke-ink" {...THIN} />
      <Rule x={22} y={35} w={116} />
      <Hovered x={27} y={40} w={106} h={14} />
      {[38, 28, 44].map((w, i) => (
        <g key={w}>
          <circle cx={35} cy={47 + i * 15} r={2} className="fill-muted" />
          <Text x={42} y={45 + i * 15} w={w} tone="fill-ink" />
        </g>
      ))}
    </Drawing>
  ),

  'theme-switch': (
    <Drawing>
      <Panel x={24} y={31} w={112} h={38} r={9} />
      <Raised x={28} y={35} w={51} h={30} r={6} />
      <path
        d={icons.moon}
        transform="translate(45.5 42)"
        className="fill-none stroke-ink"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <path
        d={icons.sun}
        transform="translate(99.5 42)"
        className="fill-none stroke-muted"
        strokeWidth={1.5}
        strokeLinecap="round"
      />
    </Drawing>
  ),

  footer: (
    <Drawing>
      <Text x={16} y={16} w={56} tone="fill-line" />
      <Text x={16} y={26} w={84} tone="fill-line" />
      <Text x={16} y={36} w={48} tone="fill-line" />
      <Rule x={0} y={58} w={160} />
      <Text x={16} y={72} w={46} />
      {[84, 106, 128].map((x) => (
        <g key={x}>
          <Text x={x} y={72} w={16} tone="fill-ink" />
          <Rule x={x} y={79} w={16} />
        </g>
      ))}
    </Drawing>
  ),

  'ui-provider': (
    <Drawing>
      <rect
        x={14}
        y={12}
        width={132}
        height={76}
        rx={8}
        className="fill-none stroke-control"
        strokeDasharray="4 4"
        {...THIN}
      />
      <Panel x={26} y={24} w={50} h={52} r={6} />
      <Panel x={84} y={24} w={50} h={52} r={6} />
      <Text x={34} y={34} w={24} tone="fill-ink" />
      <Text x={34} y={44} w={34} />
      <Btn x={34} y={56} w={26} kind="primary" />
      <Text x={92} y={34} w={34} tone="fill-ink" />
      <Text x={92} y={44} w={22} />
      <Btn x={92} y={56} w={34} kind="primary" />
    </Drawing>
  ),

  'horizon-figure': (
    <Drawing screen>
      <Text x={14} y={12} w={40} h={12} tone="fill-ink" />
      <Text x={14} y={30} w={34} />
      <Horizon rays={[18, 22, 30, 20, 36, 26, 16]} lit={4} />
    </Drawing>
  ),

  timeline: (
    <Drawing screen>
      <Text x={14} y={12} w={36} tone="fill-ink" />
      <Text x={70} y={26} w={30} tone="fill-accent" />
      <Horizon rays={[8, 4, 12, 12, 26, 2, 2, 2, 2, 2]} lit={4} />
    </Drawing>
  ),

  dial: (
    <Drawing>
      {Array.from({ length: 27 }, (_, i) => (
        <Ray
          key={i}
          center={{ x: 80, y: 50 }}
          angle={(i / 26) * 270 - 135}
          from={30}
          to={38}
          tone={i < 11 ? 'stroke-accent' : 'stroke-track'}
          width={1.6}
          round
        />
      ))}
      <Text x={70} y={42} w={20} h={12} tone="fill-ink" />
      <Text x={74} y={58} w={12} />
    </Drawing>
  ),

  'bar-chart': (
    <Drawing>
      <Rule x={18} y={82} w={124} />
      {[14, 30, 48, 58, 40, 24, 12].map((h, i) => (
        <path
          key={i}
          d={`M${24 + i * 17} 82v${2 - h}a2 2 0 0 1 2 -2h7a2 2 0 0 1 2 2v${h - 2}z`}
          className={i === 3 ? 'fill-accent' : 'fill-control'}
        />
      ))}
    </Drawing>
  ),

  'line-chart': (
    <Drawing>
      <Rule x={18} y={82} w={124} />
      <Rule x={18} y={52} w={124} />
      <Rule x={18} y={22} w={124} />
      <path d={`${CURVE}V82H18Z`} className="fill-accent" fillOpacity={0.14} />
      <path d={CURVE} className="fill-none stroke-accent" strokeWidth={2} strokeLinecap="round" />
      <circle cx={142} cy={26} r={4} className="fill-accent stroke-block" strokeWidth={2} />
    </Drawing>
  ),

  'live-chart': (
    <Drawing>
      <Text x={18} y={18} w={26} h={7} tone="fill-ink" />
      <Btn x={106} y={14} w={36} />
      <Rule x={18} y={82} w={124} />
      <path
        d="M18 66l14-10 12 6 14-22 13 12 14-6 13 14 14-20 14 8"
        className="fill-none stroke-accent"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={126} cy={48} r={4} className="fill-accent stroke-block" strokeWidth={2} />
    </Drawing>
  ),

  'parts-chart': (
    <Drawing>
      <rect x={18} y={24} width={44} height={16} rx={3} className="fill-accent" />
      <rect x={64} y={24} width={34} height={16} rx={3} className="fill-muted" />
      <rect x={100} y={24} width={42} height={16} rx={3} className="fill-track" />
      {(['fill-accent', 'fill-muted', 'fill-track'] as const).map((tone, i) => (
        <g key={tone}>
          <rect x={18} y={52 + i * 13} width={6} height={6} rx={2} className={tone} />
          <Text x={30} y={53 + i * 13} w={34 + ((i * 17) % 23)} />
          <Text x={128} y={53 + i * 13} w={14} tone="fill-ink" />
        </g>
      ))}
    </Drawing>
  ),

  sparkline: (
    <Drawing>
      <Panel x={14} y={30} w={132} h={40} />
      <Text x={24} y={42} w={36} tone="fill-ink" />
      <Text x={24} y={54} w={50} />
      <path
        d="M92 58l9-5 8 3 10-10 8 3 9-9"
        className="fill-none stroke-accent"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={136} cy={40} r={2.5} className="fill-accent" />
    </Drawing>
  ),

  'window-bar': (
    <Drawing>
      <Bar y={30} h={30} />
      {[12, 21, 30].map((x) => (
        <Disc key={x} x={x} y={45} r={3} />
      ))}
      <circle cx={46} cy={45} r={5} className="fill-logo" />
      <Panel x={58} y={37} w={40} h={16} r={4} fill="fill-selected" stroke="stroke-button-line" />
      <Text x={64} y={43} w={24} tone="fill-ink" />
      <Text x={106} y={43} w={26} />
      <path d="M144 45h8M148 41v8" className="stroke-muted" strokeWidth={1.2} />
      <Text x={14} y={72} w={80} tone="fill-line" />
      <Text x={14} y={82} w={56} tone="fill-line" />
    </Drawing>
  ),

  launch: (
    <Drawing screen>
      <Text x={14} y={12} w={44} h={10} tone="fill-ink" />
      <Text x={14} y={28} w={70} />
      <Btn x={14} y={38} w={44} kind="primary" />
      {/* An svg inside another cuts what goes past it: the orbit is wider than the screen. */}
      <svg width={160} height={100}>
        <circle cx={80} cy={250} r={176} className="fill-none stroke-track" {...THIN} />
        <circle cx={80} cy={250} r={164} className="fill-land stroke-land-line" {...THIN} />
      </svg>
      <circle cx={58} cy={75.5} r={2} className="fill-ray-tip" />
      <circle cx={102} cy={75.5} r={2} className="fill-ray-tip" />
      <circle cx={80} cy={74} r={4} className="fill-accent" />
    </Drawing>
  ),

  board: (
    <Drawing>
      {[
        { x: 10, cards: [22, 58], tone: 'fill-muted' },
        { x: 60, cards: [22], tone: 'fill-muted' },
        { x: 110, cards: [22], tone: 'fill-ok' },
      ].map(({ x, cards, tone }) => (
        <g key={x}>
          <circle cx={x + 3} cy={12} r={2.5} className={tone} />
          <Text x={x + 9} y={10} w={24} tone="fill-ink" />
          {cards.map((y) => (
            <g key={y}>
              <Panel x={x} y={y} w={42} h={30} />
              <Text x={x + 6} y={y + 6} w={16} />
              <Text x={x + 6} y={y + 14} w={28} tone="fill-ink" />
              <Disc x={x + 9} y={y + 24} r={3} />
            </g>
          ))}
        </g>
      ))}
    </Drawing>
  ),

  tree: (
    <Drawing screen>
      <path
        d="M38 30h12v20h12M38 30h12v46h12M100 50h16"
        className="fill-none stroke-land-line"
        {...THIN}
      />
      {[
        { x: 8, y: 22 },
        { x: 62, y: 42 },
        { x: 62, y: 68 },
        { x: 116, y: 42 },
      ].map(({ x, y }) => (
        <g key={`${x} ${y}`}>
          <Panel x={x} y={y} w={36} h={16} r={4} fill="fill-land" stroke="stroke-button-line" />
          <circle cx={x + 7} cy={y + 8} r={2.5} className="fill-ink" />
          <Text x={x + 13} y={y + 6} w={18} tone="fill-ink" />
        </g>
      ))}
    </Drawing>
  ),

  'code-block': (
    <Drawing>
      <Titled x={14} y={14} w={132} h={72} r={7} band={16} />
      <Text x={24} y={20} w={34} />
      <Raised x={128} y={17} w={12} h={10} r={3} />
      <Text x={24} y={40} w={18} tone="fill-code-keyword" />
      <Text x={46} y={40} w={26} tone="fill-ink" />
      <Text x={76} y={40} w={34} tone="fill-code-string" />
      <Text x={32} y={54} w={24} tone="fill-code-property" />
      <Text x={60} y={54} w={40} tone="fill-code-string" />
      <Text x={24} y={68} w={30} tone="fill-code-name" />
      <Text x={58} y={68} w={16} tone="fill-ink" />
    </Drawing>
  ),

  callout: (
    <Drawing>
      <Text x={20} y={12} w={120} tone="fill-line" />
      <Text x={20} y={22} w={88} tone="fill-line" />
      <Panel x={14} y={34} w={132} h={34} r={7} fill="fill-head" stroke="stroke-button-line" />
      <Ring x={27} y={46} tone="stroke-ink" />
      <Text x={38} y={44} w={42} tone="fill-ink" />
      <Text x={38} y={55} w={92} />
      <Text x={20} y={78} w={106} tone="fill-line" />
      <Text x={20} y={88} w={64} tone="fill-line" />
    </Drawing>
  ),

  prose: (
    <Drawing>
      <Text x={24} y={12} w={70} h={9} tone="fill-ink" />
      <Text x={24} y={28} w={96} />
      <Rule x={24} y={41} w={112} />
      <Text x={24} y={49} w={44} h={6} tone="fill-ink" />
      <Text x={24} y={62} w={108} tone="fill-line" />
      <Text x={24} y={72} w={92} tone="fill-line" />
      <Text x={24} y={82} w={60} tone="fill-line" />
    </Drawing>
  ),

  'table-of-contents': (
    <Drawing>
      <Text x={14} y={18} w={48} h={6} tone="fill-ink" />
      <Text x={14} y={32} w={74} tone="fill-line" />
      <Text x={14} y={42} w={62} tone="fill-line" />
      <Text x={14} y={58} w={38} h={6} tone="fill-ink" />
      <Text x={14} y={72} w={74} tone="fill-line" />
      <Text x={14} y={82} w={50} tone="fill-line" />
      <rect x={106} y={18} width={1} height={64} className="fill-line" />
      <rect x={105.5} y={34} width={2} height={16} className="fill-accent" />
      <Text x={114} y={24} w={26} />
      <Text x={114} y={40} w={32} tone="fill-ink" />
      <Text x={120} y={56} w={22} />
      <Text x={114} y={72} w={28} />
    </Drawing>
  ),

  'props-table': (
    <Drawing>
      <Titled x={12} y={16} w={136} h={68} r={7} band={14} />
      <Text x={22} y={21} w={16} />
      <Text x={56} y={21} w={14} />
      <Text x={94} y={21} w={24} />
      <Text x={22} y={38} w={22} tone="fill-ink" />
      <Text x={56} y={38} w={26} />
      <Text x={94} y={38} w={44} tone="fill-line" />
      <Rule x={12} y={48} w={136} />
      <Text x={22} y={56} w={16} tone="fill-ink" />
      <Text x={56} y={56} w={20} />
      <Text x={94} y={56} w={36} tone="fill-line" />
      <Rule x={12} y={66} w={136} />
      <Text x={22} y={73} w={26} tone="fill-ink" />
      <Text x={56} y={73} w={28} />
      <Text x={94} y={73} w={42} tone="fill-line" />
    </Drawing>
  ),

  steps: (
    <Drawing>
      <rect x={30.5} y={30} width={1} height={14} className="fill-line" />
      <rect x={30.5} y={60} width={1} height={14} className="fill-line" />
      {[21, 52, 82].map((y, i) => (
        <g key={y}>
          <circle cx={31} cy={y} r={7} className="fill-none stroke-control" {...THIN} />
          <circle cx={31} cy={y} r={2} className="fill-ink" />
          <Text x={48} y={y - 5} w={[44, 56, 36][i] ?? 0} h={5} tone="fill-ink" />
          <Text x={48} y={y + 5} w={[84, 70, 78][i] ?? 0} tone="fill-line" />
        </g>
      ))}
    </Drawing>
  ),

  preview: (
    <Drawing>
      <Panel x={22} y={14} w={116} h={72} r={7} fill="fill-none" />
      <circle cx={80} cy={36} r={11} className="fill-accent" />
      <path d="M22 58h116v21a7 7 0 0 1-7 7H29a7 7 0 0 1-7-7Z" className="fill-block" />
      <Rule x={22} y={58} w={116} />
      <Text x={32} y={65} w={22} tone="fill-code-keyword" />
      <Text x={58} y={65} w={40} tone="fill-ink" />
      <Text x={32} y={75} w={52} tone="fill-code-string" />
    </Drawing>
  ),

  pager: (
    <Drawing>
      <Text x={24} y={16} w={104} tone="fill-line" />
      <Text x={24} y={26} w={112} tone="fill-line" />
      <Text x={24} y={36} w={64} tone="fill-line" />
      <Rule x={24} y={50} w={112} />
      <Raised x={24} y={62} w={46} h={18} r={5} />
      <path d="m33.5 67.5-3.5 3.5 3.5 3.5" className="fill-none stroke-muted" strokeWidth={1.5} />
      <Text x={39} y={69} w={23} tone="fill-ink" />
      <Raised x={84} y={62} w={52} h={18} r={5} />
      <Text x={92} y={69} w={29} tone="fill-ink" />
      <path d="m126.5 67.5 3.5 3.5-3.5 3.5" className="fill-none stroke-muted" strokeWidth={1.5} />
    </Drawing>
  ),

  logo: <Logo size={44} />,

  'another-logo': (
    <Drawing>
      <Bar y={34} h={32} />
      <path d="M14 58l9-16 5 9 3-4 9 11z" className="fill-ink" />
      <Text x={46} y={48} w={26} tone="fill-ink" />
      <Disc x={140} y={50} r={6} />
    </Drawing>
  ),

  icon: (
    <div className="grid grid-cols-4 gap-x-5 gap-y-4 text-ink">
      {ICONS.map((name) => (
        <Icon key={name} name={name} size={20} />
      ))}
    </div>
  ),
}

/** A row of a SortableList: its handle, its name, and its two buttons. */
function SortedRow({ x = 0, y, lit }: { x?: number; y: number; lit?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[-3, 2, 7].map((at) => (
        <g key={at} className={lit ? 'fill-ink' : 'fill-muted'}>
          <circle cx={26} cy={at} r={1} />
          <circle cx={31} cy={at} r={1} />
        </g>
      ))}
      <Text x={42} y={0} w={44} tone="fill-ink" />
      <path
        d="M112 6V-2M109 1l3-3 3 3M130-2V6M127 3l3 3 3-3"
        className="fill-none stroke-muted"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...THIN}
      />
    </g>
  )
}
