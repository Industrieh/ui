import { Icon, type IconName, Logo } from '@industrieh/ui-react'
import type { ReactNode } from 'react'

/*
 * A small drawing of each component, for the overview of the components. Drawn with the colors
 * of the tokens, as Tailwind classes (`fill-block`, `stroke-line`): they follow the theme and
 * the accent. Every drawing sits in a 160 by 100 box. Lines stay 1px, whatever the size.
 */

const THIN = { strokeWidth: 1, vectorEffect: 'non-scaling-stroke' } as const

/** An avatar or a counter: darker in the light theme, as `.ih-avatar` and `.ih-counter` are. */
const PILL = 'fill-button-hover [[data-theme=light]_&]:fill-line'

/** A surface with a thin line around it. */
function Panel({
  x,
  y,
  w,
  h,
  r = 5,
  fill = 'fill-block',
  stroke = 'stroke-line',
}: {
  x: number
  y: number
  w: number
  h: number
  r?: number
  fill?: string
  stroke?: string
}) {
  return <rect x={x} y={y} width={w} height={h} rx={r} className={`${fill} ${stroke}`} {...THIN} />
}

/** A line of text. */
function Text({
  x,
  y,
  w,
  h = 4,
  tone = 'fill-muted',
}: {
  x: number
  y: number
  w: number
  h?: number
  tone?: string
}) {
  return <rect x={x} y={y} width={w} height={h} rx={h / 2} className={tone} />
}

const BUTTONS = {
  primary: ['fill-action', 'stroke-action', 'fill-on-action'],
  secondary: ['fill-button', 'stroke-button-line', 'fill-ink'],
  danger: ['fill-button', 'stroke-button-line', 'fill-danger'],
  solid: ['fill-danger', 'stroke-danger', 'fill-on-danger'],
} as const

function Btn({
  x,
  y,
  w,
  h = 14,
  kind = 'secondary',
}: {
  x: number
  y: number
  w: number
  h?: number
  kind?: keyof typeof BUTTONS
}) {
  const [fill, stroke, text] = BUTTONS[kind]
  return (
    <g>
      <Panel x={x} y={y} w={w} h={h} r={4} fill={fill} stroke={stroke} />
      <Text x={x + 7} y={y + h / 2 - 2} w={w - 14} tone={text} />
    </g>
  )
}

/** A field: label, then the input. */
function Input({
  x,
  y,
  w,
  label = true,
  error,
  children,
}: {
  x: number
  y: number
  w: number
  label?: boolean
  error?: boolean
  children?: ReactNode
}) {
  return (
    <g>
      {label && <Text x={x} y={y} w={w * 0.35} tone="fill-ink" />}
      <Panel
        x={x}
        y={y + 8}
        w={w}
        h={16}
        r={4}
        fill="fill-well"
        stroke={error ? 'stroke-danger' : 'stroke-control'}
      />
      {children}
    </g>
  )
}

function Chevron({ x, y }: { x: number; y: number }) {
  return (
    <path
      d={`M${x} ${y}l3 3 3-3`}
      className="fill-none stroke-muted"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...THIN}
    />
  )
}

function Check({ x, y, tone = 'stroke-on-action' }: { x: number; y: number; tone?: string }) {
  return (
    <path
      d={`M${x} ${y}l2.5 2.5 4.5-5`}
      className={`fill-none ${tone}`}
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  )
}

function Svg({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return (
    <svg
      viewBox="0 0 160 100"
      className="h-full w-full"
      aria-hidden
      // A Box screen stays dark in both themes: its drawing too.
      {...(dark ? { 'data-theme': 'dark' } : {})}
    >
      {children}
    </svg>
  )
}

/** The horizon: the land, and rays standing on it. */
function Horizon({ rays, accent }: { rays: number[]; accent: number }) {
  const cx = 80,
    cy = 190,
    r = 110
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} className="fill-land stroke-land-line" {...THIN} />
      {rays.map((len, i) => {
        const a = ((i / (rays.length - 1)) * 70 - 35) * (Math.PI / 180)
        const x1 = cx + r * Math.sin(a),
          y1 = cy - r * Math.cos(a),
          x2 = cx + (r + len) * Math.sin(a),
          y2 = cy - (r + len) * Math.cos(a)
        const on = i === accent
        return (
          <g key={i}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              className={on ? 'stroke-accent' : 'stroke-ray'}
              strokeWidth={on ? 1.5 : 1}
            />
            <circle
              cx={x2}
              cy={y2}
              r={on ? 2.2 : 1.4}
              className={on ? 'fill-accent' : 'fill-ray-tip'}
            />
          </g>
        )
      })}
    </g>
  )
}

