// 20 bespoke Hairline SVG animations (viewBox 0 0 132 132) for the 4 delivery phases
// across all 5 Decbricks service categories. Uses shared .svc-illus-svg stroke classes
// (.hl-p, .hl-s, .hl-g, .hl-a, .hl-dot, .hl-dot-a) and pathLength="1" draw-on.

export const PHASE_ILLUSTRATIONS: Record<string, string> = {
  /* =========================================================================
     01 — WEB AND SOFTWARE ENGINEERING
     ========================================================================= */
  "web-and-software-engineering:01": `<svg class="svc-illus-svg ev-hl-svg" viewBox="0 0 132 132" role="img">
    <title>Scoped discovery</title>
    <desc>Drafting calipers lock onto a clean architectural bounding box.</desc>
    <style>
      .ph-w1-box { stroke-dasharray: 1; animation: ph-w1-b 7s cubic-bezier(.22,1,.36,1) infinite; }
      .ph-w1-cal { animation: ph-w1-c 7s cubic-bezier(.22,1,.36,1) infinite; }
      @keyframes ph-w1-b { 0%,12% { stroke-dashoffset: 1; } 48%,84% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: 1; } }
      @keyframes ph-w1-c { 0%,14% { transform: translate(-8px,-8px); opacity: .45; } 46%,84% { transform: translate(0,0); opacity: 1; } 100% { transform: translate(-8px,-8px); opacity: .45; } }
    </style>
    <g aria-hidden="true">
      <line class="hl-g hl-dash" x1="16" y1="66" x2="116" y2="66" />
      <line class="hl-g hl-dash" x1="66" y1="16" x2="66" y2="116" />
      <rect class="hl-p ph-w1-box" pathLength="1" x="30" y="34" width="72" height="64" rx="10" />
      <g class="ph-w1-cal">
        <path class="hl-a" d="M24 44 V28 H40" />
        <path class="hl-a" d="M108 88 V104 H92" />
        <circle class="hl-dot-a" cx="66" cy="66" r="3" />
      </g>
    </g>
  </svg>`,

  "web-and-software-engineering:02": `<svg class="svc-illus-svg ev-hl-svg" viewBox="0 0 132 132" role="img">
    <title>Foundation and QA setup</title>
    <desc>Two repository branches merge cleanly into a verified CI gate ring.</desc>
    <style>
      .ph-w2-br { stroke-dasharray: 1; animation: ph-w2-b 7s cubic-bezier(.22,1,.36,1) infinite; }
      .ph-w2-ok { stroke-dasharray: 1; animation: ph-w2-k 7s cubic-bezier(.22,1,.36,1) infinite; }
      @keyframes ph-w2-b { 0%,10% { stroke-dashoffset: 1; } 44%,86% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: 1; } }
      @keyframes ph-w2-k { 0%,38% { stroke-dashoffset: 1; opacity: 0; } 58%,86% { stroke-dashoffset: 0; opacity: 1; } 100% { stroke-dashoffset: 1; opacity: 0; } }
    </style>
    <g aria-hidden="true">
      <line class="hl-g" x1="34" y1="22" x2="34" y2="110" />
      <path class="hl-s ph-w2-br" pathLength="1" d="M34 34 C34 52 72 44 72 64 C72 82 34 80 34 96" />
      <circle class="hl-p" cx="34" cy="32" r="5" />
      <circle class="hl-p" cx="34" cy="98" r="5" />
      <circle class="hl-a" cx="88" cy="66" r="18" />
      <path class="hl-a ph-w2-ok" pathLength="1" d="M80 66 L86 72 L97 60" />
      <circle class="hl-dot-a" cx="34" cy="66" r="2.5" />
    </g>
  </svg>`,

  "web-and-software-engineering:03": `<svg class="svc-illus-svg ev-hl-svg" viewBox="0 0 132 132" role="img">
    <title>Weekly working builds</title>
    <desc>Three sprint release frames stack forward along a weekly cadence axis.</desc>
    <style>
      .ph-w3-a { animation: ph-w3-1 7.5s cubic-bezier(.22,1,.36,1) infinite; }
      .ph-w3-b { animation: ph-w3-2 7.5s cubic-bezier(.22,1,.36,1) infinite; }
      .ph-w3-c { animation: ph-w3-3 7.5s cubic-bezier(.22,1,.36,1) infinite; }
      @keyframes ph-w3-1 { 0%,10% { transform: translateY(10px); opacity: .35; } 30%,84% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(10px); opacity: .35; } }
      @keyframes ph-w3-2 { 0%,20% { transform: translateY(10px); opacity: .35; } 44%,84% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(10px); opacity: .35; } }
      @keyframes ph-w3-3 { 0%,32% { transform: translateY(10px); opacity: .35; } 56%,84% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(10px); opacity: .35; } }
    </style>
    <g aria-hidden="true">
      <line class="hl-g hl-dash" x1="20" y1="108" x2="112" y2="108" />
      <g class="ph-w3-a"><rect class="hl-g" x="24" y="24" width="60" height="38" rx="8" /></g>
      <g class="ph-w3-b"><rect class="hl-s" x="36" y="42" width="60" height="38" rx="8" /></g>
      <g class="ph-w3-c">
        <rect class="hl-p" x="48" y="60" width="60" height="38" rx="8" />
        <line class="hl-a" x1="58" y1="74" x2="86" y2="74" />
        <line class="hl-s" x1="58" y1="84" x2="96" y2="84" />
        <circle class="hl-dot-a" cx="98" cy="74" r="2.5" />
      </g>
    </g>
  </svg>`,

  "web-and-software-engineering:04": `<svg class="svc-illus-svg ev-hl-svg" viewBox="0 0 132 132" role="img">
    <title>Clean handover</title>
    <desc>Ownership key slides across a transfer boundary into a client vault frame.</desc>
    <style>
      .ph-w4-key { animation: ph-w4-k 7.5s cubic-bezier(.22,1,.36,1) infinite; }
      .ph-w4-arc { stroke-dasharray: 1; animation: ph-w4-a 7.5s cubic-bezier(.22,1,.36,1) infinite; }
      @keyframes ph-w4-k { 0%,14% { transform: translateX(-14px); opacity: .45; } 46%,84% { transform: translateX(0); opacity: 1; } 100% { transform: translateX(-14px); opacity: .45; } }
      @keyframes ph-w4-a { 0%,24% { stroke-dashoffset: 1; } 56%,84% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: 1; } }
    </style>
    <g aria-hidden="true">
      <line class="hl-g hl-dash" x1="66" y1="20" x2="66" y2="112" />
      <rect class="hl-p ph-w4-arc" pathLength="1" x="76" y="36" width="38" height="60" rx="10" />
      <g class="ph-w4-key">
        <circle class="hl-a" cx="38" cy="66" r="11" />
        <path class="hl-a" d="M49 66 H94 M84 66 V74 M92 66 V72" />
        <circle class="hl-dot-a" cx="38" cy="66" r="2.5" />
      </g>
    </g>
  </svg>`,

  /* =========================================================================
     02 — MOBILE APP DEVELOPMENT
     ========================================================================= */
  "mobile-app-development:01": `<svg class="svc-illus-svg ev-hl-svg" viewBox="0 0 132 132" role="img">
    <title>Platform and flow spec</title>
    <desc>Two mobile screen wireframes linked by a sweeping navigation gesture arc.</desc>
    <style>
      .ph-m1-arc { stroke-dasharray: 1; animation: ph-m1-a 7s cubic-bezier(.22,1,.36,1) infinite; }
      @keyframes ph-m1-a { 0%,12% { stroke-dashoffset: 1; } 48%,84% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: 1; } }
    </style>
    <g aria-hidden="true">
      <rect class="hl-s" x="20" y="30" width="38" height="72" rx="9" />
      <line class="hl-g" x1="30" y1="42" x2="48" y2="42" />
      <rect class="hl-p" x="74" y="30" width="38" height="72" rx="9" />
      <line class="hl-g" x1="84" y1="42" x2="102" y2="42" />
      <path class="hl-a ph-m1-arc" pathLength="1" d="M44 68 C56 50 76 50 88 68" />
      <circle class="hl-dot-a" cx="44" cy="68" r="2.5" />
      <circle class="hl-dot-a" cx="88" cy="68" r="2.5" />
    </g>
  </svg>`,

  "mobile-app-development:02": `<svg class="svc-illus-svg ev-hl-svg" viewBox="0 0 132 132" role="img">
    <title>Interactive UI and core build</title>
    <desc>Device frame with rising UI sheet cards settling above a bottom tab bar.</desc>
    <style>
      .ph-m2-c1 { animation: ph-m2-1 7s cubic-bezier(.22,1,.36,1) infinite; }
      .ph-m2-c2 { animation: ph-m2-2 7s cubic-bezier(.22,1,.36,1) infinite; }
      @keyframes ph-m2-1 { 0%,14% { transform: translateY(10px); opacity: .35; } 44%,84% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(10px); opacity: .35; } }
      @keyframes ph-m2-2 { 0%,24% { transform: translateY(12px); opacity: .3; } 54%,84% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(12px); opacity: .3; } }
    </style>
    <g aria-hidden="true">
      <rect class="hl-p" x="38" y="18" width="56" height="96" rx="12" />
      <line class="hl-g" x1="58" y1="26" x2="74" y2="26" />
      <g class="ph-m2-c1"><rect class="hl-a" x="46" y="38" width="40" height="22" rx="6" /></g>
      <g class="ph-m2-c2"><rect class="hl-s" x="46" y="66" width="40" height="20" rx="6" /></g>
      <line class="hl-g" x1="48" y1="98" x2="84" y2="98" />
      <circle class="hl-dot-a" cx="66" cy="98" r="2.5" />
    </g>
  </svg>`,

  "mobile-app-development:03": `<svg class="svc-illus-svg ev-hl-svg" viewBox="0 0 132 132" role="img">
    <title>Device QA and store readiness</title>
    <desc>Concentric device viewport outlines calibrate against corner alignment ticks.</desc>
    <style>
      .ph-m3-in { animation: ph-m3-s 7.5s cubic-bezier(.22,1,.36,1) infinite; transform-origin: 66px 66px; }
      @keyframes ph-m3-s { 0%,12% { transform: scale(.84); opacity: .4; } 46%,84% { transform: scale(1); opacity: 1; } 100% { transform: scale(.84); opacity: .4; } }
    </style>
    <g aria-hidden="true">
      <rect class="hl-g hl-dash" x="26" y="20" width="80" height="92" rx="14" />
      <g class="ph-m3-in">
        <rect class="hl-p" x="40" y="30" width="52" height="72" rx="10" />
        <path class="hl-a" d="M56 66 L63 73 L77 58" />
      </g>
      <path class="hl-s" d="M22 30 V20 H32 M110 30 V20 H100 M22 102 V112 H32 M110 102 V112 H100" />
    </g>
  </svg>`,

  "mobile-app-development:04": `<svg class="svc-illus-svg ev-hl-svg" viewBox="0 0 132 132" role="img">
    <title>Store submission and handover</title>
    <desc>App squircle rises along a release guide through an approval ring.</desc>
    <style>
      .ph-m4-up { animation: ph-m4-u 7.5s cubic-bezier(.22,1,.36,1) infinite; }
      .ph-m4-tr { stroke-dasharray: 1; animation: ph-m4-t 7.5s cubic-bezier(.22,1,.36,1) infinite; }
      @keyframes ph-m4-u { 0%,14% { transform: translateY(16px); opacity: .45; } 48%,84% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(16px); opacity: .45; } }
      @keyframes ph-m4-t { 0%,12% { stroke-dashoffset: 1; } 48%,84% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: 1; } }
    </style>
    <g aria-hidden="true">
      <line class="hl-g hl-dash" x1="22" y1="98" x2="110" y2="98" />
      <line class="hl-a ph-m4-tr" pathLength="1" x1="66" y1="98" x2="66" y2="30" />
      <g class="ph-m4-up">
        <rect class="hl-p" x="48" y="34" width="36" height="36" rx="10" />
        <path class="hl-a" d="M58 54 L66 46 L74 54" />
        <circle class="hl-dot-a" cx="66" cy="24" r="2.5" />
      </g>
    </g>
  </svg>`,

  /* =========================================================================
     03 — AI AND WORKFLOW AUTOMATION
     ========================================================================= */
  "ai-and-workflow-automation:01": `<svg class="svc-illus-svg ev-hl-svg" viewBox="0 0 132 132" role="img">
    <title>Workflow and data audit</title>
    <desc>Three source nodes converge through orthogonal rails into one structured schema.</desc>
    <style>
      .ph-a1-bus { stroke-dasharray: 1; animation: ph-a1-b 7s cubic-bezier(.22,1,.36,1) infinite; }
      @keyframes ph-a1-b { 0%,12% { stroke-dashoffset: 1; } 50%,86% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: 1; } }
    </style>
    <g aria-hidden="true">
      <circle class="hl-s" cx="28" cy="34" r="6" />
      <circle class="hl-s" cx="28" cy="66" r="6" />
      <circle class="hl-s" cx="28" cy="98" r="6" />
      <path class="hl-a ph-a1-bus" pathLength="1" d="M34 34 H56 V66 H78 M34 66 H78 M34 98 H56 V66" />
      <rect class="hl-p" x="78" y="46" width="34" height="40" rx="8" />
      <line class="hl-g" x1="86" y1="60" x2="104" y2="60" />
      <line class="hl-g" x1="86" y1="72" x2="100" y2="72" />
      <circle class="hl-dot-a" cx="78" cy="66" r="2.5" />
    </g>
  </svg>`,

  "ai-and-workflow-automation:02": `<svg class="svc-illus-svg ev-hl-svg" viewBox="0 0 132 132" role="img">
    <title>Evaluation and guardrails</title>
    <desc>Model output wave settles cleanly within upper and lower guardrail limits.</desc>
    <style>
      .ph-a2-wv { stroke-dasharray: 1; animation: ph-a2-w 7s cubic-bezier(.22,1,.36,1) infinite; }
      @keyframes ph-a2-w { 0%,12% { stroke-dashoffset: 1; } 52%,86% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: 1; } }
    </style>
    <g aria-hidden="true">
      <line class="hl-a hl-dash" x1="18" y1="42" x2="114" y2="42" />
      <line class="hl-a hl-dash" x1="18" y1="90" x2="114" y2="90" />
      <line class="hl-g" x1="18" y1="66" x2="114" y2="66" />
      <path class="hl-p ph-a2-wv" pathLength="1" d="M20 66 Q32 46 44 66 T68 66 T92 66 T112 66" />
      <circle class="hl-dot-a" cx="112" cy="66" r="3" />
    </g>
  </svg>`,

  "ai-and-workflow-automation:03": `<svg class="svc-illus-svg ev-hl-svg" viewBox="0 0 132 132" role="img">
    <title>Production integration</title>
    <desc>Central orchestrator diamond routes live signals to three production endpoints.</desc>
    <style>
      .ph-a3-ln { stroke-dasharray: 1; animation: ph-a3-l 7.5s cubic-bezier(.22,1,.36,1) infinite; }
      .ph-a3-core { animation: ph-a3-c 7.5s cubic-bezier(.22,1,.36,1) infinite; transform-origin: 66px 66px; }
      @keyframes ph-a3-l { 0%,14% { stroke-dashoffset: 1; } 48%,86% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: 1; } }
      @keyframes ph-a3-c { 0%,14% { transform: scale(.86); } 48%,86% { transform: scale(1); } 100% { transform: scale(.86); } }
    </style>
    <g aria-hidden="true">
      <path class="hl-s ph-a3-ln" pathLength="1" d="M66 50 V26 M82 66 H106 M50 66 H26 M66 82 V106" />
      <circle class="hl-p" cx="66" cy="22" r="5" />
      <circle class="hl-p" cx="110" cy="66" r="5" />
      <circle class="hl-p" cx="22" cy="66" r="5" />
      <circle class="hl-p" cx="66" cy="110" r="5" />
      <g class="ph-a3-core">
        <rect class="hl-a" x="52" y="52" width="28" height="28" rx="6" transform="rotate(45 66 66)" />
        <circle class="hl-dot-a" cx="66" cy="66" r="2.5" />
      </g>
    </g>
  </svg>`,

  "ai-and-workflow-automation:04": `<svg class="svc-illus-svg ev-hl-svg" viewBox="0 0 132 132" role="img">
    <title>Runbooks and handover</title>
    <desc>Telemetry arc sweeps to nominal range above a documented runbook ledger.</desc>
    <style>
      .ph-a4-arc { stroke-dasharray: 1; animation: ph-a4-a 7.5s cubic-bezier(.22,1,.36,1) infinite; }
      @keyframes ph-a4-a { 0%,12% { stroke-dashoffset: 1; } 50%,86% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: 1; } }
    </style>
    <g aria-hidden="true">
      <path class="hl-g" d="M30 74 A36 36 0 0 1 102 74" />
      <path class="hl-a ph-a4-arc" pathLength="1" d="M30 74 A36 36 0 0 1 92 48" />
      <circle class="hl-dot-a" cx="66" cy="74" r="3" />
      <line class="hl-p" x1="66" y1="74" x2="88" y2="52" />
      <rect class="hl-s" x="30" y="88" width="72" height="22" rx="6" />
      <line class="hl-g" x1="40" y1="99" x2="92" y2="99" />
    </g>
  </svg>`,

  /* =========================================================================
     04 — BRAND AND PRODUCT DESIGN
     ========================================================================= */
  "brand-and-product-design:01": `<svg class="svc-illus-svg ev-hl-svg" viewBox="0 0 132 132" role="img">
    <title>Audit and direction</title>
    <desc>Intersecting geometric construction circles resolve into a crisp brand mark.</desc>
    <style>
      .ph-d1-c { stroke-dasharray: 1; animation: ph-d1-a 7.5s cubic-bezier(.22,1,.36,1) infinite; }
      @keyframes ph-d1-a { 0%,12% { stroke-dashoffset: 1; } 50%,86% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: 1; } }
    </style>
    <g aria-hidden="true">
      <line class="hl-g hl-dash" x1="20" y1="112" x2="112" y2="20" />
      <circle class="hl-s" cx="54" cy="66" r="26" />
      <circle class="hl-s" cx="78" cy="66" r="26" />
      <path class="hl-a ph-d1-c" pathLength="1" d="M66 43 A26 26 0 0 1 66 89 A26 26 0 0 1 66 43" />
      <circle class="hl-dot-a" cx="66" cy="66" r="3" />
    </g>
  </svg>`,

  "brand-and-product-design:02": `<svg class="svc-illus-svg ev-hl-svg" viewBox="0 0 132 132" role="img">
    <title>Structure and flows</title>
    <desc>Root screen node branches into three structured user-flow lanes.</desc>
    <style>
      .ph-d2-p { stroke-dasharray: 1; animation: ph-d2-a 7s cubic-bezier(.22,1,.36,1) infinite; }
      @keyframes ph-d2-a { 0%,12% { stroke-dashoffset: 1; } 48%,86% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: 1; } }
    </style>
    <g aria-hidden="true">
      <rect class="hl-a" x="48" y="20" width="36" height="22" rx="6" />
      <path class="hl-s ph-d2-p" pathLength="1" d="M66 42 V64 M66 64 H30 V82 M66 64 V82 M66 64 H102 V82" />
      <rect class="hl-p" x="18" y="82" width="24" height="24" rx="6" />
      <rect class="hl-p" x="54" y="82" width="24" height="24" rx="6" />
      <rect class="hl-p" x="90" y="82" width="24" height="24" rx="6" />
      <circle class="hl-dot-a" cx="66" cy="64" r="2.5" />
    </g>
  </svg>`,

  "brand-and-product-design:03": `<svg class="svc-illus-svg ev-hl-svg" viewBox="0 0 132 132" role="img">
    <title>High-fidelity system</title>
    <desc>Modular component tokens snap into alignment on a shared design grid.</desc>
    <style>
      .ph-d3-m { animation: ph-d3-a 7.5s cubic-bezier(.22,1,.36,1) infinite; }
      @keyframes ph-d3-a { 0%,14% { transform: translate(6px,-6px); opacity: .45; } 48%,84% { transform: translate(0,0); opacity: 1; } 100% { transform: translate(6px,-6px); opacity: .45; } }
    </style>
    <g aria-hidden="true">
      <rect class="hl-s" x="22" y="22" width="38" height="38" rx="8" />
      <rect class="hl-g" x="72" y="22" width="38" height="38" rx="8" />
      <rect class="hl-g" x="22" y="72" width="38" height="38" rx="8" />
      <g class="ph-d3-m">
        <rect class="hl-a" x="72" y="72" width="38" height="38" rx="8" />
        <circle class="hl-dot-a" cx="91" cy="91" r="3" />
      </g>
      <circle class="hl-dot" cx="41" cy="41" r="2.5" />
    </g>
  </svg>`,

  "brand-and-product-design:04": `<svg class="svc-illus-svg ev-hl-svg" viewBox="0 0 132 132" role="img">
    <title>Developer-ready handover</title>
    <desc>Redline dimension ticks frame a component ready for code implementation.</desc>
    <style>
      .ph-d4-ch { stroke-dasharray: 1; animation: ph-d4-a 7.5s cubic-bezier(.22,1,.36,1) infinite; }
      @keyframes ph-d4-a { 0%,14% { stroke-dashoffset: 1; } 50%,86% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: 1; } }
    </style>
    <g aria-hidden="true">
      <rect class="hl-p" x="30" y="34" width="72" height="64" rx="10" />
      <line class="hl-g hl-dash" x1="30" y1="22" x2="102" y2="22" />
      <line class="hl-g" x1="30" y1="18" x2="30" y2="26" />
      <line class="hl-g" x1="102" y1="18" x2="102" y2="26" />
      <path class="hl-a ph-d4-ch" pathLength="1" d="M56 56 L46 66 L56 76 M76 56 L86 66 L76 76 M69 52 L63 80" />
    </g>
  </svg>`,

  /* =========================================================================
     05 — GROWTH AND CUSTOMER ACQUISITION
     ========================================================================= */
  "growth-and-customer-acquisition:01": `<svg class="svc-illus-svg ev-hl-svg" viewBox="0 0 132 132" role="img">
    <title>Baseline and tracking audit</title>
    <desc>Concentric radar sweep locks onto three attribution beacons.</desc>
    <style>
      .ph-g1-sw { animation: ph-g1-r 7s cubic-bezier(.22,1,.36,1) infinite; transform-origin: 66px 66px; }
      @keyframes ph-g1-r { 0%,10% { transform: rotate(-70deg); } 54%,86% { transform: rotate(0deg); } 100% { transform: rotate(-70deg); } }
    </style>
    <g aria-hidden="true">
      <circle class="hl-g" cx="66" cy="66" r="44" />
      <circle class="hl-s" cx="66" cy="66" r="26" />
      <line class="hl-g hl-dash" x1="22" y1="66" x2="110" y2="66" />
      <line class="hl-g hl-dash" x1="66" y1="22" x2="66" y2="110" />
      <line class="hl-a ph-g1-sw" x1="66" y1="66" x2="96" y2="38" />
      <circle class="hl-dot-a" cx="96" cy="38" r="3" />
      <circle class="hl-dot" cx="48" cy="52" r="2.5" />
      <circle class="hl-dot" cx="82" cy="84" r="2.5" />
    </g>
  </svg>`,

  "growth-and-customer-acquisition:02": `<svg class="svc-illus-svg ev-hl-svg" viewBox="0 0 132 132" role="img">
    <title>Infrastructure and asset setup</title>
    <desc>Three acquisition channels align cleanly through a verified domain shield.</desc>
    <style>
      .ph-g2-ln { stroke-dasharray: 1; animation: ph-g2-a 7s cubic-bezier(.22,1,.36,1) infinite; }
      @keyframes ph-g2-a { 0%,12% { stroke-dashoffset: 1; } 48%,86% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: 1; } }
    </style>
    <g aria-hidden="true">
      <path class="hl-s ph-g2-ln" pathLength="1" d="M20 40 H46 M20 66 H46 M20 92 H46 M86 66 H112" />
      <path class="hl-p" d="M66 28 L92 38 V64 C92 84 80 96 66 104 C52 96 40 84 40 64 V38 Z" />
      <path class="hl-a ph-g2-ln" pathLength="1" d="M56 66 L63 73 L77 58" />
    </g>
  </svg>`,

  "growth-and-customer-acquisition:03": `<svg class="svc-illus-svg ev-hl-svg" viewBox="0 0 132 132" role="img">
    <title>Controlled launch and QA</title>
    <desc>Stepped launch ramp ascends cleanly through three verification checkpoints.</desc>
    <style>
      .ph-g3-rm { stroke-dasharray: 1; animation: ph-g3-a 7.5s cubic-bezier(.22,1,.36,1) infinite; }
      @keyframes ph-g3-a { 0%,12% { stroke-dashoffset: 1; } 52%,86% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: 1; } }
    </style>
    <g aria-hidden="true">
      <line class="hl-g" x1="20" y1="104" x2="112" y2="104" />
      <line class="hl-g hl-dash" x1="48" y1="28" x2="48" y2="104" />
      <line class="hl-g hl-dash" x1="80" y1="28" x2="80" y2="104" />
      <path class="hl-a ph-g3-rm" pathLength="1" d="M22 96 H48 V74 H80 V48 H108" />
      <circle class="hl-dot-a" cx="48" cy="74" r="3" />
      <circle class="hl-dot-a" cx="80" cy="48" r="3" />
      <circle class="hl-dot-a" cx="108" cy="48" r="3" />
    </g>
  </svg>`,

  "growth-and-customer-acquisition:04": `<svg class="svc-illus-svg ev-hl-svg" viewBox="0 0 132 132" role="img">
    <title>Readable reporting and iteration</title>
    <desc>Measured attribution columns settle under a continuous iteration curve.</desc>
    <style>
      .ph-g4-tr { stroke-dasharray: 1; animation: ph-g4-a 7.5s cubic-bezier(.22,1,.36,1) infinite; }
      @keyframes ph-g4-a { 0%,12% { stroke-dashoffset: 1; } 52%,86% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: 1; } }
    </style>
    <g aria-hidden="true">
      <line class="hl-g" x1="20" y1="104" x2="112" y2="104" />
      <rect class="hl-s" x="28" y="76" width="16" height="28" rx="4" />
      <rect class="hl-s" x="58" y="58" width="16" height="46" rx="4" />
      <rect class="hl-p" x="88" y="42" width="16" height="62" rx="4" />
      <path class="hl-a ph-g4-tr" pathLength="1" d="M36 62 L66 44 L96 28" />
      <circle class="hl-dot-a" cx="96" cy="28" r="3" />
    </g>
  </svg>`,
};

export function getPhaseIllustration(categorySlug: string | undefined, step: string): string {
  const key = `${categorySlug || "web-and-software-engineering"}:${step}`;
  return (
    PHASE_ILLUSTRATIONS[key] ??
    PHASE_ILLUSTRATIONS[`web-and-software-engineering:${step}`] ??
    PHASE_ILLUSTRATIONS["web-and-software-engineering:01"]
  );
}
