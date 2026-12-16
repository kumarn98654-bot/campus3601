import { useId, useMemo, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { ExamResult, FacultyMember, Student } from '../types/campus';

const WEEKLY_ATTENDANCE_DATA = [
  { label: 'Mon', fullDay: 'Monday', cs: 94, ee: 89, me: 85, ba: 91 },
  { label: 'Tue', fullDay: 'Tuesday', cs: 92, ee: 91, me: 84, ba: 89 },
  { label: 'Wed', fullDay: 'Wednesday', cs: 95, ee: 88, me: 86, ba: 93 },
  { label: 'Thu', fullDay: 'Thursday', cs: 91, ee: 87, me: 82, ba: 90 },
  { label: 'Fri', fullDay: 'Friday', cs: 89, ee: 85, me: 80, ba: 88 },
];

type AttendanceMetric = 'all' | 'cs' | 'ee' | 'ba';

interface ChartPoint {
  x: number;
  y: number;
  val: number;
  avgVal: number;
  avgY: number;
  label: string;
  fullDay: string;
  raw: (typeof WEEKLY_ATTENDANCE_DATA)[number];
}

function buildSmoothSplinePath(pts: Array<{ x: number; y: number }>): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;

  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i === 0 ? i : i - 1];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];

    const tension = 0.22;
    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = p1.y + (p2.y - p0.y) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = p2.y - (p3.y - p1.y) * tension;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function AttendanceTrendChart() {
  const uid = useId().replace(/:/g, '');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [metric, setMetric] = useState<AttendanceMetric>('all');

  const maxVal = 100;
  const minVal = 70;
  const chartH = 200;
  const chartW = 500;
  const padL = 40;
  const padR = 20;
  const padT = 18;
  const padB = 30;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const baselineY = padT + plotH;

  const getCampusAvg = (d: (typeof WEEKLY_ATTENDANCE_DATA)[number]) =>
    Number(((d.cs + d.ee + d.me + d.ba) / 4).toFixed(1));

  const getVal = (d: (typeof WEEKLY_ATTENDANCE_DATA)[number]) => {
    if (metric === 'cs') return d.cs;
    if (metric === 'ee') return d.ee;
    if (metric === 'ba') return d.ba;
    return getCampusAvg(d);
  };

  const points: ChartPoint[] = useMemo(
    () =>
      WEEKLY_ATTENDANCE_DATA.map((d, i) => {
        const val = getVal(d);
        const avgVal = getCampusAvg(d);
        const x = padL + (i / (WEEKLY_ATTENDANCE_DATA.length - 1)) * plotW;
        const y = padT + ((maxVal - val) / (maxVal - minVal)) * plotH;
        const avgY = padT + ((maxVal - avgVal) / (maxVal - minVal)) * plotH;
        return { x, y, val, avgVal, avgY, label: d.label, fullDay: d.fullDay, raw: d };
      }),
    [metric]
  );

  const linePath = useMemo(() => buildSmoothSplinePath(points), [points]);
  const avgComparisonPath = useMemo(
    () => buildSmoothSplinePath(points.map((p) => ({ x: p.x, y: p.avgY }))),
    [points]
  );
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${baselineY.toFixed(
    1
  )} L ${points[0].x.toFixed(1)} ${baselineY.toFixed(1)} Z`;

  const weeklyMean = (
    points.reduce((acc, p) => acc + p.val, 0) / points.length
  ).toFixed(1);
  const peakVal = Math.max(...points.map((p) => p.val));
  const lowVal = Math.min(...points.map((p) => p.val));
  const targetY = padT + ((maxVal - 75) / (maxVal - minVal)) * plotH;

  const activePoint = hoveredIdx !== null ? points[hoveredIdx] : null;
  const displayHeadline = activePoint ? `${activePoint.val.toFixed(1)}%` : `${weeklyMean}%`;
  const displaySubMeta = activePoint
    ? `${activePoint.fullDay} · ${(activePoint.val - 75).toFixed(1)} pts above 75% min`
    : `5-day mean · Peak ${peakVal}% · Low ${lowVal}%`;

  const tooltipAlignRight = hoveredIdx !== null && hoveredIdx >= points.length - 2;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col h-full text-white">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
          <div>
            <h3 className="text-base font-semibold tracking-tight text-white">
              Weekly Attendance Rate
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Daily lecture check-in trajectory across active cohorts
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Attendance cohort filter"
            className="inline-flex items-center gap-0.5 p-1 rounded-xl bg-white/[0.06] border border-white/10 backdrop-blur-xs"
          >
            {[
              { id: 'all', label: 'All' },
              { id: 'cs', label: 'CS' },
              { id: 'ee', label: 'EE' },
              { id: 'ba', label: 'BBA' },
            ].map((tab) => {
              const selected = metric === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setMetric(tab.id as AttendanceMetric)}
                  className={`relative px-2.5 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 z-10 ${
                    selected
                      ? 'text-emerald-200'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId={`att-tab-${uid}`}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-emerald-500/20 border border-emerald-400/40 -z-10"
                    />
                  )}
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Executive KPI Readout */}
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-2 border-b border-white/10">
          <div className="flex items-baseline gap-3">
            <span className="text-2xl sm:text-[28px] leading-none font-bold tracking-tight font-mono tabular-nums text-white">
              {displayHeadline}
            </span>
            <span className="text-xs text-emerald-300/90 tabular-nums">
              {displaySubMeta}
            </span>
          </div>
          {metric !== 'all' && (
            <span className="text-[11px] text-slate-400 font-mono tabular-nums">
              Dashed line: Campus avg
            </span>
          )}
        </div>

        <div className="relative flex-1 min-h-[205px]">
          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="w-full h-full overflow-visible select-none"
            role="img"
            aria-label="Weekly attendance rate trend chart"
          >
            <defs>
              <linearGradient id={`att-area-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.34" />
                <stop offset="55%" stopColor="#06B6D4" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id={`att-stroke-${uid}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#22D3EE" />
                <stop offset="50%" stopColor="#34D399" />
                <stop offset="100%" stopColor="#10B981" />
              </linearGradient>
              <linearGradient id={`att-beam-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.04" />
                <stop offset="50%" stopColor="#34D399" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.02" />
              </linearGradient>
              <filter id={`att-glow-${uid}`} x="-15%" y="-25%" width="130%" height="150%">
                <feGaussianBlur stdDeviation="3.6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Subtle Vertical Day Gridlines */}
            {points.map((pt) => (
              <line
                key={`v-${pt.label}`}
                x1={pt.x}
                y1={padT}
                x2={pt.x}
                y2={baselineY}
                stroke="rgba(255,255,255,0.05)"
                strokeWidth="1"
              />
            ))}

            {/* Horizontal Gridlines */}
            {[70, 80, 90, 100].map((tick) => {
              const y = padT + ((maxVal - tick) / (maxVal - minVal)) * plotH;
              return (
                <g key={tick}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={chartW - padR}
                    y2={y}
                    stroke={tick === 70 ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.08)'}
                    strokeDasharray={tick === 70 ? undefined : '3 4'}
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 9}
                    y={y + 3.5}
                    textAnchor="end"
                    className="fill-slate-400 text-[10px] font-mono tabular-nums"
                  >
                    {tick}%
                  </text>
                </g>
              );
            })}

            {/* Minimum Compliance Threshold Reference */}
            <g>
              <line
                x1={padL}
                y1={targetY}
                x2={chartW - padR}
                y2={targetY}
                stroke="rgba(251, 191, 36, 0.55)"
                strokeDasharray="4 4"
                strokeWidth="1.25"
              />
              <text
                x={chartW - padR}
                y={targetY - 5}
                textAnchor="end"
                className="fill-amber-300/85 text-[9.5px] font-mono tabular-nums font-medium"
              >
                75% Min Target
              </text>
            </g>

            {/* Campus Average Comparison Ghost Curve when filtered */}
            {metric !== 'all' && (
              <path
                d={avgComparisonPath}
                fill="none"
                stroke="rgba(148, 163, 184, 0.45)"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
            )}

            {/* Area Fill */}
            <motion.path
              key={`area-${metric}`}
              d={areaPath}
              fill={`url(#att-area-${uid})`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
            />

            {/* Primary Spline Curve with Luminous Cinema Glow */}
            <motion.path
              key={`line-${metric}`}
              d={linePath}
              fill="none"
              stroke={`url(#att-stroke-${uid})`}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter={`url(#att-glow-${uid})`}
              initial={{ pathLength: 0, opacity: 0.5 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            />

            {/* Active Laser Crosshair Beam */}
            {activePoint && (
              <g pointerEvents="none">
                <rect
                  x={activePoint.x - 16}
                  y={padT}
                  width={32}
                  height={plotH}
                  fill={`url(#att-beam-${uid})`}
                  rx={4}
                />
                <line
                  x1={activePoint.x}
                  y1={padT}
                  x2={activePoint.x}
                  y2={baselineY}
                  stroke="rgba(52, 211, 153, 0.65)"
                  strokeWidth="1"
                  strokeDasharray="2 3"
                />
              </g>
            )}

            {/* Interactive Nodes & Weekday Labels */}
            {points.map((pt, i) => {
              const active = hoveredIdx === i;
              const dimmed = hoveredIdx !== null && !active;
              return (
                <g
                  key={pt.label}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onFocus={() => setHoveredIdx(i)}
                  onBlur={() => setHoveredIdx(null)}
                  tabIndex={0}
                  aria-label={`${pt.fullDay}: ${pt.val}% attendance`}
                >
                  <rect
                    x={pt.x - 36}
                    y={padT - 6}
                    width={72}
                    height={plotH + 34}
                    fill="transparent"
                  />

                  {active && (
                    <>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={12}
                        fill="rgba(52, 211, 153, 0.16)"
                      />
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={7.5}
                        fill="none"
                        stroke="rgba(34, 211, 238, 0.55)"
                        strokeWidth="1"
                      />
                    </>
                  )}

                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={active ? 5 : 3.8}
                    fill="#07131F"
                    stroke={active ? '#34D399' : '#22D3EE'}
                    className={`transition-opacity duration-200 ${
                      dimmed ? 'opacity-45' : 'opacity-100'
                    }`}
                    strokeWidth={active ? 2.8 : 2.2}
                  />

                  <text
                    x={pt.x}
                    y={chartH - 7}
                    textAnchor="middle"
                    className={`text-[11px] font-medium transition-colors ${
                      active ? 'fill-emerald-300 font-semibold' : 'fill-slate-400'
                    }`}
                  >
                    {pt.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Floating Frosted Obsidian Tooltip */}
          {activePoint && (
            <div
              style={{
                left: `${(activePoint.x / chartW) * 100}%`,
                top: `${Math.max(4, (activePoint.y / chartH) * 100 - 12)}%`,
                transform: tooltipAlignRight
                  ? 'translate(-108%, -35%)'
                  : 'translate(12%, -35%)',
              }}
              className="absolute z-20 pointer-events-none min-w-[156px] rounded-xl bg-slate-950/95 text-white px-3 py-2.5 shadow-2xl border border-emerald-400/30 backdrop-blur-md"
            >
              <div className="flex items-center justify-between gap-3 pb-1.5 mb-1.5 border-b border-white/10">
                <span className="text-[11px] font-medium text-slate-300">
                  {activePoint.fullDay}
                </span>
                <span className="text-xs font-mono tabular-nums font-bold text-emerald-300">
                  {activePoint.val}%
                </span>
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10.5px] font-mono tabular-nums text-slate-300">
                <span>CS: {activePoint.raw.cs}%</span>
                <span>EE: {activePoint.raw.ee}%</span>
                <span>ME: {activePoint.raw.me}%</span>
                <span>BA: {activePoint.raw.ba}%</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </MotionConfig>
  );
}

const FEE_MONTHLY_DATA = [
  { month: 'Aug', fullMonth: 'August', collected: 142, pending: 24 },
  { month: 'Sep', fullMonth: 'September', collected: 186, pending: 19 },
  { month: 'Oct', fullMonth: 'October', collected: 118, pending: 15 },
  { month: 'Nov', fullMonth: 'November', collected: 204, pending: 28 },
  { month: 'Dec', fullMonth: 'December', collected: 164, pending: 34 },
];

export function FeeCollectionChart() {
  const [hovered, setHovered] = useState<number | null>(null);
  const maxTotal = 250; // $k
  const totalCollected = FEE_MONTHLY_DATA.reduce((sum, item) => sum + item.collected, 0);
  const totalPending = FEE_MONTHLY_DATA.reduce((sum, item) => sum + item.pending, 0);
  const realizationPct = ((totalCollected / (totalCollected + totalPending)) * 100).toFixed(1);

  const activeItem = hovered !== null ? FEE_MONTHLY_DATA[hovered] : null;
  const activeRate = activeItem
    ? ((activeItem.collected / (activeItem.collected + activeItem.pending)) * 100).toFixed(1)
    : realizationPct;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col h-full">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
          <div>
            <h3 className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Fee Collection vs. Pending Dues
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Monthly bursar receipts &amp; outstanding receivables ($k)
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400 pt-0.5">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-gradient-to-t from-blue-700 to-sky-500 inline-block" />
              Collected
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-slate-300 dark:bg-slate-600 inline-block" />
              Pending
            </span>
          </div>
        </div>

        {/* Executive KPI Strip */}
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-2 border-b border-slate-100 dark:border-slate-800/80">
          <div className="flex items-baseline gap-3">
            <span className="text-2xl sm:text-[28px] leading-none font-bold tracking-tight font-mono tabular-nums text-slate-900 dark:text-white">
              ${activeItem ? activeItem.collected : totalCollected}k
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {activeItem
                ? `${activeItem.fullMonth} · $${activeItem.pending}k due · ${activeRate}% settled`
                : `Fall total · ${realizationPct}% settled · $${totalPending}k pending`}
            </span>
          </div>
        </div>

        {/* Architectural Scale Grid + Stacked Bars */}
        <div className="relative flex-1 flex flex-col justify-end min-h-[205px] pt-6 pb-1">
          <div className="relative h-[156px] w-full flex">
            {/* Y-Axis Scale Lines */}
            <div className="absolute inset-0 pointer-events-none flex flex-col justify-between pr-2">
              {[240, 180, 120, 60, 0].map((tick) => (
                <div key={tick} className="flex items-center gap-2 w-full">
                  <span className="w-8 text-right text-[10px] font-mono tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
                    ${tick}k
                  </span>
                  <div
                    className={`flex-1 ${
                      tick === 0
                        ? 'border-b border-slate-200 dark:border-slate-700'
                        : 'border-b border-dashed border-slate-200/75 dark:border-slate-800'
                    }`}
                  />
                </div>
              ))}
            </div>

            {/* Bars Container */}
            <div className="relative z-10 flex-1 flex items-end justify-around gap-2 sm:gap-4 pl-10 pr-2 h-full">
              {FEE_MONTHLY_DATA.map((item, idx) => {
                const collectedPct = (item.collected / maxTotal) * 100;
                const pendingPct = (item.pending / maxTotal) * 100;
                const isHovered = hovered === idx;
                const isDimmed = hovered !== null && !isHovered;
                const itemRate = Math.round(
                  (item.collected / (item.collected + item.pending)) * 100
                );

                return (
                  <div
                    key={item.month}
                    className={`relative flex-1 max-w-[54px] h-full flex flex-col justify-end items-center cursor-pointer transition-opacity duration-200 ${
                      isDimmed ? 'opacity-45' : 'opacity-100'
                    }`}
                    onMouseEnter={() => setHovered(idx)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(idx)}
                    onBlur={() => setHovered(null)}
                    tabIndex={0}
                    aria-label={`${item.fullMonth}: $${item.collected}k collected, $${item.pending}k pending`}
                  >
                    {isHovered && (
                      <div className="absolute -top-11 z-20 px-2.5 py-1.5 rounded-lg bg-slate-950/95 dark:bg-slate-900/95 text-white text-[11px] whitespace-nowrap border border-slate-700/80 shadow-xl backdrop-blur-md pointer-events-none tabular-nums font-mono">
                        <span className="text-sky-400 font-semibold">${item.collected}k</span>
                        <span className="text-slate-400"> / ${item.pending}k due · </span>
                        <span className="text-emerald-400">{itemRate}%</span>
                      </div>
                    )}

                    {/* Vertical Column Track */}
                    <div className="w-full h-full rounded-t-md bg-slate-100/55 dark:bg-slate-800/30 flex flex-col justify-end px-1 sm:px-1.5 pt-2">
                      <motion.div
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{
                          duration: 0.55,
                          delay: idx * 0.055,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{
                          height: `${collectedPct + pendingPct}%`,
                          transformOrigin: 'bottom',
                        }}
                        className="w-full flex flex-col justify-end gap-[2px]"
                      >
                        {/* Pending Dues Segment */}
                        <div
                          style={{
                            height: `${(pendingPct / (collectedPct + pendingPct)) * 100}%`,
                          }}
                          className={`w-full rounded-t-sm transition-colors duration-200 ${
                            isHovered
                              ? 'bg-slate-400 dark:bg-slate-500'
                              : 'bg-slate-300/90 dark:bg-slate-600/80'
                          }`}
                        />
                        {/* Collected Segment */}
                        <div
                          style={{
                            height: `${(collectedPct / (collectedPct + pendingPct)) * 100}%`,
                          }}
                          className={`w-full rounded-b-[2px] border-t border-white/35 transition-all duration-200 ${
                            isHovered
                              ? 'bg-gradient-to-t from-blue-600 via-blue-500 to-sky-400 shadow-[0_0_18px_rgba(56,189,248,0.32)]'
                              : 'bg-gradient-to-t from-blue-700 via-blue-600 to-sky-500 dark:from-blue-600 dark:via-blue-500 dark:to-sky-400'
                          }`}
                        />
                      </motion.div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* X-Axis Labels */}
          <div className="flex items-center justify-around gap-2 sm:gap-4 pl-10 pr-2 mt-2.5">
            {FEE_MONTHLY_DATA.map((item, idx) => {
              const isHovered = hovered === idx;
              return (
                <div
                  key={item.month}
                  className="flex-1 max-w-[54px] text-center"
                >
                  <div
                    className={`text-xs font-medium transition-colors ${
                      isHovered
                        ? 'text-slate-900 dark:text-white font-semibold'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {item.month}
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
                    ${item.collected}k
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

type DeptSortMetric = 'students' | 'faculty' | 'gpa';

const DEPT_CINEMA_PALETTE = [
  '#F59E0B', // amber-500
  '#FB7185', // rose-400
  '#38BDF8', // sky-400
  '#34D399', // emerald-400
  '#A78BFA', // violet-400
  '#FBBF24', // amber-400
  '#2DD4BF', // teal-400
  '#F472B6', // pink-400
  '#818CF8', // indigo-400
];

export function DepartmentDistributionChart({
  students,
  faculty = [],
  departments,
}: {
  students: Student[];
  faculty?: FacultyMember[];
  departments: string[];
}) {
  const uid = useId().replace(/:/g, '');
  const [sortBy, setSortBy] = useState<DeptSortMetric>('students');
  const [hoveredDept, setHoveredDept] = useState<string | null>(null);

  const totalStudents = students.length;
  const totalFaculty = faculty.length;

  const deptStats = useMemo(() => {
    const rows = departments.map((dept, rawIdx) => {
      const list = students.filter((s) => s.department === dept);
      const facCount = faculty.filter((f) => f.department === dept).length;
      const gpaNum =
        list.length > 0
          ? list.reduce((acc, s) => acc + s.cgpa, 0) / list.length
          : 0;
      const avgGpa = list.length > 0 ? gpaNum.toFixed(2) : '—';
      const sharePct =
        totalStudents > 0 ? Math.round((list.length / totalStudents) * 100) : 0;

      return {
        dept,
        count: list.length,
        facCount,
        gpaNum,
        avgGpa,
        sharePct,
        color: DEPT_CINEMA_PALETTE[rawIdx % DEPT_CINEMA_PALETTE.length],
      };
    });

    return rows.sort((a, b) => {
      if (sortBy === 'faculty') return b.facCount - a.facCount || b.count - a.count;
      if (sortBy === 'gpa') return b.gpaNum - a.gpaNum || b.count - a.count;
      return b.count - a.count || b.facCount - a.facCount;
    });
  }, [departments, students, faculty, sortBy, totalStudents]);

  const maxVal = useMemo(() => {
    if (sortBy === 'faculty') return Math.max(1, ...deptStats.map((d) => d.facCount));
    if (sortBy === 'gpa') return 4.0;
    return Math.max(1, ...deptStats.map((d) => d.count));
  }, [deptStats, sortBy]);

  // Build synchronized radial ring segments
  const ringData = useMemo(() => {
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    const useFacultyShare = sortBy === 'faculty';
    const denominator = useFacultyShare
      ? Math.max(1, totalFaculty)
      : Math.max(1, totalStudents);

    let runningOffset = 0;
    const activeRows = deptStats.filter((r) => (useFacultyShare ? r.facCount : r.count) > 0);
    const gapPx = activeRows.length > 1 ? 3.5 : 0;

    return activeRows.map((row) => {
      const value = useFacultyShare ? row.facCount : row.count;
      const rawLen = (value / denominator) * circumference;
      const segLen = Math.max(2, rawLen - gapPx);
      const offset = runningOffset;
      runningOffset += rawLen;
      return {
        ...row,
        radius,
        circumference,
        segLen,
        offset,
        ringPct: Math.round((value / denominator) * 100),
      };
    });
  }, [deptStats, sortBy, totalFaculty, totalStudents]);

  const focusedRow =
    deptStats.find((d) => d.dept === hoveredDept) ?? deptStats[0] ?? null;

  const centerPrimary = hoveredDept && focusedRow
    ? sortBy === 'faculty'
      ? String(focusedRow.facCount)
      : sortBy === 'gpa'
      ? focusedRow.avgGpa
      : String(focusedRow.count)
    : sortBy === 'faculty'
    ? String(totalFaculty)
    : String(totalStudents);

  const centerLabel = hoveredDept && focusedRow
    ? sortBy === 'gpa'
      ? 'AVG GPA'
      : `${focusedRow.sharePct}% SHARE`
    : sortBy === 'faculty'
    ? 'FACULTY'
    : 'STUDENTS';

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col gap-3 text-white">
        {/* Radial Spotlight + Active Cohort Summary */}
        <div className="flex items-center gap-4 pb-3 border-b border-white/10">
          <div className="relative w-[104px] h-[104px] shrink-0">
            <svg viewBox="0 0 104 104" className="w-full h-full -rotate-90">
              <circle
                cx="52"
                cy="52"
                r="40"
                fill="none"
                stroke="rgba(255,255,255,0.07)"
                strokeWidth="10"
              />
              {ringData.map((seg) => {
                const isActive = hoveredDept === seg.dept;
                const isDimmed = hoveredDept !== null && !isActive;
                return (
                  <motion.circle
                    key={`${seg.dept}-${sortBy}`}
                    cx="52"
                    cy="52"
                    r={seg.radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={isActive ? 12.5 : 9.5}
                    strokeLinecap="round"
                    strokeDasharray={`${seg.segLen} ${seg.circumference - seg.segLen}`}
                    strokeDashoffset={-seg.offset}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: isDimmed ? 0.3 : 1 }}
                    transition={{ duration: 0.25 }}
                    className="cursor-pointer transition-[stroke-width] duration-200"
                    onMouseEnter={() => setHoveredDept(seg.dept)}
                    onMouseLeave={() => setHoveredDept(null)}
                  />
                );
              })}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xl font-bold leading-none font-mono tabular-nums text-white">
                {centerPrimary}
              </span>
              <span className="mt-1 text-[9px] tracking-[0.12em] uppercase font-mono text-amber-300/90">
                {centerLabel}
              </span>
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="text-[10.5px] font-mono uppercase tracking-[0.1em] text-amber-300/85">
              {hoveredDept ? 'Focused Department' : 'Leading Cohort'}
            </div>
            <div className="text-sm font-semibold text-white truncate">
              {focusedRow ? focusedRow.dept : 'All Departments'}
            </div>
            {focusedRow && (
              <div className="text-xs font-mono tabular-nums text-slate-300">
                {focusedRow.count} stu · {focusedRow.facCount} fac · {focusedRow.avgGpa} GPA
              </div>
            )}
            <div className="text-[11px] text-slate-400 font-mono tabular-nums pt-0.5">
              {departments.length} active depts · {totalFaculty} faculty total
            </div>
          </div>
        </div>

        {/* Metric Switcher */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-mono tabular-nums text-slate-400">
            Ranked by {sortBy === 'gpa' ? 'mean CGPA' : sortBy}
          </span>
          <div
            role="tablist"
            aria-label="Rank departments by metric"
            className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-white/[0.06] border border-white/10"
          >
            {[
              { id: 'students', label: 'Students' },
              { id: 'faculty', label: 'Faculty' },
              { id: 'gpa', label: 'CGPA' },
            ].map((tab) => {
              const selected = sortBy === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSortBy(tab.id as DeptSortMetric)}
                  className={`relative px-2 py-0.5 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap z-10 ${
                    selected
                      ? 'text-amber-200'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId={`dept-sort-${uid}`}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-md bg-amber-500/20 border border-amber-400/40 -z-10"
                    />
                  )}
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Ranked Department Bars */}
        <div className="flex flex-col divide-y divide-white/[0.07] max-h-[235px] overflow-y-auto pr-1">
          {deptStats.map((row, idx) => {
            const metricVal =
              sortBy === 'faculty'
                ? row.facCount
                : sortBy === 'gpa'
                ? row.gpaNum
                : row.count;
            const pct = metricVal === 0 ? 0 : Math.max(4, Math.round((metricVal / maxVal) * 100));
            const isHovered = hoveredDept === row.dept;
            const isDimmed = hoveredDept !== null && !isHovered;

            return (
              <div
                key={row.dept}
                onMouseEnter={() => setHoveredDept(row.dept)}
                onMouseLeave={() => setHoveredDept(null)}
                className={`py-2 first:pt-0.5 last:pb-0.5 rounded-md transition-opacity duration-200 cursor-default ${
                  isDimmed ? 'opacity-45' : 'opacity-100'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2 h-2 rounded-xs shrink-0"
                      style={{ backgroundColor: row.color }}
                    />
                    <span className="text-[10px] font-mono tabular-nums text-slate-500 w-4 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-medium text-slate-100 truncate">
                      {row.dept}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums whitespace-nowrap shrink-0 text-slate-400">
                    <span className={sortBy === 'students' ? 'font-semibold text-amber-300' : undefined}>
                      {row.count} stu
                    </span>
                    {' · '}
                    <span className={sortBy === 'faculty' ? 'font-semibold text-amber-300' : undefined}>
                      {row.facCount} fac
                    </span>
                    {' · '}
                    <span className={sortBy === 'gpa' ? 'font-semibold text-amber-300' : undefined}>
                      {row.avgGpa} GPA
                    </span>
                  </span>
                </div>

                <div className="flex items-center gap-2.5 pl-8">
                  <div className="h-1.5 flex-1 rounded-full bg-white/[0.08] overflow-hidden">
                    <motion.div
                      key={`${row.dept}-${sortBy}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: pct / 100 }}
                      transition={{
                        duration: 0.45,
                        delay: Math.min(idx * 0.035, 0.25),
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      style={{
                        transformOrigin: 'left',
                        background:
                          isHovered || idx === 0
                            ? 'linear-gradient(90deg, #F59E0B 0%, #FB7185 100%)'
                            : row.color,
                      }}
                      className="h-full w-full rounded-full"
                    />
                  </div>
                  <span className="text-[10px] font-mono tabular-nums text-slate-400 w-7 text-right shrink-0">
                    {row.sharePct}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </MotionConfig>
  );
}

export function ExamGradeDistributionChart({ results }: { results: ExamResult[] }) {
  const grades: Array<{ label: ExamResult['grade']; color: string }> = [
    { label: 'A+', color: 'bg-emerald-600 dark:bg-emerald-500' },
    { label: 'A', color: 'bg-blue-700 dark:bg-blue-500' },
    { label: 'B+', color: 'bg-blue-500 dark:bg-blue-400' },
    { label: 'B', color: 'bg-slate-500 dark:bg-slate-400' },
    { label: 'C', color: 'bg-amber-600 dark:bg-amber-500' },
    { label: 'F', color: 'bg-red-600 dark:bg-red-500' },
  ];

  const counts = grades.map((g) => ({
    ...g,
    count: results.filter((r) => r.grade === g.label).length,
  }));
  const max = Math.max(1, ...counts.map((c) => c.count));

  return (
    <div className="grid grid-cols-6 gap-3 items-end pt-3 h-[150px]">
      {counts.map((item) => {
        const hPct = Math.max(8, Math.round((item.count / max) * 100));
        return (
          <div key={item.label} className="flex flex-col items-center gap-1.5 h-full justify-end">
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {item.count}
            </span>
            <div className="w-full max-w-[34px] h-[90px] flex items-end bg-slate-100 dark:bg-slate-800/70 rounded-md overflow-hidden">
              <div
                style={{ height: `${item.count === 0 ? 0 : hPct}%` }}
                className={`w-full rounded-t-sm transition-all duration-300 ${item.color}`}
              />
            </div>
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
