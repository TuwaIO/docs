import type { DocsLabels, PolicySlug } from '@tuwaio/docs-ui';
import type { TuwaLocale } from '@tuwaio/docs-ui/locale';

import type { PackagesAxisId, PackagesSegmentId } from '../lib/comparisons/packages';
import type { StyleKit } from '../lib/playground/customization';
import type { ThemeId } from '../lib/playground/themes';
import type { PluralLabel } from '../lib/plural';

export type SimulatedOutcomeKey = 'succeed' | 'fail' | 'replace' | 'cancel' | 'reject';

/**
 * Supported locale codes for the TUWA Documentation Hub.
 */
export type Locale = TuwaLocale;

/**
 * Localized strings for a single product of a comparison.
 */
export interface ComparisonProductTranslation {
  summary: string;
  license: string;
  pricingText: string;
  chooseWhen: string;
  tuwaDifference: string;
  facts: Record<string, string>;
}

export interface NextraGuidesIndexCard {
  href: string;
  emoji: string;
  title: string;
  description: string;
  meta1Label?: string;
  meta1Text?: string;
  meta2Label?: string;
  meta2Text?: string;
}

/**
 * Localized strings for the Nextra sections (`/guides` and `/quasar`).
 */
export interface NextraSectionLabels {
  onThisPage: string;
  scrollToTop: string;
  editThisPage: string;
  feedback: string;
  lastUpdated: string;
  searchPlaceholder: string;
  searchEmpty: string;
  searchError: string;
  searchLoading: string;
  themeLight: string;
  themeDark: string;
  themeSystem: string;
  /** The button at the top of an article, `CopyPageButton`. */
  copyPage: {
    copy: string;
    copied: string;
    /** The name of the arrow that opens the menu. */
    menu: string;
    /** For a section with Markdown in every language. */
    copyNote: string;
    /** For a section with Markdown in English alone. */
    copyNoteEnglish: string;
    /** `{name}`: the assistant. */
    openIn: string;
    askNote: string;
    /** What the assistant is asked; `{url}`: the address of the page. */
    question: string;
  };
  sidebar: Record<string, string>;
  pageDescriptions: Record<string, string>;
  headings: Record<string, string>;
  guidesOverview: {
    title: string;
    p1: string;
    p2: string;
    calloutTitle: string;
    calloutBeforeLink: string;
    calloutAfterLink: string;
    deepDiveHeading: string;
    deepDiveIntro: string;
    deepDives: NextraGuidesIndexCard[];
    stepByStepHeading: string;
    stepByStepIntro: string;
    stepBySteps: NextraGuidesIndexCard[];
    apiReferencesHeading: string;
    apiReferencesP1: string;
    apiReferencesP2Before: string;
    apiReferencesMainScreenLink: string;
    apiReferencesP2After: string;
    apiReferencesP3Before: string;
    apiReferencesQuasarLink: string;
    apiReferencesP3After: string;
    principlesHeading: string;
    principlesIntro: string;
    principles: { lead: string; body: string }[];
  };
  guidesIndex: {
    title: string;
    intro: string;
    tableHeaders: {
      guide: string;
      whatYouBuild: string;
      layersUsed: string;
    };
    rows: {
      href: string;
      title: string;
      whatYouBuild: string;
      layersUsed: string;
    }[];
    whereToStartHeading: string;
    whereToStart: {
      newAppLead: string;
      newAppBeforeLink: string;
      newAppLink: string;
      newAppAfterLink: string;
      existingAppLead: string;
      existingAppBeforeFirst: string;
      existingAppFirstLink: string;
      existingAppMiddle: string;
      existingAppSecondLink: string;
      existingAppAfterSecond: string;
      existingAppThirdLink: string;
      existingAppEnd: string;
      notSureLead: string;
      notSureLink: string;
      notSureAfterLink: string;
    };
    sharedRulesHeading: string;
    sharedRulesIntro: string;
    sharedRules: {
      sdkImportsLead: string;
      sdkImportsBody: string;
      viemWagmiLead: string;
      viemWagmiBody: string;
      solanaKitLead: string;
      solanaKitBody: string;
      noSecretsLead: string;
      noSecretsBody: string;
    };
  };
  quasarIndex: {
    title: string;
    introPart1: string;
    introPart2: string;
    /** The line that leads to `/payments`, around the link named after the page */
    paymentsPart1: string;
    paymentsPart2: string;
    howFitsHeading: string;
    howFitsIntro: string;
    bullets: {
      serverKeyLead: string;
      serverKeyPart1: string;
      serverKeyLinkText: string;
      serverKeyPart2: string;
      trackingTwiceLead: string;
      trackingTwiceBody: string;
      webhooksLead: string;
      webhooksPart1: string;
      webhooksSee: string;
      webhooksLinkText: string;
    };
    finalityHeading: string;
    finalityIntro: string;
    finalityHeaders: {
      chainTracker: string;
      intermediate: string;
      terminalSuccess: string;
      terminalFailed: string;
    };
    finalityRows: {
      solana: { intermediate: string; success: string; failed: string };
      evm: { intermediate: string; success: string; failed: string };
      eip5792: { intermediate: string; success: string; failed: string };
      erc4337: { intermediate: string; success: string; failed: string };
    };
    finalityNotes: {
      solanaLead: string;
      solanaBody: string;
      nonCustodialLead: string;
      nonCustodialBody: string;
      recoveryLead: string;
      recoveryBody: string;
    };
    editionsHeading: string;
    editionsIntro: string;
    editionsHeaders: {
      cloud: string;
      community: string;
    };
    editionsRows: {
      label: string;
      cloud: string;
      community: string;
    }[];
    /** Whom each edition is for, around the link to the Terms of Service: the approved words, not to be rephrased */
    editionsBusinessPart1: string;
    editionsTermsLink: string;
    editionsBusinessPart2: string;
    editionsNotePart1: string;
    editionsMigrateLink: string;
    editionsNotePart2: string;
    editionsSelfHostLink: string;
    whichPathHeading: string;
    whichPaths: {
      serverlessLead: string;
      serverlessBody: string;
      customWorkerLead: string;
      customWorkerBody: string;
      selfHostedLead: string;
      selfHostedBody: string;
    };
    nextStepsHeading: string;
    nextSteps: {
      appsKeysPrefix: string;
      appsKeysLink: string;
      syncPrefix: string;
      syncLink1: string;
      syncMiddle: string;
      syncLink2: string;
      webhooksPrefix: string;
      webhooksLink: string;
      apiPrefix: string;
      apiLink1: string;
      apiMiddle: string;
      apiLink2: string;
    };
  };
}

