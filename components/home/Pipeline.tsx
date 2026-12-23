'use client'

import type { ReactNode } from 'react'
import {
  ArrowDown,
  Bot,
  Braces,
  CheckCircle2,
  Cpu,
  Database,
  Layers,
  Lightbulb,
  PackageCheck,
} from 'lucide-react'
import { useLanguage } from '@/components/common/useLanguage'
import { useReveal } from '@/components/common/useReveal'
import GlareField from '@/components/common/GlareField'

const copy = {
  en: {
    inputKicker: 'Input · Signal',
    inputTitle: 'Business Pain Points',
    inputDetail: 'Real user friction, workflow bottlenecks, and product goals.',
    inputFoot: 'Problem & Constraints',
    systemTitle: 'Engineering System',
    systemSub: 'Data · Engineering · Architecture · AI',
    archTag: 'System Architecture · Boundaries & Rules',
    layerApp: '01 · Applications & AI',
    agentTitle: 'AI & Agent',
    agentDetail: 'Orchestration · RAG · Tools · Eval',
    engTitle: 'Product Engineering',
    engDetail: 'Web · Mini Programs · Backend',
    layerPlatform: '02 · Platform · AI Infra',
    infraTitle: 'AI Infrastructure',
    infraDetail: 'Skill · MCP · CLI · Guardrails',
    infraHint: 'Supports Apps ↑',
    layerData: '03 · Data Foundation',
    dataTitle: 'Data Engineering',
    dataDetail: 'Ingestion · Modeling · Metrics · Scheduling',
    dataHint: 'Feeds Full Chain ↑',
    outputKicker: 'Output · Delivery',
    outputTitle: 'Deliverable Solution',
    outputDetail: 'Architecture design, production build, and continuous iteration.',
    outputFoot: 'End-to-End Shipped',
  },
  zh: {
    inputKicker: '输入 · 业务信号',
    inputTitle: '业务痛点',
    inputDetail: '真实用户痛点、业务卡点与清晰的产品目标。',
    inputFoot: '需求拆解与约束',
    systemTitle: '工程能力体系',
    systemSub: '数据 · 工程 · 架构 · AI 四维闭环',
    archTag: '系统架构 · 定边界，立规则',
    layerApp: '01 · 应用与 AI 层',
    agentTitle: 'AI 与 Agent',
    agentDetail: '编排 · RAG · 工具接入 · 评测',
    engTitle: '全栈工程与多端',
    engDetail: 'Web · 小程序 · 后端服务',
    layerPlatform: '02 · 平台层 · AI Infra',
    infraTitle: 'AI 基建',
    infraDetail: 'Skill · MCP · CLI · 安全边界',
    infraHint: '支撑上层应用 ↑',
    layerData: '03 · 数据底座 · Data',
    dataTitle: '数据工程',
    dataDetail: '采集 · 建模 · 指标 · 调度',
    dataHint: '为全链路供数 ↑',
    outputKicker: '输出 · 完整交付',
    outputTitle: '可交付方案',
    outputDetail: '从方案架构、工程落地到线上持续演进。',
    outputFoot: '端到端闭环交付',
  },
}