const PICTOS: Record<string, ReactNode> = {
  button: (
    <Svg>
      <Btn x={18} y={43} w={44} kind="primary" />
      <Btn x={68} y={43} w={36} />
      <Text x={114} y={48} w={26} />
    </Svg>
  ),

  tooltip: (
    <Svg>
      <Panel x={46} y={22} w={68} h={20} r={5} fill="fill-button" stroke="stroke-button-line" />
      <Text x={53} y={30} w={34} tone="fill-ink" />
      <Panel x={93} y={27} w={14} h={10} r={3} fill="fill-button" stroke="stroke-button-line" />
      <path d="M76 42l4 4 4-4" className="fill-button stroke-button-line" {...THIN} />
      <Panel x={71} y={54} w={18} h={18} r={4} fill="fill-button" stroke="stroke-button-line" />
      <circle cx={80} cy={63} r={3.5} className="fill-none stroke-ink" {...THIN} />
    </Svg>
  ),

  menu: (
    <Svg>
      <Panel x={40} y={12} w={18} h={14} r={4} fill="fill-button" stroke="stroke-button-line" />
      {[45, 49, 53].map((x) => (
        <circle key={x} cx={x} cy={19} r={1} className="fill-ink" />
      ))}
      <Panel x={40} y={30} w={84} h={60} r={6} fill="fill-button" stroke="stroke-button-line" />
      <Panel x={44} y={34} w={76} h={12} r={3} fill="fill-button-hover" stroke="stroke-none" />
      {[38, 51].map((y) => (
        <g key={y}>
          <circle cx={51} cy={y + 2} r={2} className="fill-muted" />
          <Text x={57} y={y} w={36} tone="fill-ink" />
        </g>
      ))}
      <line x1={44} y1={63} x2={120} y2={63} className="stroke-line" {...THIN} />
      <circle cx={51} cy={76} r={2} className="fill-danger" />
      <Text x={57} y={74} w={26} tone="fill-danger" />
    </Svg>
  ),

  segmented: (
    <Svg>
      <Panel x={26} y={40} w={108} h={20} r={5} fill="fill-head" stroke="stroke-line" />
      <Panel x={28} y={42} w={34} h={16} r={4} fill="fill-selected" stroke="stroke-button-line" />
      <Text x={36} y={48} w={18} tone="fill-ink" />
      <Text x={72} y={48} w={18} />
      <Text x={106} y={48} w={18} />
    </Svg>
  ),

  filters: (
    <Svg>
      <Panel x={20} y={38} w={56} h={24} r={5} fill="fill-ok-ground" stroke="stroke-ok-line" />
      <circle cx={31} cy={50} r={4} className="fill-none stroke-ok" strokeWidth={1.4} />
      <Text x={40} y={48} w={28} tone="fill-ok" />
      <Panel x={84} y={38} w={56} h={24} r={5} fill="fill-block" stroke="stroke-line" />
      <path
        d="M95 46l4 7h-8z"
        className="fill-none stroke-warn"
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      <Text x={104} y={48} w={28} tone="fill-warn" />
    </Svg>
  ),

  field: (
    <Svg>
      <Input x={24} y={14} w={112}>
        <Text x={32} y={28} w={30} tone="fill-ink" />
      </Input>
      <Input x={24} y={52} w={112} error>
        <Text x={32} y={66} w={40} tone="fill-ink" />
      </Input>
      <circle cx={27} cy={86} r={2.5} className="fill-danger" />
      <Text x={33} y={84} w={56} tone="fill-danger" />
    </Svg>
  ),

  select: (
    <Svg>
      <Input x={30} y={8} w={100}>
        <path d="M38 24l3-5 3 5z" className="fill-warn" />
        <Text x={48} y={22} w={30} tone="fill-ink" />
        <Chevron x={119} y={21} />
      </Input>
      <Panel x={30} y={38} w={100} h={54} r={6} fill="fill-button" stroke="stroke-button-line" />
      {[42, 58, 74].map((y, i) => (
        <g key={y}>
          {i === 1 && (
            <Panel x={34} y={y} w={92} h={14} r={3} fill="fill-button-hover" stroke="stroke-none" />
          )}
          <circle
            cx={42}
            cy={y + 7}
            r={2.5}
            className={['fill-muted', 'fill-warn', 'fill-ok'][i]}
          />
          <Text x={48} y={y + 5} w={[26, 30, 22][i]!} tone="fill-ink" />
        </g>
      ))}
      <Check x={113} y={65} tone="stroke-ink" />
    </Svg>
  ),

  combobox: (
    <Svg>
      <Input x={30} y={8} w={100}>
        <Text x={38} y={22} w={22} tone="fill-ink" />
        <line x1={62} y1={20} x2={62} y2={28} className="stroke-ink" {...THIN} />
        <Chevron x={119} y={21} />
      </Input>
      <Panel x={30} y={38} w={100} h={44} r={6} fill="fill-button" stroke="stroke-button-line" />
      <Panel x={34} y={42} w={92} h={14} r={3} fill="fill-button-hover" stroke="stroke-none" />
      <Text x={41} y={47} w={14} tone="fill-ink" />
      <Text x={55} y={47} w={26} />
      <Text x={41} y={63} w={14} tone="fill-ink" />
      <Text x={55} y={63} w={20} />
    </Svg>
  ),

  'date-field': (
    <Svg>
      <Input x={24} y={6} w={84} label={false}>
        <Text x={31} y={20} w={10} tone="fill-ink" />
        <Text x={44} y={20} w={10} tone="fill-ink" />
        <Text x={57} y={20} w={18} tone="fill-ink" />
        <rect
          x={95}
          y={18}
          width={7}
          height={7}
          rx={1.5}
          className="fill-none stroke-muted"
          {...THIN}
        />
      </Input>
      <Panel x={24} y={34} w={112} h={60} r={6} fill="fill-button" stroke="stroke-button-line" />
      {Array.from({ length: 21 }, (_, i) => {
        const col = i % 7,
          row = Math.floor(i / 7)
        const on = i === 10
        return (
          <rect
            key={i}
            x={32 + col * 14}
            y={42 + row * 16}
            width={10}
            height={10}
            rx={2.5}
            className={on ? 'fill-action' : 'fill-line'}
          />
        )
      })}
    </Svg>
  ),

  'checkbox-switch': (
    <Svg>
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
      <rect x={106} y={59} width={24} height={14} rx={7} className="fill-action" />
      <circle cx={123} cy={66} r={5} className="fill-on-action" />
      <Text x={30} y={83} w={44} tone="fill-ink" />
      <rect x={106} y={79} width={24} height={14} rx={7} className="fill-switch-off" />
      <circle cx={113} cy={86} r={5} className="fill-switch-knob" />
    </Svg>
  ),

  'slider-stepper': (
    <Svg>
      <Text x={24} y={18} w={30} tone="fill-ink" />
      <Text x={120} y={18} w={16} />
      <rect x={24} y={32} width={112} height={4} rx={2} className="fill-track" />
      <rect x={24} y={32} width={48} height={4} rx={2} className="fill-accent" />
      <circle cx={72} cy={34} r={6} className="fill-switch-knob stroke-control" {...THIN} />
      <Panel x={46} y={60} w={20} h={20} r={4} fill="fill-button" stroke="stroke-button-line" />
      <line x1={52} y1={70} x2={60} y2={70} className="stroke-ink" strokeWidth={1.4} />
      <Text x={72} y={68} w={16} />
      <Panel x={94} y={60} w={20} h={20} r={4} fill="fill-button" stroke="stroke-button-line" />
      <path d="M100 70h8M104 66v8" className="stroke-ink" strokeWidth={1.4} />
    </Svg>
  ),

  'status-tag': (
    <Svg>
      <circle cx={30} cy={32} r={4.5} className="fill-none stroke-ok" strokeWidth={1.4} />
      <Text x={38} y={30} w={22} tone="fill-ok" />
      <path
        d="M72 27l5 9h-10z"
        className="fill-none stroke-warn"
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      <Text x={82} y={30} w={22} tone="fill-warn" />
      <circle cx={116} cy={32} r={4.5} className="fill-none stroke-danger" strokeWidth={1.4} />
      <Text x={124} y={30} w={14} tone="fill-danger" />
      <Panel x={24} y={56} w={34} h={14} r={7} fill="fill-none" stroke="stroke-button-line" />
      <Text x={31} y={61} w={20} />
      <Panel x={64} y={56} w={40} h={14} r={7} fill="fill-ok-ground" stroke="stroke-ok-line" />
      <Text x={71} y={61} w={26} tone="fill-ok" />
      <rect x={110} y={56} width={14} height={14} rx={7} className={PILL} />
      <circle cx={134} cy={63} r={7} className={PILL} />
    </Svg>
  ),

  tier: (
    <Svg>
      {[
        [26, 1],
        [46, 2],
        [66, 4],
      ].map(([y, on]) => (
        <g key={y}>
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x={34 + i * 7}
              y={y}
              width={4}
              height={14}
              rx={2}
              className={i < on! ? 'fill-ink' : 'fill-track'}
            />
          ))}
          <Text x={72} y={y! + 5} w={54} />
        </g>
      ))}
    </Svg>
  ),

  identity: (
    <Svg>
      {[
        [26, 'fill-identity-1', 44],
        [46, 'fill-identity-2', 34],
        [66, 'fill-identity-3', 50],
      ].map(([y, fill, w]) => (
        <g key={y as number}>
          <rect
            x={30}
            y={(y as number) + 1}
            width={12}
            height={12}
            rx={3}
            className={fill as string}
          />
          <Text x={50} y={(y as number) + 5} w={w as number} tone="fill-ink" />
        </g>
      ))}
    </Svg>
  ),

  notice: (
    <Svg>
      <Panel x={14} y={34} w={132} h={32} r={7} fill="fill-warn-ground" stroke="stroke-warn-line" />
      <path
        d="M25 44l5 9h-10z"
        className="fill-none stroke-warn"
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      <Text x={36} y={44} w={40} tone="fill-ink" />
      <Text x={36} y={52} w={56} />
      <Btn x={108} y={43} w={30} />
    </Svg>
  ),

  toast: (
    <Svg>
      <Text x={20} y={16} w={60} tone="fill-line" />
      <Text x={20} y={26} w={100} tone="fill-line" />
      <Text x={20} y={36} w={84} tone="fill-line" />
      <Panel x={28} y={62} w={104} h={24} r={7} fill="fill-button" stroke="stroke-button-line" />
      <Text x={38} y={72} w={50} tone="fill-ink" />
      <Text x={100} y={72} w={22} tone="fill-accent" />
    </Svg>
  ),

  dialog: (
    <Svg>
      <rect x={0} y={0} width={160} height={100} className="fill-ground" />
      <Panel x={26} y={14} w={108} h={72} r={8} fill="fill-block" stroke="stroke-line" />
      <path d="M27 30v-8a7 7 0 0 1 7-7h92a7 7 0 0 1 7 7v8z" className="fill-head" />
      <line x1={26} y1={30} x2={134} y2={30} className="stroke-line" {...THIN} />
      <Text x={34} y={21} w={36} tone="fill-ink" />
      <Text x={34} y={40} w={88} />
      <Text x={34} y={48} w={60} />
      <line x1={26} y1={62} x2={134} y2={62} className="stroke-line" {...THIN} />
      <Btn x={70} y={67} w={28} />
      <Btn x={102} y={67} w={26} kind="solid" />
    </Svg>
  ),

  'save-bar': (
    <Svg>
      {[14, 30, 46].map((y) => (
        <g key={y}>
          <Text x={20} y={y} w={40} tone="fill-ink" />
          <rect
            x={116}
            y={y - 4}
            width={22}
            height={12}
            rx={6}
            className={y === 30 ? 'fill-action' : 'fill-switch-off'}
          />
          <circle
            cx={y === 30 ? 132 : 122}
            cy={y + 2}
            r={4}
            className={y === 30 ? 'fill-on-action' : 'fill-switch-knob'}
          />
        </g>
      ))}
      <Panel x={14} y={66} w={132} h={24} r={7} fill="fill-button" stroke="stroke-button-line" />
      <Text x={24} y={76} w={40} tone="fill-ink" />
      <Text x={84} y={76} w={18} />
      <Btn x={108} y={71} w={32} kind="primary" />
    </Svg>
  ),

  'empty-state': (
    <Svg>
      <Panel x={20} y={10} w={120} h={80} r={8} />
      <rect
        x={72}
        y={22}
        width={16}
        height={16}
        rx={4}
        className="fill-none stroke-muted"
        {...THIN}
      />
      <Text x={56} y={46} w={48} tone="fill-ink" />
      <Text x={48} y={54} w={64} />
      <Btn x={62} y={66} w={36} />
    </Svg>
  ),

  'box-list': (
    <Svg>
      <Panel x={16} y={8} w={128} h={84} r={8} />
      <path d="M17 24v-8a7 7 0 0 1 7-7h112a7 7 0 0 1 7 7v8z" className="fill-head" />
      <line x1={16} y1={24} x2={144} y2={24} className="stroke-line" {...THIN} />
      <Text x={24} y={14} w={30} tone="fill-ink" />
      {[30, 52, 74].map((y, i) => (
        <g key={y}>
          {i > 0 && (
            <line x1={16} y1={y - 3} x2={144} y2={y - 3} className="stroke-line" {...THIN} />
          )}
          <circle
            cx={27}
            cy={y + 6}
            r={3.5}
            className={`fill-none ${i === 1 ? 'stroke-warn' : 'stroke-ok'}`}
            strokeWidth={1.4}
          />
          <Text x={36} y={y + 1} w={34} tone="fill-ink" />
          <Text x={36} y={y + 9} w={50} />
          <Text x={116} y={y + 4} w={20} />
        </g>
      ))}
    </Svg>
  ),

  'stats-progress': (
    <Svg>
      <Panel x={14} y={14} w={132} h={44} r={7} />
      <line x1={58} y1={14} x2={58} y2={58} className="stroke-line" {...THIN} />
      <line x1={102} y1={14} x2={102} y2={58} className="stroke-line" {...THIN} />
      {[
        [22, 'fill-muted', 'fill-ink'],
        [66, 'fill-warn', 'fill-ink'],
        [110, 'fill-ok', 'fill-ink'],
      ].map(([x, label, value]) => (
        <g key={x as number}>
          <Text x={x as number} y={24} w={22} tone={label as string} />
          <Text x={x as number} y={36} w={12} h={12} tone={value as string} />
        </g>
      ))}
      <rect x={14} y={74} width={96} height={6} rx={3} className="fill-track" />
      <rect x={14} y={74} width={30} height={6} rx={3} className="fill-ok-bar" />
      <rect x={46} y={74} width={16} height={6} className="fill-warn-bar" />
      <rect x={64} y={74} width={20} height={6} className="fill-control" />
    </Svg>
  ),

  tabs: (
    <Svg>
      <Text x={20} y={20} w={28} tone="fill-ink" />
      <Text x={60} y={20} w={28} />
      <Text x={100} y={20} w={24} />
      <line x1={14} y1={34} x2={146} y2={34} className="stroke-line" {...THIN} />
      <rect x={14} y={32} width={40} height={2.5} rx={1} className="fill-accent" />
      <Text x={20} y={48} w={110} tone="fill-line" />
      <Text x={20} y={58} w={90} tone="fill-line" />
      <Text x={20} y={68} w={100} tone="fill-line" />
    </Svg>
  ),

  accordion: (
    <Svg>
      <Panel x={16} y={8} w={128} h={84} r={8} />
      <Text x={26} y={18} w={42} tone="fill-ink" />
      <Text x={106} y={18} w={22} />
      <path
        d="M134 18l3 3 3-3"
        className="fill-none stroke-muted"
        {...THIN}
        transform="translate(-4 0)"
      />
      <Btn x={26} y={32} w={34} />
      {[54, 74].map((y) => (
        <g key={y}>
          <line x1={16} y1={y} x2={144} y2={y} className="stroke-line" {...THIN} />
          <Text x={26} y={y + 8} w={38} tone="fill-ink" />
          <path d={`M132 ${y + 7}l3 3-3 3`} className="fill-none stroke-muted" {...THIN} />
        </g>
      ))}
    </Svg>
  ),

  drawer: (
    <Svg>
      <Text x={14} y={16} w={50} tone="fill-line" />
      <Text x={14} y={28} w={66} tone="fill-line" />
      <Text x={14} y={40} w={58} tone="fill-line" />
      <Text x={14} y={52} w={66} tone="fill-line" />
      <rect
        x={90}
        y={0}
        width={70}
        height={100}
        className="fill-block stroke-button-line"
        {...THIN}
      />
      <Text x={98} y={10} w={28} tone="fill-ink" />
      <line x1={90} y1={22} x2={160} y2={22} className="stroke-line" {...THIN} />
      <Text x={98} y={32} w={24} />
      <Panel x={98} y={40} w={54} h={14} r={4} fill="fill-well" stroke="stroke-control" />
      <Text x={98} y={64} w={24} />
      <Panel x={98} y={72} w={54} h={14} r={4} fill="fill-well" stroke="stroke-control" />
    </Svg>
  ),

  'app-bar': (
    <Svg>
      <rect x={0} y={24} width={160} height={46} className="fill-bar stroke-line" {...THIN} />
      <circle cx={18} cy={37} r={5} className="fill-logo" />
      <Text x={28} y={35} w={26} tone="fill-ink" />
      <circle cx={142} cy={37} r={6} className="fill-button-hover" />
      <Text x={14} y={56} w={24} tone="fill-ink" />
      <Text x={50} y={56} w={24} />
      <Text x={86} y={56} w={24} />
      <rect x={10} y={67.5} width={32} height={2.5} rx={1} className="fill-accent" />
    </Svg>
  ),

  page: (
    <Svg>
      <Text x={16} y={16} w={44} h={8} tone="fill-ink" />
      <Text x={66} y={18} w={20} />
      <Btn x={108} y={13} w={36} kind="primary" />
      <Panel x={16} y={36} w={128} h={54} r={7} />
      <path d="M17 50v-7a6 6 0 0 1 6-6h114a6 6 0 0 1 6 6v7z" className="fill-head" />
      <line x1={16} y1={50} x2={144} y2={50} className="stroke-line" {...THIN} />
      <Text x={24} y={41} w={28} tone="fill-ink" />
      <Text x={24} y={60} w={84} tone="fill-line" />
      <Text x={24} y={74} w={60} tone="fill-line" />
    </Svg>
  ),

  'side-nav': (
    <Svg>
      <Panel x={12} y={14} w={46} h={16} r={4} fill="fill-button" stroke="stroke-button-line" />
      <Text x={18} y={20} w={26} tone="fill-ink" />
      <Text x={18} y={40} w={22} />
      <Text x={18} y={56} w={28} />
      <Text x={18} y={72} w={20} />
      <Panel x={68} y={14} w={80} h={72} r={7} />
      <line x1={68} y1={50} x2={148} y2={50} className="stroke-line" {...THIN} />
      <Text x={76} y={26} w={26} tone="fill-ink" />
      <Text x={76} y={34} w={20} />
      <rect x={118} y={25} width={22} height={12} rx={6} className="fill-action" />
      <circle cx={134} cy={31} r={4} className="fill-on-action" />
      <Text x={76} y={62} w={22} tone="fill-ink" />
      <Text x={76} y={70} w={26} />
      <Panel x={112} y={60} w={28} h={14} r={4} fill="fill-well" stroke="stroke-control" />
    </Svg>
  ),

  'ui-provider': (
    <Svg>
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
    </Svg>
  ),

  'horizon-figure': (
    <Svg dark>
      <rect x={0} y={0} width={160} height={100} rx={8} className="fill-block" />
      <Text x={14} y={12} w={40} h={12} tone="fill-ink" />
      <Text x={14} y={30} w={34} />
      <Horizon rays={[18, 22, 30, 20, 36, 26, 16]} accent={4} />
    </Svg>
  ),

  timeline: (
    <Svg dark>
      <rect x={0} y={0} width={160} height={100} rx={8} className="fill-block" />
      <Text x={14} y={12} w={36} tone="fill-ink" />
      <Text x={70} y={26} w={30} tone="fill-accent" />
      <Horizon rays={[8, 4, 12, 12, 26, 2, 2, 2, 2, 2]} accent={4} />
    </Svg>
  ),

  dial: (
    <Svg>
      {Array.from({ length: 27 }, (_, i) => {
        const a = ((i / 26) * 270 - 135) * (Math.PI / 180)
        const on = i < 11
        return (
          <line
            key={i}
            x1={80 + 30 * Math.sin(a)}
            y1={50 - 30 * Math.cos(a)}
            x2={80 + 38 * Math.sin(a)}
            y2={50 - 38 * Math.cos(a)}
            className={on ? 'stroke-accent' : 'stroke-track'}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        )
      })}
      <Text x={70} y={42} w={20} h={12} tone="fill-ink" />
      <Text x={74} y={58} w={12} />
    </Svg>
  ),

  'window-bar': (
    <Svg>
      <rect x={0} y={30} width={160} height={30} className="fill-bar stroke-line" {...THIN} />
      {[12, 21, 30].map((x) => (
        <circle key={x} cx={x} cy={45} r={3} className="fill-line" />
      ))}
      <circle cx={46} cy={45} r={5} className="fill-logo" />
      <Panel x={58} y={37} w={40} h={16} r={4} fill="fill-selected" stroke="stroke-button-line" />
      <Text x={64} y={43} w={24} tone="fill-ink" />
      <Text x={106} y={43} w={26} />
      <path d="M144 45h8M148 41v8" className="stroke-muted" strokeWidth={1.2} />
      <Text x={14} y={72} w={80} tone="fill-line" />
      <Text x={14} y={82} w={56} tone="fill-line" />
    </Svg>
  ),

  launch: (
    <Svg dark>
      <rect x={0} y={0} width={160} height={100} rx={8} className="fill-block" />
      <Text x={14} y={12} w={44} h={10} tone="fill-ink" />
      <Text x={14} y={28} w={70} />
      <Btn x={14} y={38} w={44} kind="primary" />
      <circle cx={80} cy={250} r={176} className="fill-none stroke-track" {...THIN} />
      <circle cx={80} cy={250} r={164} className="fill-land stroke-land-line" {...THIN} />
      <circle cx={58} cy={75.5} r={2} className="fill-ray-tip" />
      <circle cx={102} cy={75.5} r={2} className="fill-ray-tip" />
      <circle cx={80} cy={74} r={4} className="fill-accent" />
    </Svg>
  ),

  board: (
    <Svg>
      {[10, 60, 110].map((x, col) => (
        <g key={x}>
          <circle cx={x + 3} cy={12} r={2.5} className={col === 2 ? 'fill-ok' : 'fill-muted'} />
          <Text x={x + 9} y={10} w={24} tone="fill-ink" />
          {Array.from({ length: [2, 1, 1][col]! }, (_, i) => (
            <g key={i}>
              <Panel x={x} y={22 + i * 36} w={42} h={30} r={5} />
              <Text x={x + 6} y={28 + i * 36} w={16} />
              <Text x={x + 6} y={36 + i * 36} w={28} tone="fill-ink" />
              <circle cx={x + 9} cy={46 + i * 36} r={3} className={PILL} />
            </g>
          ))}
        </g>
      ))}
    </Svg>
  ),

  tree: (
    <Svg dark>
      <rect x={0} y={0} width={160} height={100} rx={8} className="fill-block" />
      <path
        d="M38 30h12v20h12M38 30h12v46h12M100 50h12v0h4"
        className="fill-none stroke-land-line"
        {...THIN}
      />
      {[
        [8, 22, 'shape-target'],
        [62, 42, 'shape-triangle'],
        [62, 68, 'shape-diamond'],
        [116, 42, 'shape-star'],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <Panel
            x={x as number}
            y={y as number}
            w={36}
            h={16}
            r={4}
            fill="fill-land"
            stroke="stroke-button-line"
          />
          <circle cx={(x as number) + 7} cy={(y as number) + 8} r={2.5} className="fill-ink" />
          <Text x={(x as number) + 13} y={(y as number) + 6} w={18} tone="fill-ink" />
        </g>
      ))}
    </Svg>
  ),

  logo: (
    <div className="flex items-center gap-3">
      <Logo size={44} />
    </div>
  ),

  'another-logo': (
    <Svg>
      <rect x={0} y={34} width={160} height={32} className="fill-bar stroke-line" {...THIN} />
      <path d="M14 58l9-16 5 9 3-4 9 11z" className="fill-ink" />
      <Text x={46} y={48} w={26} tone="fill-ink" />
      <circle cx={140} cy={50} r={6} className={PILL} />
    </Svg>
  ),

  icon: (
    <div className="grid grid-cols-4 gap-x-5 gap-y-4 text-ink">
      {(
        [
          'branch',
          'merge',
          'ticket',
          'calendar',
          'shape-target',
          'shape-triangle',
          'shape-star',
          'shape-diamond',
        ] as IconName[]
      ).map((name) => (
        <Icon key={name} name={name} size={20} />
      ))}
    </div>
  ),
}

/** The drawing of a component, or nothing when it has none yet. */
export function Picto({ id }: { id: string }) {
  return PICTOS[id] ?? null
}