/**
 * Full translation schema for the TUWA Documentation Hub (`apps/docs-hub`).
 */
export interface DocsHubLabels {
  nav: {
    payments: string;
    guides: string;
    quasar: string;
    countries: string;
    comparisons: string;
    configurator: string;
    playground: string;
    theme: string;
    language: string;
    selectLanguage: string;
    toggleTheme: string;
    openMenu: string;
    closeMenu: string;
    mobileNavAria: string;
    /** Accessible name of the links of the header */
    mainNavAria: string;
    /** Accessible name of the logo link to the main page */
    homeAria: string;
    /** The link past the header to the content, the first stop of the keyboard */
    skipToContent: string;
  };
  footer: DocsLabels['footer'];
  common: {
    /** The flight plan of a page (`FlightPlan` of docs-ui): its texts are those of docs-ui, the same on every site */
    flight: DocsLabels['flight'];
    packageManager: string;
    copy: string;
    copied: string;
    copyCommand: string;
    copyCode: string;
    close: string;
    aboutLabel: string;
    yes: string;
    partial: string;
    no: string;
    /** The fourth mark of the comparisons: not mentioned on the pages of the product */
    undocumented: string;
  };
  home: {
    hero: {
      badge: string;
      titlePrefix: string;
      titleHighlight: string;
      description: string;
      /** the licence promise under the description */
      license: string;
      searchAria: string;
      searchButton: string;
      explorePackages: string;
      tryPlayground: string;
    };
    /** First featured entry card on the hub home page: leads straight to the Payments docs. */
    paymentsCard: {
      kicker: string;
      title: string;
      description: string;
      steps: {
        invoice: string;
        checkout: string;
        check: string;
        receipt: string;
      };
      primaryCta: string;
      secondaryCta: string;
    };
    /** The plate of the projects in the hero: their links around the count of the packages */
    plate: {
      /** Accessible name of the plate */
      ariaLabel: string;
      /** Under the count of the packages, in the form of the count */
      packagesOnNpm: PluralLabel;
      /** The number of products (`{n}`) */
      products: PluralLabel;
      /** The number of stages (`{n}`) */
      stages: PluralLabel;
    };
    /** The board of the architecture: what builds on what */
    board: {
      /** The name of the section in its bar: "Ecosystem" */
      section: string;
      /** Head of the column of the stages */
      stage: string;
      /** Head of the column of the projects */
      projectsHeading: string;
      /** The legend of a solid trace: a project the other cannot work without */
      buildsOn: string;
      /** The legend of a dotted trace: a link that is optional */
      optional: string;
      /** The tag between two ways to run the same thing */
      or: string;
      /** The legend of the tag */
      cloudOrSelfHosted: string;
      /** Instead of the packages of a project that has none on npm */
      selfHosted: string;
      /** What a project run by TUWA shows where the others count their packages: Quasar Cloud */
      managed: string;
      /** The number of packages of a project (`{n}`) */
      packages: PluralLabel;
      /** Before the marks of the projects the SDK re-exports */
      reExports: string;
      /** Heading of the list that reads the traces out to assistive technology */
      relationsLabel: string;
      /** A trace read out: `{project}` builds on `{base}` */
      relation: string;
      /** A dotted trace read out: `{project}` works with `{base}`, each without the other too */
      relationOptional: string;
      /** The tag read out: `{first}` or `{second}` */
      relationOr: string;
    };
    timeline: {
      titlePrefix: string;
      titleHighlight: string;
      subtitle: string;
      /** Each stage: its label ("Stage 1 — title"), its title alone and its subtitle */
      stages: Record<number, { label: string; title: string; subtitle: string }>;
    };
    entries: Record<string, { tagline: string; packagesBadgeLabel?: string }>;
    /** The ledgers of the stages: a project and its packages, row by row */
    ledger: {
      /** The name of the section in its bar */
      section: string;
      /** The heads of the columns (the licence takes `ui.packageBadges.license`) */
      project: string;
      layer: string;
      package: string;
      version: string;
      gzip: string;
      /** The button to the documentation of a project, beside GitHub */
      docs: string;
      /** The marker of a deprecated package, in caps */
      deprecated: string;
    };
    /** The note on the sizes under the last ledger */
    sizeNote: {
      title: string;
    };
    packageDialog: {
      deprecatedPrefix: string;
      install: string;
      /** The heading of the command of the CLI that creates an app: it is run, not installed */
      createApp: string;
      copyInstallTitle: string;
      lighterEntryHeading: string;
      guidesHeading: string;
      viewOnNpm: string;
      packageDescriptions: Record<string, string>;
      packageDeprecations: Record<string, string>;
    };
    quickStart: {
      section: string;
      title: string;
      subtitle: string;
      steps: PluralLabel;
    };
    compactConfigurator: {
      title: string;
      description: string;
      openWithFiles: string;
      install: string;
    };
  };
  comparisons: {
    /** The short names of the sections of the page, for their bars (`01 / Radar`); `next` names its end, for the flight plan */
    sections: { radar: string; criteria: string; alternatives: string; bundle: string; method: string; next: string };
    titlePrefix: string;
    titleHighlight: string;
    description: string;
    /** The way from one comparison to the other, at the top of both pages */
    switch: { aria: string; payments: string; packages: string };
    radar: { sectionTitle: string; chartLabel: string };
    /** The table of the criteria. Its lead and its caption (`{products}`, `{criteria}`) are those of both pages */
    matrix: {
      sectionTitle: string;
      lead: string;
      caption: string;
      criterionColumn: string;
      licenseRow: string;
      pricingRow: string;
    };
    chooseInstead: { sectionTitle: string; pickWhen: string; howTuwaDiffers: string };
    methodology: { sectionTitle: string };
    /** Who wrote the comparison and how to correct it, the same on both pages; `{date}` is the day of the check */
    disclaimer: { title: string; part1: string; issueLink: string; part2: string; email: string; part3: string };
    segments: Record<PackagesSegmentId, { label: string }>;
    axes: Record<PackagesAxisId, { label: string; question: string }>;
    criteria: Record<string, { label: string; description: string }>;
    products: Record<string, ComparisonProductTranslation>;
  };
  configurator: {
    /** How many stacks the configurator can generate, in its kicker; `{n}` is the count */
    stacks: PluralLabel;
    badge: string;
    titlePrefix: string;
    titleHighlight: string;
    description: string;
    form: {
      framework: string;
      chains: string;
      chainsHint: string;
      ui: string;
      uiVanillaHint: string;
      uiNova: string;
      uiHeadless: string;
      authBackend: string;
      siwxLabel: string;
      siwxTooltipLabel: string;
      siwxTooltip: string;
      quasarLabel: string;
      quasarTooltipLabel: string;
      quasarTooltip: string;
      quasarHint: string;
    };
    steps: {
      step1Title: string;
      copyShareLink: string;
      linkCopied: string;
      tryInPlayground: string;
      copyPromptForAi: string;
      promptCopied: string;
      promptTitle: string;
      step2Title: string;
      devPackagesLabel: string;
      copyDevPackages: string;
      step3Title: string;
      setupFilesAria: string;
      step4Title: string;
      closestTemplate: string;
      cloneWithTiged: string;
      copyCloneCommand: string;
      guidesForStack: string;
    };
    templateNotes: Record<string, string>;
    commandLabels: Record<string, string>;
    guideTitles: Record<string, string>;
  };
  playground: {
    badge: string;
    titlePrefix: string;
    titleHighlight: string;
    description: string;
    controls: {
      stackHeading: string;
      chains: string;
      chainsHint: string;
      ui: string;
      uiNova: string;
      uiHeadless: string;
      authBackend: string;
      siwxLabel: string;
      siwxInfoLabel: string;
      siwxInfo: string;
      quasarLabel: string;
      quasarInfoLabel: string;
      quasarInfo: string;
      scenarioHeading: string;
      txOutcome: string;
      outcomeInfoLabel: string;
      outcomeInfo: string;
      outcomes: Record<SimulatedOutcomeKey, { label: string; hint: string }>;
      latency: string;
      fast: string;
      realistic: string;
      multiDevice: string;
      multiDeviceInfoLabel: string;
      multiDeviceInfo: string;
      openAnotherDevice: string;
      openAnotherDeviceHint: string;
      resetPlayground: string;
    };
    stage: {
      stageBadge: string;
      simulatedLabel: string;
      reloadStage: string;
      reloadStageTitle: string;
      walletModalLabel: string;
      walletExtension: string;
      signInRequest: string;
      txRequest: string;
      messageToSign: string;
      signingWith: string;
      reject: string;
      confirm: string;
      sign: string;
      novaHeaderSubtitle: string;
      novaConnectedHint: string;
      novaConnectHint: string;
      novaConnectAndSignInHint: string;
      historyHeading: string;
      historyAria: string;
      headlessSubtitle: string;
      networkAria: string;
      disconnect: string;
      signedInWithSiwx: string;
      signOut: string;
      signInWithSiwx: string;
      noTransactionsYet: string;
      syncedToQuasar: string;
      syncPending: string;
      /** Plain-text summary explaining how the simulated stage actions interact with Pulsar, the scenario bar and Quasar. */
      actionGuide: string;
      /** Shown beneath disabled action buttons when no simulated wallet is connected yet. */
      connectToRunHint: string;
      actions: Record<
        'MINT' | 'SWAP' | 'STAKE',
        {
          label: string;
          /** Clear plain-text explanation of what clicking this playground action does. */
          guide: string;
          title: [string, string, string, string];
          description: [string, string, string, string];
        }
      >;
    };
    inspector: {
      tabsAria: string;
      tabs: {
        events: string;
        state: string;
        customize: string;
        code: string;
      };
      events: {
        clear: string;
        empty: string;
      };
      state: {
        quasarSource: string;
        walletTitle: string;
        walletSource: string;
      };
      customize: {
        intro: string;
        headlessNotice: string;
        themeLayer: string;
        styleLayer: string;
        componentsLayer: string;
        textsLayer: string;
        behaviorLayer: string;
        languageLabel: string;
        /** The label of the slider of the gap between the cards of the connect modal */
        cardGapLabel: string;
        connectTextLabel: string;
        toastPositionLabel: string;
        resetNova: string;
        copyCss: string;
        cssCopied: string;
        resetEdits: string;
        editedSuffix: string;
        /** A colour the theme leaves out (`transparent`) */
        themeNone: string;
        /** The two shapes of badges and avatars (`--tuwa-rounded-full`) */
        themeSquare: string;
        themeRound: string;
        /** The scanlines, on and off */
        themeOn: string;
        themeOff: string;
        themeGroups: Record<string, string>;
        themePresets: Record<ThemeId, { label: string; description: string }>;
        styleKits: Record<StyleKit, { label: string; description: string }>;
        flags: Record<string, string>;
      };
      code: {
        introPart1: string;
        introPart2: string;
        introPart3: string;
        stackSetup: string;
        setupFilesAria: string;
        novaCustomization: string;
        themeHeading: string;
        importThemeNote: string;
        passObjectsNote: string;
        customizationFilesAria: string;
        openInConfigurator: string;
        openInStackblitz: string;
      };
    };
  };
  payments: {
    kicker: string;
    title: string;
    lead: string;
    /** What Quasar does not do: the comparison names it as the source of three marks of TUWA */
    limits: string;
    /** Who can use Payments, under the notice that it is not live yet: the sentence around the link to the Terms */
    access: { before: string; terms: string; after: string };
    /** The reference of the checkout and the SDK: a button under the title and the first row of "Read next" */
    reference: string;
    /** The reference of the API of Quasar: the second button and the second row */
    api: string;
    /** The names of the three parts of the page, on their bars */
    bars: { steps: string; start: string; next: string };
    /** What each part holds, on the right of its bar; each begins with how many */
    meta: { steps: string; parts: string; pages: string };
    /** How a payment goes, in the order of the page */
    steps: Record<'invoice' | 'checkout' | 'check' | 'receipt', { name: string; text: string }>;
    /** The ways to start, by who takes part: the buyer, who pays, and the server of the merchant */
    groups: Record<'buyer' | 'server', { name: string; note: string }>;
    entries: Record<'link' | 'component' | 'sdk' | 'webhooks', { name: string; text: string; action: string }>;
    /** The rows of "Read next", before and after the two references */
    configurator: string;
    quota: string;
    countries: string;
    comparison: string;
  };
  policies: {
    badge: string;
    title: string;
    description: string;
    listAria: string;
    read: string;
    pdf: string;
    securityContactTitle: string;
    /** What each policy covers; its name is that of the footer (`footer.policyTitles`), so that a document has one name */
    items: Record<PolicySlug, { description: string }>;
  };
  notFound: {
    heading: string;
    description: string;
    backToMain: string;
    packageRefHeading: string;
    packageRefDescription: string;
    destinations: Record<string, { title: string; description: string }>;
  };
  ui: {
    latestReleasePrefix: string;
    documentationTitle: string;
    deprecatedBadge: string;
    /** Badges of a package row on the main page; `{date}` is the measurement date, `{size}` a size in kB */
    packageBadges: {
      version: string;
      license: string;
      size: string;
      sizeLazy: string;
    };
    moreCount: string;
    requiredPeers: string;
    optionalPeersHeading: string;
    includesHeading: string;
    usedBy: string;
    clickForDetails: string;
    clickForInstall: string;
    referenceLink: string;
    sourceLink: string;
    includedInPrefix: string;
    includedInAnd: string;
    includedInSuffix: string;
    installsWithPeers: string;
    peerSingular: string;
    peerPlural: string;
    alsoNeedsFrameworkPeers: string;
    lighterDoesNotImport: string;
    lighterEntryDescriptions: Record<string, string>;
    quickStartSteps: {
      step1Title: string;
      step1Desc: string;
      step2Title: string;
      step2Desc: string;
      compareTemplates: string;
      step3Title: string;
      step3Desc: string;
      aiAgentsBadge: string;
      aiAgentsTitle: string;
    };
    comparisonsExtra: {
      verifiedBadge: string;
      productsCount: PluralLabel;
      criteriaCount: PluralLabel;
      radarIntro: string;
      chooseInsteadIntro: string;
      methodologyIntro: string;
      bundleTitle: string;
      bundleIntro: string;
      bundleSetColumn: string;
      bundlePackagesColumn: string;
      bundleSizeColumn: string;
      bundleIncomplete: string;
      bundleMeasured: string;
      /** Labels of `BUNDLE_SETS` in lib/bundleSize.ts, by set id */
      bundleSets: Record<string, string>;
      readyHeading: string;
      startFromTemplate: string;
      fullStackGuide: string;
      compareTuwaWith: string;
      radarAxesAria: string;
      favorsHostedOnboarding: string;
      favorsHostedChains: string;
      tuwaCounterpartLabel: string;
      scoringHeading: string;
      scoringBodyPart1: string;
      scoringBodyPart2: string;
      markMetLead: string;
      markMetBody: string;
      markPartialLead: string;
      markPartialBody: string;
      markNoLead: string;
      markNoBody: string;
      markUndocumentedLead: string;
      markUndocumentedBody: string;
      whatWeCompareHeading: string;
      whatWeCompareBody: string;
      /** The line on the file with the data, around its link */
      dataPart1: string;
      dataLink: string;
      dataPart2: string;
      sourcesHeading: string;
    };
    configuratorExtra: {
      subtitle: string;
      frameworkHints: Record<'next' | 'vite' | 'vanilla', string>;
      chainsHintFull: string;
      uiHintVanilla: string;
      uiHintNova: string;
      uiHintHeadless: string;
      featuresLabel: string;
      featuresHintQuasar: string;
      featuresHintPayments: string;
      /** Follows `featuresHintPayments` in a stack with a UI of its own */
      featuresHintPaymentPage: string;
      featuresHintDefault: string;
      siwxChoice: string;
      quasarChoice: string;
      paymentsChoice: string;
      fastestStart: string;
      starterTemplate: string;
      runCommandAndPick: string;
      orAddToExisting: string;
      peersIncluded: string;
      sdkBringsProjects: string;
      addFilesTitle: string;
      runStepTitle: string;
      readNext: string;
    };
    playgroundExtra: {
      subnote: string;
      loadingAria: string;
      connectButtonGroup: string;
      /** The legend of the icon set switch (Nova pixel icons or Heroicons) */
      iconsGroup: string;
      minimal: string;
      full: string;
      nextTxGroup: string;
      nextTxShort: string;
      speedGroup: string;
      signaturesGroup: string;
      approve: string;
      reject: string;
      quasarGroup: string;
      online: string;
      offline: string;
      pendingEvmGroup: string;
      speedUp: string;
      cancel: string;
      otherDeviceShort: string;
      resetShort: string;
      resetTitle: string;
      setupButton: string;
      closeSetup: string;
      scrollButton: string;
      scrollTitle: string;
      outcomeLabels: Record<'success' | 'revert' | 'replaced' | 'expired' | 'rejected', string>;
      outcomeHints: Record<'success' | 'revert' | 'replaced' | 'expired' | 'replacedOrExpired' | 'rejected', string>;
      info: {
        chains: string;
        ui: string;
        features: string;
        theme: string;
        style: string;
        icons: string;
        connectButton: string;
        language: string;
        outcome: string;
        speed: string;
        signatures: string;
        quasar: string;
        pendingEvm: string;
      };
    };
    policiesExtra: {
      lastUpdated: string;
      vulnTitle: string;
      vulnBeforeLink: string;
      vulnAfterLink: string;
      legalTitle: string;
      legalBeforeLink: string;
      legalAfterLink: string;
    };
    notFoundExtra: {
      reportBrokenLink: string;
      hubSectionsHeading: string;
      policiesTitle: string;
      policiesDescription: string;
    };
  };
  nextra: NextraSectionLabels;
}