export default function Pipeline() {
  const { language } = useLanguage()
  const t = copy[language]
  const reveal = useReveal<HTMLDivElement>()

  return (
    <section aria-label={t.systemTitle} className="mx-auto max-w-7xl px-4 pt-3 sm:px-6 lg:px-8">
      <GlareField />
      <div
        ref={reveal.ref}
        className={`${reveal.className} reveal-scale relative`}
        style={reveal.style}
      >
        {/* Outer Architectural Stage: crisp hairline frame + whisper-soft dot matrix */}
        <div className="relative overflow-hidden rounded-2xl border border-gray-200/90 bg-gray-50/75 bg-[radial-gradient(rgba(15,23,42,0.09)_1px,transparent_1px)] [background-size:20px_20px] p-4 sm:p-6 lg:p-7 dark:border-white/[0.08] dark:bg-[#0b0e15] dark:bg-[radial-gradient(rgba(255,255,255,0.065)_1px,transparent_1px)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
          {/*
            Dedicated 5-column desktop layout:
            [Input Card] [SVG Lane] [Engineering System Core] [SVG Lane] [Output Card]
            Guarantees mathematically zero overlap between Bezier connectors and text at any viewport width.
          */}
          <div className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-[204px_48px_minmax(0,1fr)_48px_216px] lg:gap-0">
            {/* Left Endpoint: Input */}
            <EndpointCard
              variant="input"
              icon={<Lightbulb className="h-[18px] w-[18px]" />}
              kicker={t.inputKicker}
              title={t.inputTitle}
              detail={t.inputDetail}
              foot={t.inputFoot}
            />

            {/* Input -> Core Connector */}
            <InputConnector />
            <MobileArrow />

            {/* Center Core: Engineering System */}
            <div className="relative z-10 flex flex-col justify-between rounded-xl border border-gray-200/90 bg-white/95 p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-5 dark:border-white/[0.09] dark:bg-[#10141f]/95 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
              {/* Architecture Header Bar */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 border-b border-gray-100 pb-3.5 dark:border-white/[0.07]">
                <div>
                  <h3 className="text-[0.95rem] font-semibold tracking-tight text-gray-950 dark:text-white">
                    {t.systemTitle}
                  </h3>
                  <p className="mt-0.5 font-mono text-[11px] text-gray-400 dark:text-gray-500">
                    {t.systemSub}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200/90 bg-gray-50/90 px-2.5 py-1.5 font-mono text-[11px] font-medium text-gray-600 dark:border-white/[0.09] dark:bg-white/[0.03] dark:text-gray-300">
                  <Braces className="h-3.5 w-3.5 shrink-0 text-violet-600 dark:text-indigo-400" />
                  {t.archTag}
                </span>
              </div>

              {/* Clean 3-Tier Technical Stack (No dashed box clutter, no foggy scanlight) */}
              <div className="flex flex-col gap-3">
                {/* Tier 1: AI & Engineering Applications */}
                <Layer label={t.layerApp}>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <StackNode
                      accent="violet"
                      icon={<Bot className="h-[15px] w-[15px]" />}
                      title={t.agentTitle}
                      detail={t.agentDetail}
                    />
                    <StackNode
                      accent="cyan"
                      icon={<Layers className="h-[15px] w-[15px]" />}
                      title={t.engTitle}
                      detail={t.engDetail}
                    />
                  </div>
                </Layer>

                {/* Tier 2: Platform / AI Infra */}
                <Layer label={t.layerPlatform}>
                  <StackBar
                    accent="violet"
                    icon={<Cpu className="h-[15px] w-[15px]" />}
                    title={t.infraTitle}
                    detail={t.infraDetail}
                    hint={t.infraHint}
                  />
                </Layer>

                {/* Tier 3: Data Engineering Foundation */}
                <Layer label={t.layerData}>
                  <StackBar
                    accent="emerald"
                    icon={<Database className="h-[15px] w-[15px]" />}
                    title={t.dataTitle}
                    detail={t.dataDetail}
                    hint={t.dataHint}
                  />
                </Layer>
              </div>
            </div>

            {/* Core -> Output Connector */}
            <OutputConnector />
            <MobileArrow />

            {/* Right Endpoint: Deliverable Solution (Visual Payoff) */}
            <EndpointCard
              variant="output"
              icon={<PackageCheck className="h-[18px] w-[18px]" />}
              kicker={t.outputKicker}
              title={t.outputTitle}
              detail={t.outputDetail}
              foot={t.outputFoot}
            />
          </div>
        </div>
      </div>
    </section>
  )
}

function EndpointCard({
  variant,
  icon,
  kicker,
  title,
  detail,
  foot,
}: {
  variant: 'input' | 'output'
  icon: ReactNode
  kicker: string
  title: string
  detail: string
  foot: string
}) {
  const isOutput = variant === 'output'

  return (
    <article
      className={`glare relative z-10 flex flex-col justify-between rounded-xl border p-5 transition-colors duration-300 ${
        isOutput
          ? 'border-violet-300/80 bg-white shadow-[0_8px_28px_-16px_rgba(124,58,237,0.22)] hover:border-violet-400 dark:border-indigo-400/25 dark:bg-[#121625] dark:shadow-[inset_0_1px_0_rgba(129,140,248,0.16)] dark:hover:border-indigo-400/45'
          : 'border-gray-200/90 bg-white/95 hover:border-gray-300 dark:border-white/[0.09] dark:bg-[#10141f]/95 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:hover:border-white/20'
      }`}
    >
      {/* Top crisp accent bar */}
      <span
        aria-hidden="true"
        className={`absolute top-0 left-5 h-[2px] rounded-full ${
          isOutput
            ? 'w-12 bg-gradient-to-r from-violet-600 to-cyan-500 dark:from-indigo-400 dark:to-cyan-400'
            : 'w-8 bg-gray-300 dark:bg-white/20'
        }`}
      />

      <div className="space-y-3">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
            isOutput
              ? 'border-violet-200 bg-violet-50 text-violet-600 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-300'
              : 'border-gray-200/90 bg-gray-50 text-gray-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-gray-300'
          }`}
        >
          {icon}
        </div>

        <div className="space-y-1.5">
          <span className="block font-mono text-[10.5px] font-medium tracking-[0.16em] text-gray-400 uppercase dark:text-gray-500">
            {kicker}
          </span>
          <h3 className="text-[1.02rem] leading-snug font-semibold tracking-tight text-gray-950 dark:text-white">
            {title}
          </h3>
          <p className="text-xs leading-[1.7] text-gray-600 dark:text-gray-400">{detail}</p>
        </div>
      </div>

      {/* Subtle footer badge anchoring the card height cleanly */}
      <div
        className={`mt-5 flex items-center gap-1.5 border-t pt-3 font-mono text-[11px] ${
          isOutput
            ? 'border-violet-100 text-violet-700 dark:border-indigo-400/15 dark:text-indigo-300'
            : 'border-gray-100 text-gray-400 dark:border-white/[0.06] dark:text-gray-500'
        }`}
      >
        {isOutput && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
        <span>{foot}</span>
      </div>
    </article>
  )
}

function Layer({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 flex items-center gap-2 font-mono text-[10.5px] font-medium tracking-[0.16em] text-gray-400 uppercase dark:text-gray-500">
        <span>{label}</span>
        <span className="h-px flex-1 bg-gray-100 dark:bg-white/[0.06]" />
      </p>
      {children}
    </div>
  )
}

function StackNode({
  accent,
  icon,
  title,
  detail,
}: {
  accent: 'violet' | 'cyan'
  icon: ReactNode
  title: string
  detail: string
}) {
  const iconStyle =
    accent === 'violet'
      ? 'border-violet-200/80 bg-violet-50/70 text-violet-600 dark:border-indigo-400/25 dark:bg-indigo-500/10 dark:text-indigo-300'
      : 'border-cyan-200/80 bg-cyan-50/70 text-cyan-700 dark:border-cyan-400/25 dark:bg-cyan-500/10 dark:text-cyan-300'

  return (
    <div className="glare flex items-center gap-3 rounded-lg border border-gray-200/85 bg-gray-50/55 p-3 transition-colors duration-200 hover:border-gray-300 hover:bg-white dark:border-white/[0.07] dark:bg-white/[0.025] dark:hover:border-white/[0.16] dark:hover:bg-white/[0.04]">
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${iconStyle}`}
      >
        {icon}
      </span>
      <div className="min-w-0">
        <h4 className="text-sm font-semibold text-gray-950 dark:text-gray-100">{title}</h4>
        <p className="mt-0.5 truncate font-mono text-[11.5px] text-gray-500 dark:text-gray-400">
          {detail}
        </p>
      </div>
    </div>
  )
}

