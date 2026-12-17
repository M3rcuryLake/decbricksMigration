import type { ServiceCategory } from "./types";

const MOBILE_PHASES = [
  {
    step: "01",
    title: "Platform and flow spec",
    detail: "Device targets, offline rules, API contracts, and App Store / Play Store review constraints.",
  },
  {
    step: "02",
    title: "Interactive UI and core build",
    detail: "Navigation architecture, native capabilities, and TestFlight / internal track builds.",
  },
  {
    step: "03",
    title: "Device QA and store readiness",
    detail: "Real-device testing across screen sizes, permissions, privacy manifests, and crash telemetry.",
  },
  {
    step: "04",
    title: "Store submission and handover",
    detail: "Published under your Apple and Google developer accounts with full source and release scripts.",
  },
];

export const MOBILE_APPS: ServiceCategory = {
  slug: "mobile-app-development",
  index: "02",
  code: "MOB-02",
  title: "Mobile app development",
  shortTitle: "Mobile apps",
  tagline: "Native iOS, native Android, and cross-platform apps built for store approval",
  summary:
    "Whether you need Swift and Kotlin performance or a shared React Native / Flutter codebase, we engineer mobile apps with offline resilience, clean UI, and smooth store releases.",
  spotlightHighlights: [
    {
      title: "Native feel, zero sluggish bridges",
      detail:
        "Smooth gestures, proper keyboard avoidance, and platform-native navigation patterns so the app feels right on both iOS and Android.",
      meta: "Swift, Kotlin, React Native, Flutter",
    },
    {
      title: "Store compliance built in",
      detail:
        "Privacy manifests, permission prompts, in-app purchase rules, and review notes prepared before submission — not scrambled after rejection.",
      meta: "App Store & Play Store",
    },
    {
      title: "Published under your accounts",
      detail:
        "Signing keys, developer consoles, crash analytics, and CI release pipelines belong solely to your company.",
      meta: "Zero vendor lock-in",
    },
  ],
  phases: MOBILE_PHASES,
  services: [
    {
      slug: "ios-app-development",
      categorySlug: "mobile-app-development",
      code: "MOB-IOS",
      title: "iOS app development",
      shortTitle: "iOS apps",
      tagline: "Native iOS applications built in Swift and SwiftUI",
      summary:
        "Native iPhone and iPad apps engineered with Swift, SwiftUI, and Apple platform APIs for teams that need low-latency interactions, hardware integration, or strict iOS polish.",
      stages: ["mvp", "scale"],
      engagementModel: "Phased milestone or squad",
      typicalCadence: "6 to 12 weeks",
      stack: ["Swift", "SwiftUI", "UIKit", "Combine", "TestFlight", "Xcode Cloud"],
      deliverables: [
        {
          index: "01",
          title: "Native Swift architecture",
          detail: "Modular SwiftUI/UIKit codebase with clean state management, local caching, and accessibility support.",
          artifact: "Xcode project + Swift packages",
        },
        {
          index: "02",
          title: "Apple platform integrations",
          detail: "Push notifications, Sign in with Apple, StoreKit, biometrics, or camera/BLE permissions as scoped.",
          artifact: "Entitlements & API layer",
        },
        {
          index: "03",
          title: "TestFlight QA builds",
          detail: "Weekly TestFlight drops tested across physical iPhones, Dynamic Type, and offline states.",
          artifact: "Device QA matrix",
        },
        {
          index: "04",
          title: "App Store submission package",
          detail: "Privacy manifest, review notes, signing setup, and release automation under your Apple Developer account.",
          artifact: "Store release checklist",
        },
      ],
      fits: [
        "Consumer or B2B products whose primary audience is on iOS",
        "Apps relying on native Apple APIs, widgets, or smooth 60fps interactions",
        "Teams replacing a sluggish web-wrapper app with real Swift code",
      ],
      notAFit: [
        "Early prototypes that only need a browser-based mobile web app",
        "Tight-budget dual-platform builds where React Native is a better fit",
      ],
      phases: MOBILE_PHASES,
      faqs: [
        {
          question: "Do you build with SwiftUI or UIKit?",
          answer:
            "SwiftUI is our default for new iOS apps, dropping down to UIKit only where specific navigation or media controls require it.",
        },
        {
          question: "How do we test progress during the build?",
          answer:
            "We distribute weekly builds through TestFlight so your team tests on real devices from sprint one.",
        },
        {
          question: "Who owns the Apple Developer account and signing certificates?",
          answer:
            "Your organization owns the developer account, certificates, and App Store Connect listing; we operate as an invited team member.",
        },
      ],
      relatedSlugs: [
        "android-app-development",
        "mobile-app-ui-ux-design",
        "app-maintenance-and-upgrades",
      ],
    },
    {
      slug: "android-app-development",
      categorySlug: "mobile-app-development",
      code: "MOB-AND",
      title: "Android app development",
      shortTitle: "Android apps",
      tagline: "Native Android applications built in Kotlin and Jetpack Compose",
      summary:
        "Dependable native Android apps engineered in Kotlin for diverse screen sizes, background work, and reliable performance across flagship and mid-range devices.",
      stages: ["mvp", "scale"],
      engagementModel: "Phased milestone or squad",
      typicalCadence: "6 to 12 weeks",
      stack: ["Kotlin", "Jetpack Compose", "Coroutines", "Room", "Play Console", "Firebase"],
      deliverables: [
        {
          index: "01",
          title: "Kotlin and Compose codebase",
          detail: "Clean MVVM architecture with Jetpack Compose UI, Room local persistence, and structured concurrency.",
          artifact: "Gradle + Kotlin repository",
        },
        {
          index: "02",
          title: "Device and network resilience",
          detail: "Tested across varied DPIs, Android OS versions, and intermittent mobile connections.",
          artifact: "Compatibility test report",
        },
        {
          index: "03",
          title: "Background tasks and notifications",
          detail: "WorkManager sync jobs, FCM push routing, and battery-respectful lifecycle handling.",
          artifact: "Sync & notification module",
        },
        {
          index: "04",
          title: "Play Store release pipeline",
          detail: "Signed AAB builds, Play Data Safety declarations, and staged rollout configuration.",
          artifact: "Play Console handover",
        },
      ],
      fits: [
        "Field-ops, logistics, or consumer apps running primarily on Android hardware",
        "Teams needing background services, NFC/Bluetooth, or deep Android intents",
        "Businesses upgrading legacy Java Android apps to modern Kotlin",
      ],
      notAFit: [
        "Simple internal forms better served by a responsive web app",
        "Dual-platform MVPs with modest native needs (see Cross-platform)",
      ],
      phases: MOBILE_PHASES,
      faqs: [
        {
          question: "How do you handle Android device fragmentation?",
          answer:
            "We target current Google Play API requirements, test on both small/mid-range and flagship viewports, and monitor crash-free sessions via telemetry.",
        },
        {
          question: "Can you modernize an existing Java Android app?",
          answer:
            "Yes. Kotlin interoperates directly with Java, allowing incremental migration without rewriting working screens all at once.",
        },
        {
          question: "Do we keep the Play Store signing keystore?",
          answer:
            "Yes. Play App Signing and upload keys live under your Google Play Console and secret vault.",
        },
      ],
      relatedSlugs: [
        "ios-app-development",
        "cross-platform-app-development",
        "app-maintenance-and-upgrades",
      ],
    },
    {
      slug: "cross-platform-app-development",
      categorySlug: "mobile-app-development",
      code: "MOB-XPLAT",
      title: "Cross-platform app development",
      shortTitle: "Cross-platform apps",
      tagline: "One shared React Native or Flutter codebase shipping to iOS and Android",
      summary:
        "Ship to both app stores faster without doubling engineering headcount. We build clean React Native (Expo) or Flutter apps that share business logic while respecting platform conventions.",
      stages: ["mvp", "scale"],
      engagementModel: "Phased milestone or squad",
      typicalCadence: "6 to 10 weeks",
      stack: ["React Native", "Expo", "Flutter", "TypeScript", "EAS Build", "Native Modules"],
      deliverables: [
        {
          index: "01",
          title: "Unified cross-platform codebase",
          detail: "Shared UI, navigation, and typed API client compiling cleanly for both iOS and Android.",
          artifact: "Monorepo / app repo",
        },
        {
          index: "02",
          title: "Platform-aware polish",
          detail: "Native gestures, haptics, deep links, push notifications, and OS-specific permission flows.",
          artifact: "iOS + Android builds",
        },
        {
          index: "03",
          title: "Automated CI/CD and OTA setup",
          detail: "Repeatable store builds and safe over-the-air patch lanes where platform rules allow.",
          artifact: "Release pipeline config",
        },
        {
          index: "04",
          title: "Dual-store submission support",
          detail: "TestFlight + Play Internal tracks, store metadata checklists, and review response support.",
          artifact: "Dual-store launch pack",
        },
      ],
      fits: [
        "Startups and SMBs that need iOS and Android on day one with one engineering budget",
        "Web teams already using TypeScript who want to maintain React Native in-house later",
        "Customer companion apps paired with an existing SaaS backend",
      ],
      notAFit: [
        "3D games or heavy real-time video/audio DSP engines",
        "Apps requiring bleeding-edge day-zero OS frameworks before cross-platform bindings exist",
      ],
      phases: MOBILE_PHASES,
      faqs: [
        {
          question: "React Native or Flutter — how do you pick?",
          answer:
            "If your team already writes TypeScript/React, React Native with Expo keeps hiring and code sharing simple. If you want a self-contained custom-rendered UI across platforms, Flutter is a strong choice.",
        },
        {
          question: "Can cross-platform apps access native device features?",
          answer:
            "Yes. Camera, biometrics, location, push notifications, and payments work reliably, and we write small Swift/Kotlin bridges when custom hardware requires it.",
        },
        {
          question: "Will the app pass Apple and Google review?",
          answer:
            "Yes. We build against current App Store and Play Store guidelines from sprint one, including privacy disclosures and account deletion flows.",
        },
      ],
      relatedSlugs: [
        "mobile-mvp-development",
        "mobile-app-ui-ux-design",
        "web-application-development",
      ],
    },
    {
      slug: "mobile-mvp-development",
      categorySlug: "mobile-app-development",
      code: "MOB-MVP",
      title: "Mobile MVP development",
      shortTitle: "Mobile MVP",
      tagline: "Focused v1 mobile app launches for startups validating real demand",
      summary:
        "Get a working v1 app into real users' hands without burning runway on secondary features. We scope the core loop, build on Expo or Flutter, and ship to TestFlight and Play Internal.",
      stages: ["mvp"],
      engagementModel: "Fixed-scope v1 sprint",
      typicalCadence: "5 to 8 weeks",
      stack: ["React Native", "Expo", "TypeScript", "Supabase / Postgres", "Stripe", "Sentry"],
      deliverables: [
        {
          index: "01",
          title: "Core loop product scope",
          detail: "Trimmed screen map focused on onboarding, the single core user action, and retention essentials.",
          artifact: "Signed v1 mobile spec",
        },
        {
          index: "02",
          title: "Mobile app + lean backend",
          detail: "Working iOS/Android app connected to a secure, documented API and database.",
          artifact: "App + backend repos",
        },
        {
          index: "03",
          title: "Crash and funnel telemetry",
          detail: "Crash reporting and core event tracking so you learn from real usage immediately.",
          artifact: "Telemetry setup",
        },
        {
          index: "04",
          title: "Beta and store launch",
          detail: "TestFlight and Google Play rollout ready for early adopters or investor demos.",
          artifact: "Store-ready builds",
        },
      ],
      fits: [
        "Seed-stage founders validating a mobile-first product with real users",
        "Service businesses launching a companion app for existing customers",
        "Teams needing a fixed-budget v1 before raising or hiring mobile engineers",
      ],
      notAFit: [
        "Feature-bloated super-apps trying to ship ten modules in v1",
        "Ideas that have not yet validated whether users need an installable app over mobile web",
      ],
      phases: MOBILE_PHASES,
      faqs: [
        {
          question: "Should we build a mobile app or a mobile-friendly web app first?",
          answer:
            "We tell you honestly during discovery. If you do not need push notifications, offline access, or device sensors, a fast web app is often smarter for v1.",
        },
        {
          question: "Can we launch on TestFlight before public store review?",
          answer:
            "Yes. Many teams start with private beta groups on TestFlight and Play Internal Testing while refining onboarding.",
        },
        {
          question: "What happens after v1 launches?",
          answer:
            "You own the full codebase and can either continue on a maintenance/feature cadence with us or hand it to your in-house team.",
        },
      ],
      relatedSlugs: [
        "cross-platform-app-development",
        "mobile-app-ui-ux-design",
        "mvp-development",
      ],
    },
    {
      slug: "mobile-app-ui-ux-design",
      categorySlug: "mobile-app-development",
      code: "MOB-UX",
      title: "Mobile app UI/UX design",
      shortTitle: "Mobile UI/UX",
      tagline: "Thumb-friendly flows, interactive prototypes, and mobile design systems",
      summary:
        "Design mobile interfaces that feel effortless on real glass — covering navigation hierarchy, gesture ergonomics, dark/light tokens, empty states, and developer-ready Figma specs.",
      stages: ["mvp", "scale"],
      engagementModel: "Fixed-scope design sprint",
      typicalCadence: "2 to 5 weeks",
      stack: ["Figma", "iOS HIG", "Material 3", "Design Tokens", "Interactive Prototypes"],
      deliverables: [
        {
          index: "01",
          title: "User journeys and screen architecture",
          detail: "End-to-end flow diagrams covering onboarding, edge cases, errors, and permission prompts.",
          artifact: "Figma flow map",
        },
        {
          index: "02",
          title: "High-fidelity mobile screens",
          detail: "Pixel-accurate screens built for real viewport sizes, safe areas, and keyboard overlays.",
          artifact: "Production Figma file",
        },
        {
          index: "03",
          title: "Clickable device prototype",
          detail: "Testable prototype you can run on a phone to validate flows with users before writing code.",
          artifact: "Interactive prototype link",
        },
        {
          index: "04",
          title: "Mobile component and token kit",
          detail: "Reusable buttons, sheets, tabs, inputs, and spacing/type tokens ready for Swift, Kotlin, or React Native.",
          artifact: "Component library + spec",
        },
      ],
      fits: [
        "Founders validating a mobile concept before investing in full engineering",
        "Existing apps suffering from confusing onboarding or cluttered navigation",
        "Engineering teams that need developer-ready specs instead of rough wireframes",
      ],
      notAFit: [
        "Dribbble-style concept art that ignores OS safe areas and real content lengths",
        "One-off icon packs with no product flow work",
      ],
      phases: MOBILE_PHASES,
      faqs: [
        {
          question: "Do you follow iOS and Android platform conventions?",
          answer:
            "Yes. We design around Human Interface Guidelines and Material 3 ergonomics so navigation, sheets, and tap targets feel natural on each platform.",
        },
        {
          question: "Can your engineering team build directly from the Figma file?",
          answer:
            "Yes, or we can hand the structured token and component spec straight to your internal mobile engineers.",
        },
        {
          question: "Do you include empty, loading, and error states?",
          answer:
            "Always. Real apps spend plenty of time offline, loading, or empty — we design those states alongside the happy path.",
        },
      ],
      relatedSlugs: [
        "ui-ux-design",
        "design-systems-and-components",
        "cross-platform-app-development",
      ],
    },
    {
      slug: "app-maintenance-and-upgrades",
      categorySlug: "mobile-app-development",
      code: "MOB-MNT",
      title: "App maintenance and upgrades",
      shortTitle: "App maintenance",
      tagline: "OS updates, SDK migrations, store compliance, and recurring bug fixes",
      summary:
        "Keep shipped iOS and Android apps healthy as Apple, Google, and third-party SDKs move forward. We handle version upgrades, crash triage, store policy updates, and steady improvements.",
      stages: ["scale", "rescue"],
      engagementModel: "Monthly retainer or upgrade sprint",
      typicalCadence: "Ongoing or 2 to 4 week sprint",
      stack: ["Swift", "Kotlin", "React Native", "Flutter", "Sentry", "Fastlane / EAS"],
      deliverables: [
        {
          index: "01",
          title: "SDK and OS compatibility upgrades",
          detail: "Target API bumps, Xcode/Gradle updates, and safe upgrades across React Native, Expo, or Flutter versions.",
          artifact: "Upgraded release branch",
        },
        {
          index: "02",
          title: "Crash and performance triage",
          detail: "Root-cause fixes for top Sentry/Crashlytics issues, memory leaks, and slow startup paths.",
          artifact: "Monthly stability report",
        },
        {
          index: "03",
          title: "Store policy and privacy compliance",
          detail: "Timely updates for App Store privacy manifests, Play Data Safety forms, and billing SDK deadlines.",
          artifact: "Compliance sign-off",
        },
        {
          index: "04",
          title: "Regression QA before every release",
          detail: "In-house QA pass on critical flows before pushing updates to production.",
          artifact: "Release QA checklist",
        },
      ],
      fits: [
        "Companies with a live mobile app whose original agency or developer moved on",
        "Apps facing Google Play target-API warnings or broken React Native upgrades",
        "Teams that want predictable monthly upkeep without hiring full-time mobile engineers",
      ],
      notAFit: [
        "24/7 on-call pager coverage for mission-critical emergency dispatch systems",
        "Apps without accessible source code or signing credentials",
      ],
      phases: MOBILE_PHASES,
      faqs: [
        {
          question: "Can you take over an app you did not originally build?",
          answer:
            "Yes. We start with a short technical onboarding audit to verify builds, signing keys, and dependency health before setting a monthly cadence.",
        },
        {
          question: "Can maintenance hours also cover small feature additions?",
          answer:
            "Yes. After critical stability and OS updates are clear, remaining capacity goes straight into prioritized backlog items.",
        },
        {
          question: "How quickly do you respond to store policy notices?",
          answer:
            "We track upcoming Apple and Google deprecation dates proactively so deadlines are handled weeks ahead, not on removal day.",
        },
      ],
      relatedSlugs: [
        "legacy-code-rescue-and-refactoring",
        "ios-app-development",
        "android-app-development",
      ],
    },
  ],
};