function StackBar({
  accent,
  icon,
  title,
  detail,
  hint,
}: {
  accent: 'violet' | 'emerald'
  icon: ReactNode
  title: string
  detail: string
  hint: string
}) {
  const styles =
    accent === 'violet'
      ? 'border-violet-200/75 bg-violet-50/45 hover:border-violet-300 dark:border-indigo-400/20 dark:bg-indigo-500/[0.055] dark:hover:border-indigo-400/35'
      : 'border-emerald-200/75 bg-emerald-50/45 hover:border-emerald-300 dark:border-emerald-400/20 dark:bg-emerald-500/[0.055] dark:hover:border-emerald-400/35'

  const iconStyle =
    accent === 'violet'
      ? 'border-violet-200/80 bg-white text-violet-600 dark:border-indigo-400/25 dark:bg-[#0d111d] dark:text-indigo-300'
      : 'border-emerald-200/80 bg-white text-emerald-600 dark:border-emerald-400/25 dark:bg-[#0b1615] dark:text-emerald-300'

  const hintStyle =
    accent === 'violet'
      ? 'text-violet-600/85 dark:text-indigo-300/85'
      : 'text-emerald-700/85 dark:text-emerald-300/85'

  return (
    <div
      className={`glare flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg border px-3 py-2.5 transition-colors duration-200 ${styles}`}
    >
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${iconStyle}`}
      >
        {icon}
      </span>
      <h4 className="text-sm font-semibold text-gray-950 dark:text-gray-100">{title}</h4>
      <p className="min-w-36 flex-1 font-mono text-[11.5px] text-gray-500 dark:text-gray-400">
        {detail}
      </p>
      <span className={`font-mono text-[11px] font-medium whitespace-nowrap ${hintStyle}`}>
        {hint}
      </span>
    </div>
  )
}

function MobileArrow() {
  return (
    <div className="flex justify-center py-0.5 text-gray-300 lg:hidden dark:text-gray-700">
      <ArrowDown className="h-4 w-4" />
    </div>
  )
}

/* Dedicated 48px-wide SVG connector lane: Input Card -> 3 Center Tiers (zero text overlap, zero aspect distortion) */
function InputConnector() {
  const paths = [
    'M 0 160 C 24 160, 24 98, 48 98',
    'M 0 160 C 24 160, 24 176, 48 176',
    'M 0 160 C 24 160, 24 252, 48 252',
  ]

  return (
    <div className="relative hidden items-center lg:flex" aria-hidden="true">
      <svg
        className="h-full w-full overflow-visible [--flow-end:#06b6d4] [--flow-mid:#7c3aed] [--flow-start:#6366f1] dark:[--flow-end:#22d3ee] dark:[--flow-mid:#818cf8] dark:[--flow-start:#6366f1]"
        viewBox="0 0 48 320"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="inFlowGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--flow-start)" stopOpacity="0.25" />
            <stop offset="55%" stopColor="var(--flow-mid)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="var(--flow-end)" stopOpacity="0.55" />
          </linearGradient>
        </defs>

        {/* Quiet base rails */}
        <g
          className="text-gray-300 dark:text-white/[0.14]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
        >
          {paths.map((d) => (
            <path key={`in-rail-${d}`} d={d} vectorEffect="non-scaling-stroke" />
          ))}
        </g>

        {/* Smooth equal-velocity pulses */}
        <g fill="none" stroke="url(#inFlowGrad)" strokeWidth="1.75" strokeLinecap="round">
          {paths.map((d, i) => (
            <path
              key={`in-pulse-${d}`}
              className="pipeline-flowline"
              d={d}
              pathLength={100}
              vectorEffect="non-scaling-stroke"
              style={{ animationDelay: `${i * 0.65}s` }}
            />
          ))}
        </g>
      </svg>

      {/* Crisp distortion-free port anchor dots */}
      <span className="absolute top-[50%] left-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-500/70 bg-white dark:border-indigo-400/80 dark:bg-[#10141f]" />
      <span className="absolute top-[30.6%] right-0 h-1.5 w-1.5 translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/80 dark:bg-indigo-400/80" />
      <span className="absolute top-[55%] right-0 h-1.5 w-1.5 translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/80 dark:bg-indigo-400/80" />
      <span className="absolute top-[78.75%] right-0 h-1.5 w-1.5 translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/80 dark:bg-emerald-400/80" />
    </div>
  )
}

/* Dedicated 48px-wide SVG connector lane: 3 Center Tiers -> Output Card (zero text overlap, zero aspect distortion) */
function OutputConnector() {
  const paths = [
    'M 0 98 C 24 98, 24 160, 44 160',
    'M 0 176 C 24 176, 24 160, 44 160',
    'M 0 252 C 24 252, 24 160, 44 160',
  ]

  return (
    <div className="relative hidden items-center lg:flex" aria-hidden="true">
      <svg
        className="h-full w-full overflow-visible [--flow-end:#06b6d4] [--flow-mid:#7c3aed] [--flow-start:#6366f1] dark:[--flow-end:#22d3ee] dark:[--flow-mid:#818cf8] dark:[--flow-start:#6366f1]"
        viewBox="0 0 48 320"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="outFlowGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--flow-start)" stopOpacity="0.3" />
            <stop offset="55%" stopColor="var(--flow-mid)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="var(--flow-end)" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        {/* Quiet base rails */}
        <g
          className="text-gray-300 dark:text-white/[0.14]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
        >
          {paths.map((d) => (
            <path key={`out-rail-${d}`} d={d} vectorEffect="non-scaling-stroke" />
          ))}
        </g>

        {/* Smooth equal-velocity pulses */}
        <g fill="none" stroke="url(#outFlowGrad)" strokeWidth="1.75" strokeLinecap="round">
          {paths.map((d, i) => (
            <path
              key={`out-pulse-${d}`}
              className="pipeline-flowline"
              d={d}
              pathLength={100}
              vectorEffect="non-scaling-stroke"
              style={{ animationDelay: `${0.9 + i * 0.65}s` }}
            />
          ))}
        </g>
      </svg>

      {/* Crisp source dots on core tiers */}
      <span className="absolute top-[30.6%] left-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/80 dark:bg-indigo-400/80" />
      <span className="absolute top-[55%] left-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/80 dark:bg-indigo-400/80" />
      <span className="absolute top-[78.75%] left-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/80 dark:bg-emerald-400/80" />

      {/* Razor-sharp distortion-free arrowhead arriving right at Output Card edge */}
      <svg
        width="10"
        height="10"
        viewBox="0 0 10 10"
        className="absolute top-[50%] right-0 translate-x-[1px] -translate-y-1/2 text-violet-600 dark:text-indigo-400"
      >
        <path
          d="M 2 1.5 L 7.5 5 L 2 8.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}
