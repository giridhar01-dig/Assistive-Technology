/**
 * Verified educational seed content for Assistive Technology Hub,
 * Disability Awareness & Inclusion Centre, Government Resources & Campaigns.
 *
 * Every factual claim, scheme detail, statutory reference and URL is mapped
 * to authoritative primary sources (WHO/UNICEF 2022, India Code RPwD Act 2016,
 * DEPwD, ADIP/ARJUN, UDID, ALIMCO, Sugamya Bharat, ISLRTC, UNCRPD, W3C WCAG 2.2)
 * with explicit verification dates. Never invent prices, phone numbers or
 * unverified eligibility promises.
 */

import type {
  AssistiveTechnology,
  AwarenessCampaign,
  EducationalArticle,
  GovernmentResource,
  KnowledgeCategory,
  ResearchReference,
} from "@/lib/types";

export const VERIFIED_ON = "2026-12-02";
export const NEXT_REVIEW_ON = "2027-06-02";
export const SEED_REVIEWER = "AccessBridge Editorial & Accessibility Review";

export const SEED_CATEGORIES: KnowledgeCategory[] = [
  {
    id: "vision",
    slug: "vision",
    name: "Vision Assistance",
    description:
      "Tools that convert visual information into speech, Braille, high-contrast enlargement or tactile feedback.",
    icon: "eye",
    parentId: null,
    domain: "assistive-technology",
    sortOrder: 1,
  },
  {
    id: "hearing",
    slug: "hearing",
    name: "Hearing Assistance",
    description:
      "Devices, alerting systems, captioning software and sign-language resources supporting deaf and hard-of-hearing people.",
    icon: "ear",
    parentId: null,
    domain: "assistive-technology",
    sortOrder: 2,
  },
  {
    id: "mobility",
    slug: "mobility",
    name: "Mobility Assistance",
    description:
      "Manual, powered and structural equipment that supports posture, movement, transfers and physical access.",
    icon: "accessibility",
    parentId: null,
    domain: "assistive-technology",
    sortOrder: 3,
  },
  {
    id: "communication",
    slug: "communication",
    name: "Communication & Speech Assistance",
    description:
      "Augmentative and Alternative Communication (AAC) methods—from paper boards to speech-generating and eye-gaze systems.",
    icon: "message",
    parentId: null,
    domain: "assistive-technology",
    sortOrder: 4,
  },
  {
    id: "cognitive",
    slug: "cognitive",
    name: "Cognitive & Learning Assistance",
    description:
      "Supports for reading, writing, memory, planning, comprehension and reduced cognitive load.",
    icon: "book",
    parentId: null,
    domain: "assistive-technology",
    sortOrder: 5,
  },
  {
    id: "daily-life",
    slug: "daily-life",
    name: "Daily Living & Self-Care Assistance",
    description:
      "Practical adaptations for eating, dressing, medication routines and independent home management.",
    icon: "calendar",
    parentId: null,
    domain: "assistive-technology",
    sortOrder: 6,
  },
];

export const SEED_REFERENCES: ResearchReference[] = [
  {
    id: "ref_who_global_report",
    title: "Global Report on Assistive Technology",
    publishingOrganisation: "World Health Organization (WHO) & UNICEF",
    url: "https://www.who.int/publications/i/item/9789240049451",
    publicationDate: "2022-05-16",
    lastAccessedDate: VERIFIED_ON,
    lastVerifiedDate: VERIFIED_ON,
    notes: "Primary global baseline reporting >2.5 billion people needing assistive products (~1 billion without access; projected >3.5 billion by 2050).",
  },
  {
    id: "ref_who_at",
    title: "Assistive Technology — Health Topic & Fact Sheet",
    publishingOrganisation: "World Health Organization (WHO)",
    url: "https://www.who.int/health-topics/assistive-technology",
    publicationDate: "2024",
    lastAccessedDate: VERIFIED_ON,
    lastVerifiedDate: VERIFIED_ON,
    notes: "WHO functional definitions and Priority Assistive Products List (APL) guidance.",
  },
  {
    id: "ref_rpwd_2016",
    title: "The Rights of Persons with Disabilities Act, 2016 (Act No. 49 of 2016)",
    publishingOrganisation: "India Code — Legislative Department, Government of India",
    url: "https://www.indiacode.nic.in/",
    publicationDate: "2016-12-27",
    lastAccessedDate: VERIFIED_ON,
    lastVerifiedDate: VERIFIED_ON,
    notes: "Statutory text defining 21 specified disabilities, reasonable accommodation, accessibility and non-discrimination obligations.",
  },
  {
    id: "ref_depwd",
    title: "Department of Empowerment of Persons with Disabilities (DEPwD)",
    publishingOrganisation: "Ministry of Social Justice and Empowerment, Government of India",
    url: "https://depwd.gov.in/",
    publicationDate: "2026",
    lastAccessedDate: VERIFIED_ON,
    lastVerifiedDate: VERIFIED_ON,
    notes: "Central nodal department for disability schemes, National Institutes and policy notifications in India.",
  },
  {
    id: "ref_adip_arjun",
    title: "ADIP Scheme & ARJUN Beneficiary Portal",
    publishingOrganisation: "DEPwD, Ministry of Social Justice and Empowerment",
    url: "https://adip.depwd.gov.in/",
    publicationDate: "2026",
    lastAccessedDate: VERIFIED_ON,
    lastVerifiedDate: VERIFIED_ON,
    notes: "Official portal for Assistance to Disabled Persons for Purchase/Fitting of Aids and Appliances.",
  },
  {
    id: "ref_sugamya",
    title: "Accessible India Campaign (Sugamya Bharat Abhiyan)",
    publishingOrganisation: "DEPwD, Government of India",
    url: "https://sugamyabharat.gov.in/",
    publicationDate: "2015-12-03",
    lastAccessedDate: VERIFIED_ON,
    lastVerifiedDate: VERIFIED_ON,
    notes: "National campaign covering built environment, transportation and ICT accessibility.",
  },
  {
    id: "ref_udid",
    title: "Unique Disability ID (UDID) / Swavlamban Portal",
    publishingOrganisation: "DEPwD, Government of India",
    url: "https://www.swavlambancard.gov.in/",
    publicationDate: "2026",
    lastAccessedDate: VERIFIED_ON,
    lastVerifiedDate: VERIFIED_ON,
    notes: "Official portal for disability certification and Unique Disability ID cards.",
  },
  {
    id: "ref_alimco",
    title: "Artificial Limbs Manufacturing Corporation of India (ALIMCO)",
    publishingOrganisation: "ALIMCO (Central PSU under DEPwD)",
    url: "https://www.alimco.in/",
    publicationDate: "2026",
    lastAccessedDate: VERIFIED_ON,
    lastVerifiedDate: VERIFIED_ON,
    notes: "Primary public-sector manufacturer and distribution agency under the ADIP Scheme.",
  },
  {
    id: "ref_islrtc",
    title: "Indian Sign Language Research and Training Centre (ISLRTC)",
    publishingOrganisation: "DEPwD, Government of India",
    url: "https://islrtc.nic.in/",
    publicationDate: "2026",
    lastAccessedDate: VERIFIED_ON,
    lastVerifiedDate: VERIFIED_ON,
    notes: "Autonomous national institution promoting Indian Sign Language research, dictionaries and interpreter training.",
  },
  {
    id: "ref_uncrpd",
    title: "UN Convention on the Rights of Persons with Disabilities (UNCRPD)",
    publishingOrganisation: "United Nations DESA",
    url: "https://www.un.org/development/desa/disabilities/",
    publicationDate: "2006-12-13",
    lastAccessedDate: VERIFIED_ON,
    lastVerifiedDate: VERIFIED_ON,
    notes: "Human-rights treaty adopted in 2006 and ratified by India in October 2007.",
  },
  {
    id: "ref_un_comms",
    title: "United Nations Disability-Inclusive Communications Guidelines",
    publishingOrganisation: "United Nations",
    url: "https://www.un.org/",
    publicationDate: "2022",
    lastAccessedDate: VERIFIED_ON,
    lastVerifiedDate: VERIFIED_ON,
    notes: "Guidance on respectful person-first and identity-aware language, accessible formats and dignified representation.",
  },
  {
    id: "ref_wcag22",
    title: "Web Content Accessibility Guidelines (WCAG) 2.2",
    publishingOrganisation: "World Wide Web Consortium (W3C)",
    url: "https://www.w3.org/TR/WCAG22/",
    publicationDate: "2023-10-05",
    lastAccessedDate: VERIFIED_ON,
    lastVerifiedDate: VERIFIED_ON,
    notes: "International W3C Recommendation for accessible web and digital content.",
  },
];

type TechSeedInput = Omit<
  AssistiveTechnology,
  "id" | "publicationStatus" | "lastVerifiedDate" | "nextReviewDate" | "reviewedBy" | "createdAt" | "updatedAt"
>;

function makeTech(index: number, input: TechSeedInput): AssistiveTechnology {
  const ts = "2026-12-02T00:00:00.000Z";
  return {
    id: `at_${String(index + 1).padStart(3, "0")}_${input.slug.slice(0, 12)}`,
    ...input,
    publicationStatus: "published",
    lastVerifiedDate: VERIFIED_ON,
    nextReviewDate: NEXT_REVIEW_ON,
    reviewedBy: SEED_REVIEWER,
    createdAt: ts,
    updatedAt: ts,
  };
}

const RAW_TECHS: TechSeedInput[] = [
  // ========================== A. VISION ASSISTANCE ==========================
  {
    slug: "screen-readers",
    name: "Screen Readers",
    shortDefinition:
      "Software that converts on-screen text, buttons, headings and notifications into synthesized speech or refreshable Braille output.",
    primaryCategory: "vision",
    categories: ["vision", "cognitive"],
    techType: "digital",
    whatItDoes:
      "Reads digital interfaces aloud or sends structured content to a Braille display while letting users navigate by headings, landmarks, links and keyboard shortcuts.",
    howItWorks:
      "The screen reader queries the operating system's accessibility tree (roles, names, states and live regions) and outputs speech or Braille descriptors whenever focus moves or content updates.",
    functionalNeeds: [
      "Non-visual navigation of computers, phones and tablets",
      "Reading documents, websites, forms and code",
      "Independent digital work and education",
    ],
    whoFindsUseful: [
      "People who are blind",
      "People with severe low vision who experience eye fatigue",
      "Some learners with print or reading disabilities when paired with visual tracking",
    ],
    mainFeatures: [
      "Keyboard and touch-gesture navigation by headings, tables and landmarks",
      "Adjustable speech rate, pitch and verbosity",
      "Support for refreshable Braille displays and multiple languages",
    ],
    practicalBenefits: [
      "Enables full computer and smartphone use without relying on vision",
      "Built-in or free open-source options (such as NVDA, VoiceOver and TalkBack) lower cost barriers",
    ],
    limitations: [
      "Ineffective on unlabeled buttons, scanned PDFs without OCR or poorly structured websites",
      "Requires learning keyboard commands or touch gestures",
    ],
    typesAndVariations: [
      "Built-in OS screen readers (VoiceOver on Apple, TalkBack on Android, Narrator on Windows)",
      "Free open-source desktop screen readers (NVDA on Windows, Orca on Linux)",
      "Commercial enterprise screen readers (e.g., JAWS)",
    ],
    trainingMaintenance:
      "Requires structured practice with keyboard shortcuts or touch gestures; keep OS and screen reader updated for browser compatibility.",
    compatibility:
      "Depends on semantic HTML/ARIA on the web and native accessibility APIs in desktop/mobile apps.",
    accessAffordability:
      "Built-in OS screen readers and NVDA are free of charge; commercial licenses vary by distributor and funding scheme.",
    costTier: "free-or-open",
    availabilityNote: "Widely available globally as built-in OS tools or open-source downloads.",
    questionsToAsk: [
      "Which languages and local accents do I need supported?",
      "Are my school or workplace apps coded with proper accessibility labels?",
      "Do I also need Braille display drivers?",
    ],
    relatedSlugs: ["refreshable-braille-displays", "optical-character-recognition-ocr", "screen-magnification-software"],
    referenceIds: ["ref_who_global_report", "ref_wcag22"],
    diagramKind: "screen-reader-flow",
    mediaAlt: "Diagram showing semantic UI elements moving through an accessibility tree to speech and Braille output.",
    mediaCaption: "How a screen reader translates semantic UI structure into speech or Braille.",
    mediaUrl: "",
    featured: true,
  },
  {
    slug: "screen-magnification-software",
    name: "Screen Magnification Software",
    shortDefinition:
      "Software or built-in OS tools that enlarge screen content and adjust contrast, cursor size and colour inversion.",
    primaryCategory: "vision",
    categories: ["vision"],
    techType: "digital",
    whatItDoes:
      "Zooms portions or the whole screen (often 1.5x to 16x+) and enhances pointers, focus outlines and colour contrast.",
    howItWorks:
      "Intercepts display rendering or scales vector UI layers while tracking keyboard focus and mouse movement.",
    functionalNeeds: [
      "Enlarging small text, icons and spreadsheets",
      "Reducing glare and increasing figure-ground contrast",
    ],
    whoFindsUseful: [
      "People with low vision or reduced visual acuity",
      "Older adults experiencing age-related vision changes",
    ],
    mainFeatures: [
      "Full-screen, lens and docked magnification views",
      "High-contrast colour filters and cursor/caret locators",
      "Optional read-aloud support in dedicated packages",
    ],
    practicalBenefits: [
      "Allows continued use of visual layouts without switching completely to audio",
      "Available natively in Windows, macOS, iOS, Android and browsers",
    ],
    limitations: [
      "High zoom levels restrict how much context is visible at once",
      "Requires responsive layouts that reflow cleanly without horizontal scrolling",
    ],
    typesAndVariations: [
      "Built-in OS magnifiers (Windows Magnifier, macOS Zoom, Android/iOS Zoom)",
      "Dedicated magnification + speech suites",
      "Browser zoom and CSS text-scaling controls",
    ],
    trainingMaintenance:
      "Minimal setup; users benefit from learning zoom toggle shortcuts and pairing with larger monitors.",
    compatibility: "Works across desktop and mobile OS; best paired with responsive WCAG-aligned websites.",
    accessAffordability: "Built-in OS magnifiers are free; specialized commercial suites vary by vendor.",
    costTier: "free-or-open",
    availabilityNote: "Pre-installed on mainstream operating systems and smartphones.",
    questionsToAsk: [
      "Does my work software stay readable at 200%–400% zoom?",
      "Would a larger monitor reduce neck strain and panning?",
    ],
    relatedSlugs: ["screen-readers", "simplified-digital-interfaces"],
    referenceIds: ["ref_who_global_report", "ref_wcag22"],
    diagramKind: "magnification-lens",
    mediaAlt: "Illustration comparing standard viewport text with a high-contrast magnified lens view.",
    mediaCaption: "Magnifiers enlarge content while tracking keyboard and pointer focus.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "refreshable-braille-displays",
    name: "Refreshable Braille Displays",
    shortDefinition:
      "Tactile hardware devices that raise and lower pins dynamically to display lines of text in Braille.",
    primaryCategory: "vision",
    categories: ["vision", "communication"],
    techType: "digital",
    whatItDoes:
      "Converts digital text from a computer, phone or internal memory into physical Braille cells one line at a time.",
    howItWorks:
      "Tiny piezoelectric or electromagnetic actuators push pins up through holes in a flat reading bar, controlled by a screen reader.",
    functionalNeeds: [
      "Silent, tactile reading of documents, maths and source code",
      "Access for people who are deafblind and cannot rely on audio output",
    ],
    whoFindsUseful: [
      "Braille readers who are blind",
      "People who are deafblind",
      "Students and professionals working in quiet environments or editing precise punctuation/code",
    ],
    mainFeatures: [
      "Available in 14, 20, 40 or 80 Braille cells",
      "Cursor routing buttons above each cell",
      "USB and Bluetooth connectivity with screen readers",
    ],
    practicalBenefits: [
      "Enables private, silent reading and accurate spelling verification",
      "Essential tactile channel when audio output is inaccessible",
    ],
    limitations: [
      "High purchase and repair cost compared to audio screen readers",
      "Shows only one line at a time; requires existing Braille literacy",
    ],
    typesAndVariations: [
      "Compact 14–20 cell portable displays",
      "Desktop 40–80 cell displays",
      "Multi-line tactile graphics/Braille displays (emerging)",
    ],
    trainingMaintenance:
      "Keep pin cells clean from dust and moisture; periodic servicing is required if pins stick.",
    compatibility: "Requires screen reader Braille drivers (NVDA, JAWS, VoiceOver, TalkBack, BRLTTY).",
    accessAffordability:
      "Typically high cost; eligible beneficiaries in India may explore ADIP/ALIMCO or state/educational grants where notified.",
    costTier: "high-cost-or-funded",
    availabilityNote: "Available through specialized distributors and institutional disability support programmes.",
    questionsToAsk: [
      "Do I need portability (14–20 cells) or desk productivity (40+ cells)?",
      "Is local repair/pin servicing available near me?",
    ],
    relatedSlugs: ["braille-keyboards-and-devices", "screen-readers"],
    referenceIds: ["ref_who_global_report", "ref_adip_arjun", "ref_alimco"],
    diagramKind: "braille-cell",
    mediaAlt: "Diagram of a 6-dot and 8-dot Braille cell pin matrix.",
    mediaCaption: "Refreshable pins raise dynamically to form standard 6-dot or computer 8-dot Braille.",
    mediaUrl: "",
    featured: true,
  },
  {
    slug: "braille-keyboards-and-devices",
    name: "Braille Keyboards & Writing Devices",
    shortDefinition:
      "Non-electronic and electronic tools—from slates and styluses to Perkins Braillers and Braille notetakers—for writing in Braille.",
    primaryCategory: "vision",
    categories: ["vision", "cognitive"],
    techType: "low-tech",
    whatItDoes:
      "Allows users to emboss paper Braille manually or type Braille chorded input into digital devices.",
    howItWorks:
      "Manual tools emboss dots into thick paper via mechanical keys or stylus pressure; electronic Braille keyboards map six or eight Perkins-style keys to USB/Bluetooth character input.",
    functionalNeeds: [
      "Tactile note-taking, labeling household items and literacy education",
      "Fast chorded typing on phones and computers",
    ],
    whoFindsUseful: [
      "Students learning Braille literacy",
      "Blind and deafblind adults taking notes without electricity or screens",
    ],
    mainFeatures: [
      "Perkins-style 6-key entry (dots 1–6) plus space, backspace and enter",
      "Low-tech slate and stylus requires no batteries",
      "On-screen Braille input built into iOS/Android touchscreens",
    ],
    practicalBenefits: [
      "Low-tech slate & stylus is durable, portable and very affordable",
      "Supports tactile literacy alongside digital workflows",
    ],
    limitations: [
      "Manual slates require writing right-to-left so dots read left-to-right when flipped",
      "Mechanical Braillers are heavy and noisy in classrooms",
    ],
    typesAndVariations: [
      "Slate and stylus (non-electronic)",
      "Mechanical Braille writers (e.g., Perkins-style)",
      "Electronic Braille notetakers & touchscreen Braille Screen Input",
    ],
    trainingMaintenance:
      "Use appropriate GSM Braille paper for manual embossing; oil mechanical Braillers periodically per manufacturer guidance.",
    compatibility: "Bluetooth Braille keyboards pair with iOS, Android, Windows and macOS.",
    accessAffordability:
      "Slate and stylus are low-cost; mechanical Braillers and electronic notetakers vary widely and may be supported under ADIP/school schemes.",
    costTier: "low-cost",
    availabilityNote: "Manual slates and Braillers are widely produced in India, including via ALIMCO and blind-relief organizations.",
    questionsToAsk: [
      "Do I need paper output, digital files, or both?",
      "Which Indian or English Braille contractions do I use?",
    ],
    relatedSlugs: ["refreshable-braille-displays", "screen-readers"],
    referenceIds: ["ref_who_global_report", "ref_alimco"],
    diagramKind: "workflow",
    mediaAlt: "Diagram contrasting manual slate-and-stylus embossing with electronic chorded Braille input.",
    mediaCaption: "Braille writing spans ultra-portable non-electronic tools to digital chorded keyboards.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "optical-character-recognition-ocr",
    name: "Optical Character Recognition (OCR)",
    shortDefinition:
      "Software that extracts printed or photographed text from images and scanned PDFs so it can be read aloud or edited.",
    primaryCategory: "vision",
    categories: ["vision", "cognitive"],
    techType: "digital",
    whatItDoes:
      "Turns inaccessible photos of receipts, textbooks, signs and image-only PDFs into selectable digital text.",
    howItWorks:
      "Image preprocessing straightens and cleans lighting, then character-recognition models detect letters, words and layout blocks for text-to-speech or export.",
    functionalNeeds: [
      "Reading printed mail, packaging, menus and textbooks",
      "Making scanned PDF documents accessible to screen readers",
    ],
    whoFindsUseful: [
      "People with blindness or low vision",
      "Students and workers with dyslexia or print disabilities",
    ],
    mainFeatures: [
      "Smartphone camera instant text reading",
      "Batch PDF-to-accessible-text conversion",
      "Multi-language recognition (depending on engine)",
    ],
    practicalBenefits: [
      "Bridges the gap between printed paper and digital assistive tools",
      "Available in built-in phone tools and dedicated apps",
    ],
    limitations: [
      "Accuracy drops with handwriting, curved pages, poor lighting or complex multi-column tables",
      "Not a substitute for authoring natively accessible documents",
    ],
    typesAndVariations: [
      "Smartphone instant-reading apps",
      "Desktop document OCR tools",
      "Hardware reading machines / stand scanners",
    ],
    trainingMaintenance:
      "Practice framing pages in even lighting; verify critical numbers (such as medicine dosages or bank figures) carefully.",
    compatibility: "Runs on smartphones, desktop OS and web services.",
    accessAffordability: "Many mobile and built-in OCR features are free; specialized batch/hardware tools vary.",
    costTier: "free-or-open",
    availabilityNote: "Widely accessible on smartphones and desktop computers.",
    questionsToAsk: [
      "Does it recognize the Indian or regional scripts I read?",
      "Does it process sensitive documents offline on my device?",
    ],
    relatedSlugs: ["text-to-speech-applications", "screen-readers", "smart-glasses-and-visual-assistance"],
    referenceIds: ["ref_who_global_report", "ref_who_at"],
    diagramKind: "workflow",
    mediaAlt: "Diagram showing a printed page photographed, processed by OCR, and read aloud via TTS.",
    mediaCaption: "OCR converts static page images into structured text for speech or magnification.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "text-to-speech-applications",
    name: "Text-to-Speech (TTS) Applications",
    shortDefinition:
      "Applications that read digital text aloud using synthesized voices, often with word-by-word visual highlighting.",
    primaryCategory: "vision",
    categories: ["vision", "communication", "cognitive"],
    techType: "digital",
    whatItDoes:
      "Speaks articles, study notes, messages or typed phrases aloud at a customizable pace.",
    howItWorks:
      "Text normalization expands numbers and abbreviations, then speech synthesis generates audio waveforms locally or via cloud voices.",
    functionalNeeds: [
      "Listening to long texts without eye strain",
      "Dual-modality reading (seeing + hearing words together)",
      "Voicing typed messages for people with speech disabilities",
    ],
    whoFindsUseful: [
      "People with low vision or blindness",
      "People with dyslexia, ADHD or reading fatigue",
      "Literate AAC users who type to speak",
    ],
    mainFeatures: [
      "Adjustable speech rate and voice pitch",
      "Synchronized word or sentence highlighting",
      "Offline voices for privacy and low-connectivity areas",
    ],
    practicalBenefits: [
      "Reduces reading fatigue and supports comprehension",
      "Works across browsers, e-readers and AccessBridge AI assistants",
    ],
    limitations: [
      "May mispronounce proper nouns, technical terms or mixed-language sentences",
      "Requires headphones in shared spaces for privacy",
    ],
    typesAndVariations: [
      "OS built-in Speak Selection / Read Aloud tools",
      "Browser reading extensions and e-book narrators",
      "AAC text-to-speech communication apps",
    ],
    trainingMaintenance: "Download offline voices in settings for reliable use without internet.",
    compatibility: "Built into modern browsers (Web Speech API), Windows, macOS, Android and iOS.",
    accessAffordability: "Built-in voices and many readers are free; premium neural voices may have subscription fees.",
    costTier: "free-or-open",
    availabilityNote: "Pre-installed on most phones, tablets and laptops.",
    questionsToAsk: [
      "Are clear voices available in my preferred language?",
      "Can I adjust reading speed and highlight colours?",
    ],
    relatedSlugs: ["reading-assistance-software", "optical-character-recognition-ocr", "speech-generating-devices"],
    referenceIds: ["ref_who_at", "ref_wcag22"],
    diagramKind: "workflow",
    mediaAlt: "Diagram of text input flowing through speech synthesis to audio playback with word highlighting.",
    mediaCaption: "Text-to-speech pairs audio output with optional visual highlighting.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "smart-glasses-and-visual-assistance",
    name: "Smart Glasses & Visual Assistance Tools",
    shortDefinition:
      "Wearable camera glasses or smartphone visual assistants that describe scenes, read text or connect with live human volunteers.",
    primaryCategory: "vision",
    categories: ["vision"],
    techType: "advanced",
    whatItDoes:
      "Captures images or video from eye-level frames or a phone camera to identify objects, currency, signs or connect to remote visual interpreters.",
    howItWorks:
      "On-device or cloud computer vision analyzes frames and speaks concise descriptions, or streams encrypted video to a trained agent or volunteer.",
    functionalNeeds: [
      "Hands-free reading of signs and labels while moving",
      "Identifying products, colours and surroundings",
    ],
    whoFindsUseful: [
      "People with blindness or low vision seeking hands-free scene or text cues",
    ],
    mainFeatures: [
      "Point-and-read text recognition",
      "Audio cues via open-ear speakers or bone conduction",
      "Optional live human visual assistance",
    ],
    practicalBenefits: [
      "Frees hands when carrying bags or holding a white cane",
      "Combines AI speed with human fallback for complex tasks",
    ],
    limitations: [
      "AI descriptions can make mistakes—never rely on AI vision alone for traffic or safety-critical decisions",
      "Battery life, connectivity dependence and high device cost",
    ],
    typesAndVariations: [
      "Dedicated wearable smart glasses with built-in OCR/AI",
      "Smartphone AI & live-volunteer visual assistance apps",
    ],
    trainingMaintenance:
      "Keep lenses clean, monitor battery level and learn privacy etiquette when wearing cameras in public or workplaces.",
    compatibility: "Usually pairs with iOS or Android companion apps.",
    accessAffordability:
      "Smartphone apps are often free; dedicated smart glasses are high-cost.",
    costTier: "high-cost-or-funded",
    availabilityNote: "Mobile visual apps are widely available; dedicated hardware varies by region.",
    questionsToAsk: [
      "Does the device work offline when mobile data drops?",
      "How does it handle privacy of bystanders and sensitive documents?",
    ],
    relatedSlugs: ["optical-character-recognition-ocr", "white-canes-and-electronic-navigation"],
    referenceIds: ["ref_who_global_report", "ref_who_at"],
    diagramKind: "workflow",
    mediaAlt: "Diagram of wearable camera capturing scene context and delivering audio via open-ear speakers.",
    mediaCaption: "Smart glasses deliver spoken cues without blocking ambient environmental sounds.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "white-canes-and-electronic-navigation",
    name: "White Canes & Electronic Navigation Aids",
    shortDefinition:
      "Tactile mobility canes—sometimes paired with ultrasonic obstacle sensors or GPS audio apps—for safe independent travel.",
    primaryCategory: "vision",
    categories: ["vision", "mobility"],
    techType: "non-electronic",
    whatItDoes:
      "Detects drop-offs, stairs, curbs and ground-level obstacles ahead of the user's stride and signals white-cane use to drivers and pedestrians.",
    howItWorks:
      "Sweeping the cane tip transmits surface texture and edge changes to the hand; optional ultrasonic attachments vibrate when upper-body obstacles enter range.",
    functionalNeeds: [
      "Safe outdoor and indoor independent orientation and mobility",
      "Detecting stairs, kerbs, puddles and overhanging hazards",
    ],
    whoFindsUseful: [
      "People who are blind or have low vision (including night blindness or tunnel vision)",
    ],
    mainFeatures: [
      "Rigid or folding lightweight shafts with specialized rolling or pencil tips",
      "Reflective tape for night visibility",
      "Optional smart-cane ultrasonic vibration modules or audio GPS apps",
    ],
    practicalBenefits: [
      "Standard white canes are reliable, affordable, battery-free and universally recognized",
      "Electronic add-ons add head/chest-level obstacle awareness",
    ],
    limitations: [
      "Requires formal Orientation & Mobility (O&M) training for safe technique",
      "Standard canes do not detect overhanging branches above waist height without electronic sensors",
    ],
    typesAndVariations: [
      "Long identification and mobility canes (rigid or folding)",
      "Support canes with white visibility finish",
      "Ultrasonic smart canes (e.g., India-developed SmartCane) and accessible GPS apps",
    ],
    trainingMaintenance:
      "Work with an Orientation & Mobility instructor to size cane length properly; replace worn tips regularly.",
    compatibility: "Electronic smart-cane modules charge via USB and may pair with smartphone navigation apps.",
    accessAffordability:
      "Standard white canes and subsidized smart canes are available in India via ALIMCO, ADIP Scheme camps and blind welfare associations.",
    costTier: "low-cost",
    availabilityNote: "Widely available across India through ALIMCO, NIEPVD and disability organizations.",
    questionsToAsk: [
      "What cane length and tip style match my stride and local pavements?",
      "Where can I receive Orientation & Mobility training nearby?",
    ],
    relatedSlugs: ["smart-glasses-and-visual-assistance", "walkers-and-mobility-aids"],
    referenceIds: ["ref_who_global_report", "ref_alimco", "ref_adip_arjun"],
    diagramKind: "cane-sensing",
    mediaAlt: "Illustration showing ground tactile sweep of a white cane alongside upper-body ultrasonic range.",
    mediaCaption: "A long cane reads ground-level hazards; optional ultrasonic modules detect chest-height obstacles.",
    mediaUrl: "",
    featured: true,
  },

  // ========================== B. HEARING ASSISTANCE ==========================
  {
    slug: "hearing-aids",
    name: "Hearing Aids",
    shortDefinition:
      "Electronic devices worn in or behind the ear that amplify and shape sound frequencies to match an individual's hearing profile.",
    primaryCategory: "hearing",
    categories: ["hearing"],
    techType: "digital",
    whatItDoes:
      "Captures sound through microphones, selectively amplifies speech frequencies based on an audiogram, and delivers clearer sound into the ear canal.",
    howItWorks:
      "Digital signal processors suppress steady background noise, focus directional microphones toward speakers and amplify specific frequency bands without over-amplifying loud noises.",
    functionalNeeds: [
      "Following conversations in quiet and moderately noisy settings",
      "Hearing alarms, speech and environmental cues",
    ],
    whoFindsUseful: [
      "People with mild, moderate, severe or some profound sensorineural or conductive hearing loss",
    ],
    mainFeatures: [
      "Custom audiologist programming and multiple environment profiles",
      "Telecoil (T-coil) support for public hearing loops",
      "Bluetooth audio streaming on modern digital models",
    ],
    practicalBenefits: [
      "Improves access to spoken conversation and reduces listening fatigue",
      "Non-surgical and adjustable as hearing needs evolve",
    ],
    limitations: [
      "Does not restore 'normal' biological hearing; noisy reverberant rooms remain challenging",
      "Requires ear moulds/domes, batteries or daily charging and periodic audiologist tuning",
    ],
    typesAndVariations: [
      "Behind-the-Ear (BTE)",
      "Receiver-in-Canal (RIC)",
      "In-the-Ear (ITE) / Completely-in-Canal (CIC)",
    ],
    trainingMaintenance:
      "Get an audiological assessment before fitting; keep ear moulds dry and free of wax; expect an adaptation period of several weeks.",
    compatibility: "Telecoil models work with room hearing loops; Bluetooth models pair with phones and TV streamers.",
    accessAffordability:
      "Digital programmable BTE hearing aids are covered under India's ADIP Scheme through ALIMCO and AYJNISHD/CRCs for eligible applicants.",
    costTier: "moderate",
    availabilityNote: "Available through audiology clinics and subsidized government camps under ADIP.",
    questionsToAsk: [
      "Does this model include a telecoil (T-coil) for public listening loops?",
      "What warranty, battery/charger and local audiologist follow-up are included?",
    ],
    relatedSlugs: ["assistive-listening-systems", "cochlear-implants", "live-captioning-systems"],
    referenceIds: ["ref_who_global_report", "ref_adip_arjun", "ref_alimco"],
    diagramKind: "hearing-aid-path",
    mediaAlt: "Diagram showing microphone pickup, digital frequency shaping, and amplified delivery into the ear canal.",
    mediaCaption: "Digital hearing aids filter noise and shape amplification around an individual audiogram.",
    mediaUrl: "",
    featured: true,
  },
  {
    slug: "cochlear-implants",
    name: "Cochlear Implants",
    shortDefinition:
      "Surgically implanted electronic medical devices that bypass damaged inner-ear hair cells to directly stimulate the auditory nerve.",
    primaryCategory: "hearing",
    categories: ["hearing"],
    techType: "advanced",
    whatItDoes:
      "Provides access to sound signals for people with severe-to-profound sensorineural deafness who gain limited benefit from conventional hearing aids.",
    howItWorks:
      "An external sound processor behind the ear converts sound into digital signals, transmits them across the skin via a magnetic coil to an internal implant, and stimulates electrodes inside the cochlea.",
    functionalNeeds: [
      "Perceiving environmental sounds and speech cues via auditory nerve stimulation",
    ],
    whoFindsUseful: [
      "Children and adults with severe-to-profound sensorineural hearing loss evaluated as surgical candidates by an ENT and audiology team",
    ],
    mainFeatures: [
      "External sound processor + surgically placed internal receiver/electrode array",
      "Custom 'mapping' sessions with a specialized audiologist",
      "Direct wireless streaming accessories on modern processors",
    ],
    practicalBenefits: [
      "Can provide auditory perception when acoustic amplification alone is insufficient",
    ],
    limitations: [
      "It is a surgical medical intervention—not an instant cure—and outcomes vary greatly between individuals",
      "Requires long-term speech-language therapy/auditory rehabilitation, processor maintenance and battery/part replacements",
      "Some Deaf community members prefer sign language and cultural identity over surgery—choices belong strictly to the individual/family with informed medical guidance",
    ],
    typesAndVariations: [
      "Behind-the-ear processors and off-the-ear single-unit processors",
      "Unilateral or bilateral configurations",
    ],
    trainingMaintenance:
      "Requires post-surgery switch-on, repeated audiological mapping, and ongoing auditory-verbal or bilingual rehabilitation.",
    compatibility: "Check MRI safety conditions (magnet strength rules) and wireless accessory compatibility.",
    accessAffordability:
      "High surgical and processor cost; in India, eligible young children may qualify for funded cochlear implant surgery and therapy under the ADIP Scheme (subject to official DEPwD age and income norms).",
    costTier: "high-cost-or-funded",
    availabilityNote: "Provided through specialized ENT hospitals and empanelled ADIP centres in India.",
    questionsToAsk: [
      "What post-surgical rehabilitation and processor spare-part costs apply after initial funding?",
      "Are sign language and visual communication supports also being offered alongside auditory therapy?",
    ],
    relatedSlugs: ["hearing-aids", "indian-sign-language-resources", "live-captioning-systems"],
    referenceIds: ["ref_who_global_report", "ref_depwd", "ref_adip_arjun"],
    diagramKind: "workflow",
    mediaAlt: "Diagram illustrating external sound processor transmitting signals to an internal cochlear electrode array.",
    mediaCaption: "Cochlear implants stimulate the auditory nerve directly and require ongoing mapping and therapy.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "live-captioning-systems",
    name: "Live Captioning Systems",
    shortDefinition:
      "Real-time text displays—automated or human-transcribed (CART)—showing spoken dialogue as captions during meetings, classes and calls.",
    primaryCategory: "hearing",
    categories: ["hearing", "cognitive"],
    techType: "digital",
    whatItDoes:
      "Turns live speech in classrooms, video calls, webinars or public events into readable captions on a screen.",
    howItWorks:
      "Either a trained human captioner (CART) types verbatim speech at high speed, or automatic speech recognition (ASR) streams text from microphone audio.",
    functionalNeeds: [
      "Following lectures, meetings and video calls without missing spoken detail",
      "Supporting comprehension in noisy rooms or unfamiliar accents",
    ],
    whoFindsUseful: [
      "Deaf and hard-of-hearing people",
      "Non-native language learners and people with auditory processing differences",
    ],
    mainFeatures: [
      "Speaker identification and punctuation (especially in human CART)",
      "Customizable caption font size and contrast",
      "Exportable transcripts for later study",
    ],
    practicalBenefits: [
      "Makes group discussions and online events immediately inclusive",
      "Benefits every participant when audio is unclear",
    ],
    limitations: [
      "Automated captions struggle with technical jargon, overlapping speakers, Indian accents and background noise",
      "Human CART requires booking in advance and carries service fees",
    ],
    typesAndVariations: [
      "Human CART (Communication Access Real-Time Translation)",
      "Built-in video-call live captions and browser/OS live caption tools",
    ],
    trainingMaintenance:
      "Use clean close-talk microphones for speakers so accuracy stays high; verify critical terms manually.",
    compatibility: "Built into major video-conferencing apps, Chrome, Windows, Android and iOS.",
    accessAffordability: "Built-in ASR captions are free; professional human CART is billed per hour.",
    costTier: "free-or-open",
    availabilityNote: "Automated live captions are built into modern browsers, phones and video-call platforms.",
    questionsToAsk: [
      "For high-stakes classes or legal/medical settings, can we book human CART instead of relying solely on auto-captions?",
    ],
    relatedSlugs: ["speech-to-text-applications", "assistive-listening-systems"],
    referenceIds: ["ref_wcag22", "ref_un_comms"],
    diagramKind: "workflow",
    mediaAlt: "Diagram of speaker microphone audio routed to real-time captions on screen.",
    mediaCaption: "Close microphones dramatically improve real-time caption accuracy.",
    mediaUrl: "",
    featured: true,
  },
  {
    slug: "speech-to-text-applications",
    name: "Speech-to-Text (STT) Applications",
    shortDefinition:
      "Software that converts spoken words—live or recorded—into written text for reading, note-taking or voice typing.",
    primaryCategory: "hearing",
    categories: ["hearing", "cognitive", "mobility"],
    techType: "digital",
    whatItDoes:
      "Transcribes speech into readable notes or types into text boxes by voice.",
    howItWorks:
      "Acoustic and language models segment microphone or audio-file waveforms into words and punctuation.",
    functionalNeeds: [
      "Transcribing one-on-one conversations or recorded lectures",
      "Hands-free writing for users with motor fatigue or typing difficulty",
    ],
    whoFindsUseful: [
      "Deaf and hard-of-hearing individuals in daily conversations",
      "People with upper-limb mobility disabilities or repetitive strain",
      "Students with dysgraphia or cognitive fatigue",
    ],
    mainFeatures: [
      "Live conversation transcription screens",
      "Audio file upload and exportable transcripts",
      "Voice dictation commands for editing text",
    ],
    practicalBenefits: [
      "Reduces physical typing strain and captures spoken lessons accurately",
      "Works on everyday smartphones and laptops",
    ],
    limitations: [
      "Accuracy drops in noisy rooms or with uncommon names",
      "Cloud transcription raises privacy considerations for confidential audio",
    ],
    typesAndVariations: [
      "Live transcription apps for phones",
      "Built-in OS voice typing",
      "Offline/local speech recognition tools",
    ],
    trainingMaintenance:
      "Speak clearly near a quiet microphone; always proofread dictated emails or notes.",
    compatibility: "Available across Android, iOS, Windows, macOS and AccessBridge Hearing Assistant.",
    accessAffordability: "Built-in OS dictation and basic mobile live-transcribe apps are free.",
    costTier: "free-or-open",
    availabilityNote: "Pre-installed or freely downloadable on mainstream smartphones and computers.",
    questionsToAsk: [
      "Does it support the languages and mixed vocabulary I speak?",
      "Is audio processed on-device or sent to a remote server?",
    ],
    relatedSlugs: ["live-captioning-systems", "learning-support-applications"],
    referenceIds: ["ref_who_global_report", "ref_wcag22"],
    diagramKind: "workflow",
    mediaAlt: "Diagram showing speech audio input converted into editable transcript text.",
    mediaCaption: "Speech-to-text supports both deaf/hard-of-hearing readers and hands-free writers.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "assistive-listening-systems",
    name: "Assistive Listening Systems",
    shortDefinition:
      "Room-wide or personal wireless systems that send a speaker's voice directly to a listener's hearing aid or headset, cutting distance and echo.",
    primaryCategory: "hearing",
    categories: ["hearing"],
    techType: "digital",
    whatItDoes:
      "Bridges the distance between a teacher, counter clerk or stage microphone and a listener's ear in noisy spaces.",
    howItWorks:
      "A microphone near the speaker transmits audio via an induction magnetic loop (T-coil), FM/DM radio, infrared light or Auracast Bluetooth broadcast straight to receivers.",
    functionalNeeds: [
      "Hearing clearly in classrooms, auditoriums, railway counters and places of worship",
    ],
    whoFindsUseful: [
      "Hearing aid and cochlear implant users",
      "People with mild-to-moderate hearing loss using personal headsets",
    ],
    mainFeatures: [
      "Induction hearing loops (require no extra receiver if the user has a T-coil)",
      "Portable FM/DM remote microphones clipped to a teacher or companion",
      "Public counter loops at service desks",
    ],
    practicalBenefits: [
      "Dramatically improves signal-to-noise ratio in echoing halls and busy counters",
    ],
    limitations: [
      "Requires venues to install and maintain the transmitter properly",
      "Personal FM/DM systems must match the user's hearing aid brand or neck-loop",
    ],
    typesAndVariations: [
      "Hearing (induction) loops",
      "FM / Digital Modulation (DM) personal systems",
      "Infrared and Bluetooth Auracast broadcast systems",
    ],
    trainingMaintenance: "Check venue loop signage; keep personal remote microphones charged.",
    compatibility: "Hearing loops work universally with any hearing aid/CI switched to T-coil mode.",
    accessAffordability: "Venue loops are free for visitors; personal FM/DM kits are moderate-to-high cost.",
    costTier: "moderate",
    availabilityNote: "Recommended in accessible public building standards under Accessible India Campaign.",
    questionsToAsk: [
      "Does my classroom or office have a working hearing loop or compatible FM/DM transmitter?",
    ],
    relatedSlugs: ["hearing-aids", "live-captioning-systems"],
    referenceIds: ["ref_who_global_report", "ref_sugamya"],
    diagramKind: "workflow",
    mediaAlt: "Diagram showing a speaker microphone transmitting wirelessly across a room directly to a T-coil hearing aid.",
    mediaCaption: "Assistive listening systems bypass room echo and background noise.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "visual-and-vibrating-alerts",
    name: "Visual & Vibrating Alert Systems",
    shortDefinition:
      "Devices that convert doorbells, fire alarms, baby monitors, timers and wake-up alarms into flashing lights or physical vibrations.",
    primaryCategory: "hearing",
    categories: ["hearing", "daily-life"],
    techType: "low-tech",
    whatItDoes:
      "Ensures critical household and emergency signals are noticed immediately without relying on sound.",
    howItWorks:
      "Acoustic sensors or wired/wireless transmitters trigger high-brightness strobe lights, vibrating bed shakers or smartwatch wrist pulses.",
    functionalNeeds: [
      "Waking up reliably on time",
      "Noticing smoke/fire alarms, doorbells and incoming calls",
    ],
    whoFindsUseful: [
      "Deaf and hard-of-hearing people, especially when sleeping or with hearing aids removed",
    ],
    mainFeatures: [
      "Under-pillow vibrating alarm pucks",
      "Strobe smoke/CO detectors",
      "Smartphone flash alerts and wearable vibration notifications",
    ],
    practicalBenefits: [
      "Essential home safety and independent living support",
      "Simple setup with no complex learning curve",
    ],
    limitations: [
      "Strobe lights must stay within safe flash-rate bounds to avoid triggering photosensitive seizures",
      "Battery-backed units are vital during power cuts",
    ],
    typesAndVariations: [
      "Vibrating alarm clocks",
      "Multi-sensor home alerting kits (doorbell, phone, smoke)",
      "Phone accessibility flash/vibration alerts",
    ],
    trainingMaintenance: "Test smoke-alarm strobes and backup batteries monthly.",
    compatibility: "Standalone units need no internet; smart home alerts integrate with phones/watches.",
    accessAffordability: "Phone flash/haptic alerts are free; dedicated vibrating alarms are low-to-moderate cost.",
    costTier: "low-cost",
    availabilityNote: "Available online, in electronics stores and via disability aid suppliers.",
    questionsToAsk: [
      "Does the smoke/alarm unit have battery backup for power outages?",
    ],
    relatedSlugs: ["smart-home-controls", "hearing-aids"],
    referenceIds: ["ref_who_global_report", "ref_wcag22"],
    diagramKind: "workflow",
    mediaAlt: "Diagram of doorbell and smoke sensors triggering a flashing lamp and pillow shaker.",
    mediaCaption: "Alert systems translate sound cues into visible light and tactile vibration.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "indian-sign-language-resources",
    name: "Indian Sign Language (ISL) Learning Resources",
    shortDefinition:
      "Official sign-language video dictionaries, curricula and interpreter resources supporting natural visual communication in India.",
    primaryCategory: "hearing",
    categories: ["hearing", "communication"],
    techType: "digital",
    whatItDoes:
      "Provides standardized Indian Sign Language vocabulary, bilingual learning materials and certified training pathways for deaf learners, families and educators.",
    howItWorks:
      "Curated video lexicons and structured courses demonstrate handshapes, movement, facial grammar and contextual usage in ISL.",
    functionalNeeds: [
      "Early language acquisition for deaf children and their hearing families",
      "Building inclusive schools, workplaces and public services",
    ],
    whoFindsUseful: [
      "Deaf individuals and families of deaf children",
      "Teachers, interpreters, healthcare staff and peers",
    ],
    mainFeatures: [
      "ISLRTC digital ISL dictionary (10,000+ terms across academic and daily domains)",
      "NCERT-aligned ISL educational videos",
      "Diploma programmes for ISL interpreters and teachers",
    ],
    practicalBenefits: [
      "Supports full linguistic access and reduces communication isolation",
      "Free official digital dictionaries lower barriers for families and schools",
    ],
    limitations: [
      "Automated sign-recognition avatars remain experimental and cannot replace fluent human ISL or qualified interpreters",
      "Regional variations exist alongside standardized dictionaries",
    ],
    typesAndVariations: [
      "Video dictionaries and mobile apps (ISLRTC)",
      "Sign-supported textbooks and captioned ISL media",
      "Certified human ISL interpretation services",
    ],
    trainingMaintenance: "Learn directly from Deaf instructors and official ISLRTC materials where possible.",
    compatibility: "Accessible via standard web browsers and mobile devices.",
    accessAffordability: "ISLRTC online dictionaries and educational videos are free public resources.",
    costTier: "free-or-open",
    availabilityNote: "Available free via islrtc.nic.in and linked DEPwD platforms.",
    questionsToAsk: [
      "Are we pairing captioned materials with qualified ISL interpreters for live classes and public events?",
    ],
    relatedSlugs: ["live-captioning-systems", "cochlear-implants"],
    referenceIds: ["ref_islrtc", "ref_rpwd_2016", "ref_un_comms"],
    diagramKind: "workflow",
    mediaAlt: "Diagram linking ISLRTC sign dictionary videos, Deaf educators, and bilingual classrooms.",
    mediaCaption: "Indian Sign Language is a complete visual language with its own grammar.",
    mediaUrl: "",
    featured: true,
  },

  // ========================== C. MOBILITY ASSISTANCE ==========================
  {
    slug: "manual-wheelchairs",
    name: "Manual Wheelchairs",
    shortDefinition:
      "Self-propelled or attendant-pushed wheeled mobility chairs tailored to a user's posture, measurements and daily terrain.",
    primaryCategory: "mobility",
    categories: ["mobility"],
    techType: "non-electronic",
    whatItDoes:
      "Provides seated mobility, postural support and energy-efficient movement indoors and outdoors.",
    howItWorks:
      "Large rear push-rims allow independent propulsion (or rear handles for attendant pushing), supported by pressure-relieving cushions and adjustable axles.",
    functionalNeeds: [
      "Independent mobility for people who cannot walk or tire rapidly",
      "Postural alignment and pressure-injury prevention",
    ],
    whoFindsUseful: [
      "People with spinal cord injury, cerebral palsy, neuromuscular conditions, lower-limb loss or temporary injury",
    ],
    mainFeatures: [
      "Folding or rigid lightweight frames",
      "Adjustable backrest, footrests and centre of gravity",
      "Pressure-relieving seat cushions",
    ],
    practicalBenefits: [
      "No battery dependence, portable in vehicles and simpler to repair",
      "Active custom-fit wheelchairs preserve shoulder health",
    ],
    limitations: [
      "Steep ramps, stairs, unpaved roads and long distances require high upper-body effort or accessible infrastructure",
      "Poorly fitted 'one-size' chairs can cause pressure sores and shoulder pain",
    ],
    typesAndVariations: [
      "Active/rigid lightweight wheelchairs",
      "Standard folding wheelchairs",
      "Rough-terrain / outdoor and sports wheelchairs",
    ],
    trainingMaintenance:
      "WHO recommends a clinical assessment and fitting; check tyre pressure, brakes and cushion condition weekly.",
    compatibility: "Requires minimum doorway/corridor clearances and gentle ramp slopes (typically 1:12 or gentler per accessibility standards).",
    accessAffordability:
      "Standard and motorized/tricycle mobility aids are distributed via ALIMCO and ADIP camps for eligible Indian citizens.",
    costTier: "moderate",
    availabilityNote: "Available via hospitals, rehabilitation suppliers and ADIP/ALIMCO distribution.",
    questionsToAsk: [
      "Has a physiotherapist or occupational therapist measured seat width, depth and cushion needs?",
      "Does the chair fold or fit into my daily transport?",
    ],
    relatedSlugs: ["powered-wheelchairs", "accessible-ramps-and-mobility-equipment", "adaptive-mobility-technologies"],
    referenceIds: ["ref_who_global_report", "ref_who_at", "ref_alimco", "ref_adip_arjun"],
    diagramKind: "workflow",
    mediaAlt: "Diagram highlighting ergonomic seat cushion, axle position, push-rims and anti-tip wheels on a manual wheelchair.",
    mediaCaption: "Proper seat measurements and pressure-relief cushions are central to safe wheelchair use.",
    mediaUrl: "",
    featured: true,
  },
  {
    slug: "powered-wheelchairs",
    name: "Powered Wheelchairs",
    shortDefinition:
      "Battery-powered wheelchairs controlled via joystick, head array, sip-and-puff or switches for effortless mobility.",
    primaryCategory: "mobility",
    categories: ["mobility"],
    techType: "advanced",
    whatItDoes:
      "Enables independent mobility over longer distances and slopes without requiring upper-body propulsion.",
    howItWorks:
      "Rechargeable batteries drive electric motors on the wheels; an electronic controller translates joystick or alternative-switch input into speed and steering.",
    functionalNeeds: [
      "Independent travel when manual propulsion causes fatigue, pain or isn't feasible",
      "Powered tilt/recline for pressure relief and breathing comfort",
    ],
    whoFindsUseful: [
      "People with high spinal cord injury, muscular dystrophy, severe arthritis, cardiopulmonary conditions or cerebral palsy",
    ],
    mainFeatures: [
      "Programmable joystick or alternative drive controls (chin, head, switch)",
      "Optional power tilt, recline and seat elevation",
      "Indoor compact turning radius or outdoor suspension",
    ],
    practicalBenefits: [
      "Preserves energy for work, study and social life",
      "Enables independent mobility even with minimal hand strength",
    ],
    limitations: [
      "Heavy weight (harder to lift into ordinary cars/rickshaws)",
      "Battery charging, electronics maintenance and wet-weather protection required",
    ],
    typesAndVariations: [
      "Folding travel power chairs",
      "Mid-wheel, rear-wheel and front-wheel drive indoor/outdoor chairs",
      "Complex rehab power chairs with specialized seating",
    ],
    trainingMaintenance:
      "Charge batteries daily as directed; verify local service support for motors, controllers and batteries.",
    compatibility: "Needs lifts, ramps or accessible low-floor buses/trains for transit.",
    accessAffordability:
      "High cost; motorized tricycles/wheelchairs for eligible persons with severe locomotor disability are included in ADIP/DEPwD schemes (subject to latest official guidelines).",
    costTier: "high-cost-or-funded",
    availabilityNote: "Available through rehab equipment dealers and government ADIP schemes where eligible.",
    questionsToAsk: [
      "What is the real-world battery range on local roads?",
      "Who services the controller and battery locally?",
    ],
    relatedSlugs: ["manual-wheelchairs", "switch-access-technology", "accessible-ramps-and-mobility-equipment"],
    referenceIds: ["ref_who_global_report", "ref_adip_arjun", "ref_alimco"],
    diagramKind: "workflow",
    mediaAlt: "Diagram showing input controller (joystick/head switch) driving battery and dual wheel motors.",
    mediaCaption: "Alternative drive inputs allow powered wheelchairs to adapt to each user's movement.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "walkers-and-mobility-aids",
    name: "Walkers, Crutches & Walking Aids",
    shortDefinition:
      "Non-electronic support frames, rollators, crutches and walking sticks that improve balance and reduce weight on legs.",
    primaryCategory: "mobility",
    categories: ["mobility"],
    techType: "non-electronic",
    whatItDoes:
      "Widens the base of support and transfers part of body weight through the arms during standing and walking.",
    howItWorks:
      "Adjustable aluminium or steel frames distribute load safely through ergonomic handgrips and non-slip rubber ferrules or locking wheels.",
    functionalNeeds: [
      "Balance stability and fall prevention",
      "Post-surgery recovery or partial weight-bearing support",
    ],
    whoFindsUseful: [
      "Older adults, people recovering from injury, and people with mild-to-moderate gait or balance impairments",
    ],
    mainFeatures: [
      "Height-adjustable legs",
      "Rollators include hand brakes, seat and storage basket",
      "Folding mechanisms for travel",
    ],
    practicalBenefits: [
      "Affordable, lightweight and requires no power",
      "Supports active walking rather than full seated transport when appropriate",
    ],
    limitations: [
      "Requires sufficient arm/grip strength and relatively even surfaces",
      "Wrong height settings can cause back or wrist pain",
    ],
    typesAndVariations: [
      "Standard pick-up walkers and two-wheel walkers",
      "Four-wheel rollators with seat and brakes",
      "Elbow (forearm) crutches, axillary crutches and quad canes",
    ],
    trainingMaintenance:
      "Have a therapist set handle height (typically wrist-crease level); replace worn rubber tips immediately before they slip.",
    compatibility: "No technical dependencies; verify doorway widths for wide rollators.",
    accessAffordability: "Low to moderate cost; basic walking sticks, crutches and walkers are supplied via ALIMCO/ADIP.",
    costTier: "low-cost",
    availabilityNote: "Widely stocked at pharmacies, medical stores and ALIMCO centres.",
    questionsToAsk: [
      "Do I need a static frame for stability or a wheeled rollator with brakes for endurance?",
    ],
    relatedSlugs: ["manual-wheelchairs", "orthotic-devices"],
    referenceIds: ["ref_who_global_report", "ref_alimco"],
    diagramKind: "workflow",
    mediaAlt: "Diagram comparing static walking frame, wheeled rollator and forearm crutches.",
    mediaCaption: "Different walking aids trade stability, speed and upper-body support.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "prosthetic-limbs",
    name: "Prosthetic Limbs",
    shortDefinition:
      "Custom-fitted artificial limbs that replace missing upper or lower extremities to restore function, balance or reach.",
    primaryCategory: "mobility",
    categories: ["mobility", "daily-life"],
    techType: "non-electronic",
    whatItDoes:
      "Replaces the structural and functional role of an amputated arm, hand, leg or foot.",
    howItWorks:
      "A custom-moulded socket interfaces comfortably with the residual limb, connecting to mechanical, hydraulic or microprocessor joints and terminal feet or hands.",
    functionalNeeds: [
      "Standing, walking and weight-bearing (lower-limb prostheses)",
      "Grasping, stabilizing and daily tasks (upper-limb prostheses)",
    ],
    whoFindsUseful: [
      "People with congenital limb differences or limb amputations",
    ],
    mainFeatures: [
      "Custom socket fit and suspension liner",
      "Body-powered, passive or myoelectric upper-limb options",
      "Energy-storing feet or microprocessor knees where clinically suited",
    ],
    practicalBenefits: [
      "Supports independent walking, employment and daily self-care",
    ],
    limitations: [
      "Residual limb volume changes require socket adjustments over time",
      "Myoelectric/microprocessor prostheses are costly and require charging/maintenance",
    ],
    typesAndVariations: [
      "Mechanical / body-powered prostheses",
      "Cosmetic / passive prostheses",
      "Myoelectric and microprocessor-controlled limbs",
    ],
    trainingMaintenance:
      "Must be fitted by a certified prosthetist and paired with gait/occupational training; inspect skin daily for rubbing.",
    compatibility: "Microprocessor/myoelectric models require battery charging and periodic clinic servicing.",
    accessAffordability:
      "Basic and modular prostheses are provided in India through ALIMCO, NILD, SVNIRTAR and ADIP Scheme partners.",
    costTier: "high-cost-or-funded",
    availabilityNote: "Available through prosthetics clinics, National Institutes (NILD) and ALIMCO limb-fitting centres.",
    questionsToAsk: [
      "Does the clinic include gait/task training and socket follow-up adjustments?",
    ],
    relatedSlugs: ["orthotic-devices", "walkers-and-mobility-aids"],
    referenceIds: ["ref_who_global_report", "ref_alimco", "ref_adip_arjun"],
    diagramKind: "workflow",
    mediaAlt: "Diagram of a lower-limb prosthesis showing custom socket, pylon and shock-absorbing foot.",
    mediaCaption: "Socket comfort and alignment determine how well any prosthesis functions.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "orthotic-devices",
    name: "Orthotic Devices (Braces & Splints)",
    shortDefinition:
      "External braces, splints and supports worn on the body to align joints, support weak muscles or prevent contractures.",
    primaryCategory: "mobility",
    categories: ["mobility"],
    techType: "non-electronic",
    whatItDoes:
      "Stabilizes or guides movement of the foot, ankle, knee, spine, wrist or hand.",
    howItWorks:
      "Rigid or semi-flexible shells and straps apply controlled biomechanical forces to keep joints in functional alignment during standing, walking or resting.",
    functionalNeeds: [
      "Managing foot drop, joint instability or muscle weakness",
      "Supporting posture and reducing pain during movement",
    ],
    whoFindsUseful: [
      "People with cerebral palsy, post-polio paralysis, stroke recovery, spina bifida or musculoskeletal injuries",
    ],
    mainFeatures: [
      "Prefabricated or custom-moulded thermoplastic/carbon-fibre builds",
      "Hinged or solid joint designs",
      "Washable straps and padding",
    ],
    practicalBenefits: [
      "Improves walking safety and energy efficiency without surgery",
    ],
    limitations: [
      "Poor fit can cause skin breakdown or blisters; growing children need frequent re-sizing",
      "Footwear must accommodate ankle-foot orthoses",
    ],
    typesAndVariations: [
      "Ankle-Foot Orthoses (AFO)",
      "Knee-Ankle-Foot Orthoses (KAFO)",
      "Wrist-hand splints and spinal braces",
    ],
    trainingMaintenance:
      "Check skin after removing the brace for red marks lasting >20 minutes; clean padding regularly.",
    compatibility: "Choose shoes with removable insoles and wide openings for AFOs.",
    accessAffordability: "Low to moderate cost; calipers and braces are supported under ALIMCO/ADIP programmes.",
    costTier: "low-cost",
    availabilityNote: "Provided via orthotists, rehabilitation hospitals and ALIMCO centres.",
    questionsToAsk: [
      "Is custom moulding recommended over an off-the-shelf brace for my alignment?",
    ],
    relatedSlugs: ["prosthetic-limbs", "walkers-and-mobility-aids"],
    referenceIds: ["ref_who_global_report", "ref_alimco"],
    diagramKind: "workflow",
    mediaAlt: "Diagram of an Ankle-Foot Orthosis supporting ankle alignment during walking.",
    mediaCaption: "Orthoses stabilize joints and assist safer, more efficient movement.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "accessible-ramps-and-mobility-equipment",
    name: "Accessible Ramps & Mobility Equipment",
    shortDefinition:
      "Structural and portable access equipment—ramps, handrails, grab bars and transfer boards—that remove step and height barriers.",
    primaryCategory: "mobility",
    categories: ["mobility", "daily-life"],
    techType: "non-electronic",
    whatItDoes:
      "Provides safe step-free transitions across thresholds, stairs, vehicles and bathrooms.",
    howItWorks:
      "Gradual inclined surfaces, high-friction treads and wall-anchored rails reduce vertical step effort and slip risk.",
    functionalNeeds: [
      "Entering buildings, classrooms, clinics and vehicles safely",
      "Safe transfers between wheelchair, bed, toilet and car seat",
    ],
    whoFindsUseful: [
      "Wheelchair and walker users, older adults, parents with strollers and delivery workers",
    ],
    mainFeatures: [
      "Permanent gentle-gradient ramps with edge protection and handrails",
      "Portable folding threshold and vehicle ramps",
      "Non-slip surfaces and bathroom grab bars",
    ],
    practicalBenefits: [
      "Demonstrates universal design: removes environmental barriers for everyone",
      "Zero power or software dependencies",
    ],
    limitations: [
      "Steep makeshift ramps (>1:12 slope) are hazardous and cause tip-overs",
      "Portable ramps require safe storage and secure lip placement",
    ],
    typesAndVariations: [
      "Threshold wedges, folding suitcase ramps and modular metal ramps",
      "Transfer boards, ceiling/mobile hoists and grab rails",
    ],
    trainingMaintenance:
      "Ensure ramps meet safe slope ratios (generally 1:12 or gentler) and inspect surface grip in rainy weather.",
    compatibility: "Match weight rating and width to the wheelchair/scooter plus user weight.",
    accessAffordability: "Threshold wedges are low-cost; structural ramps are covered by institutional accessibility budgets.",
    costTier: "moderate",
    availabilityNote: "Core focus of Accessible India Campaign (Sugamya Bharat Abhiyan) building audits.",
    questionsToAsk: [
      "Is the ramp slope safe for independent manual wheelchair ascent without tipping?",
    ],
    relatedSlugs: ["manual-wheelchairs", "powered-wheelchairs"],
    referenceIds: ["ref_sugamya", "ref_rpwd_2016"],
    diagramKind: "workflow",
    mediaAlt: "Diagram showing a 1:12 gentle ramp gradient with landings and edge curbs.",
    mediaCaption: "Safe ramp design depends on gentle slope, level landings and edge protection.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "adaptive-mobility-technologies",
    name: "Adaptive Mobility & Vehicle Technologies",
    shortDefinition:
      "Modified transport and outdoor mobility solutions including hand-cycles, motorized trikes, hand controls and wheelchair lifts.",
    primaryCategory: "mobility",
    categories: ["mobility"],
    techType: "advanced",
    whatItDoes:
      "Supports long-distance community travel, work commutes and recreation.",
    howItWorks:
      "Adapts steering, braking and propulsion—such as hand-cranked pedals, electric hub attachments clipped to manual wheelchairs, or dashboard hand controls.",
    functionalNeeds: [
      "Commuting to school, college and work",
      "Independent driving or outdoor transit",
    ],
    whoFindsUseful: [
      "People with lower-limb disabilities or paraplegia seeking independent community travel",
    ],
    mainFeatures: [
      "Clip-on electric handbikes for manual wheelchairs",
      "Motorized tricycles (covered under ADIP for eligible adults in India)",
      "Vehicle hand controls and swivel seats",
    ],
    practicalBenefits: [
      "Expands employment and educational reach beyond the immediate neighbourhood",
    ],
    limitations: [
      "Must meet road-safety and local transport registration rules",
      "Battery charging and mechanical servicing needed",
    ],
    typesAndVariations: [
      "Hand-propelled tricycles and clip-on wheelchair power add-ons",
      "Motorized tricycles",
      "Adapted car hand controls and wheelchair-accessible vans",
    ],
    trainingMaintenance: "Practice braking and turning on quiet roads first; follow transport licensing laws.",
    compatibility: "Verify clip-on attachments match your wheelchair frame geometry.",
    accessAffordability:
      "Motorized tricycles are supported under India's ADIP Scheme for eligible persons with severe locomotor disability (subject to official DEPwD norms).",
    costTier: "high-cost-or-funded",
    availabilityNote: "Available through ALIMCO/ADIP and specialized automotive modifiers.",
    questionsToAsk: [
      "Are replacement tyres, brakes and batteries locally available?",
    ],
    relatedSlugs: ["manual-wheelchairs", "powered-wheelchairs"],
    referenceIds: ["ref_adip_arjun", "ref_alimco", "ref_sugamya"],
    diagramKind: "workflow",
    mediaAlt: "Diagram of a clip-on powered front drive converting a manual chair for longer outdoor trips.",
    mediaCaption: "Adaptive mobility add-ons extend outdoor range without replacing an indoor chair.",
    mediaUrl: "",
    featured: false,
  },

  // ================== D. COMMUNICATION & SPEECH ASSISTANCE ==================
  {
    slug: "aac-overview",
    name: "Augmentative and Alternative Communication (AAC)",
    shortDefinition:
      "All methods that supplement or replace spoken speech—ranging from gestures and picture boards to speech-generating computers.",
    primaryCategory: "communication",
    categories: ["communication", "cognitive"],
    techType: "low-tech",
    whatItDoes:
      "Gives people with temporary or lifelong speech challenges reliable ways to express thoughts, ask questions and participate socially.",
    howItWorks:
      "Combines unaided methods (gestures, facial expression, sign) and aided tools (symbol boards, alphabet cards, AAC apps, eye-gaze devices).",
    functionalNeeds: [
      "Expressing needs, opinions, humour and medical symptoms",
      "Participating in classrooms, jobs and relationships",
    ],
    whoFindsUseful: [
      "People with cerebral palsy, autism, apraxia of speech, stroke/aphasia, ALS/MND, or post-surgical voice loss",
    ],
    mainFeatures: [
      "Multimodal toolkit—most AAC users combine low-tech and high-tech methods",
      "Core vocabulary (high-frequency words) + fringe vocabulary (personal topics)",
    ],
    practicalBenefits: [
      "Research shows AAC supports communication and does not prevent natural speech development",
      "Provides a dependable backup when batteries run out",
    ],
    limitations: [
      "Communication partners must wait patiently without finishing sentences unasked",
      "Requires individualized vocabulary setup with a speech-language pathologist (SLP) where possible",
    ],
    typesAndVariations: [
      "Unaided AAC (gestures, signs)",
      "Low-tech aided AAC (communication boards, books)",
      "High-tech aided AAC (apps, SGDs, eye-gaze)",
    ],
    trainingMaintenance:
      "Model AAC use in everyday conversation and always keep a low-tech paper backup handy.",
    compatibility: "High-tech AAC often integrates switch scanning or eye-gaze hardware.",
    accessAffordability: "Paper boards are near-zero cost; software and dedicated SGDs range from free to high-cost.",
    costTier: "free-or-open",
    availabilityNote: "Core concepts apply globally; AccessBridge AI includes a built-in Communication Assistant board.",
    questionsToAsk: [
      "Do I have both a digital voice option and a waterproof low-tech backup board?",
    ],
    relatedSlugs: ["communication-boards", "communication-applications", "speech-generating-devices"],
    referenceIds: ["ref_who_global_report", "ref_who_at"],
    diagramKind: "aac-spectrum",
    mediaAlt: "Diagram illustrating the AAC spectrum from unaided gestures and paper boards to speech-generating devices.",
    mediaCaption: "Effective AAC often combines multiple low-tech and digital tools.",
    mediaUrl: "",
    featured: true,
  },
  {
    slug: "communication-boards",
    name: "Communication Boards",
    shortDefinition:
      "Non-electronic symbol, picture or alphabet grids that users point to, look at or scan with a partner to build messages.",
    primaryCategory: "communication",
    categories: ["communication", "cognitive"],
    techType: "non-electronic",
    whatItDoes:
      "Displays organized words, pictures or letters on paper, laminated cards or rigid boards for direct pointing or partner-assisted scanning.",
    howItWorks:
      "The communicator points with a finger, fist, head pointer or eye gaze—or signals 'yes' while a partner scans rows and items.",
    functionalNeeds: [
      "Reliable communication in hospitals, baths, beaches or power outages",
      "Quick emergency communication",
    ],
    whoFindsUseful: [
      "People with speech disabilities, ICU patients, and anyone needing an instant battery-free AAC tool",
    ],
    mainFeatures: [
      "Customizable symbol + text + local-language layouts",
      "Transparent E-Tran frames for eye-pointing",
      "Laminated waterproof durability",
    ],
    practicalBenefits: [
      "Zero battery/software failure, very low cost and immediately usable",
    ],
    limitations: [
      "Requires the communication partner to look at the board and read aloud",
      "Vocabulary size per page is physically limited compared to digital grids",
    ],
    typesAndVariations: [
      "Single-page core boards",
      "Multi-page communication books",
      "Alphabet and E-Tran eye-gaze boards",
    ],
    trainingMaintenance: "Keep boards updated with meaningful personal words and reprint/laminate as needed.",
    compatibility: "No technical requirements.",
    accessAffordability: "Very low cost; printable templates can be created locally.",
    costTier: "low-cost",
    availabilityNote: "Widely usable in any setting and language.",
    questionsToAsk: [
      "Are key everyday words ('help', 'stop', 'more', 'pain', names) easy to reach immediately?",
    ],
    relatedSlugs: ["aac-overview", "communication-applications", "eye-gaze-communication-systems"],
    referenceIds: ["ref_who_global_report", "ref_who_at"],
    diagramKind: "workflow",
    mediaAlt: "Illustration of a grid communication board organized by pronouns, actions, feelings and nouns.",
    mediaCaption: "Color-coded core words help users combine messages quickly.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "speech-generating-devices",
    name: "Speech-Generating Devices (SGDs)",
    shortDefinition:
      "Dedicated hardware communication computers engineered for loud speakers, rugged durability and flexible mounting or switch/eye access.",
    primaryCategory: "communication",
    categories: ["communication"],
    techType: "digital",
    whatItDoes:
      "Converts selected symbols or typed text into clear spoken audio through high-output integrated speakers.",
    howItWorks:
      "Dedicated AAC software runs on ruggedized hardware with built-in switch ports, wheelchair mounts and long-life batteries.",
    functionalNeeds: [
      "All-day durable voice output indoors and outdoors",
      "Reliable mounting on a wheelchair or bedside stand",
    ],
    whoFindsUseful: [
      "Full-time AAC users who need loud speakers, drop resistance or specialized switch/eye-gaze hardware",
    ],
    mainFeatures: [
      "High-volume dual speakers audible outdoors",
      "Built-in switch jacks, IR environmental control and keyguards",
      "Wheelchair mounting plates",
    ],
    practicalBenefits: [
      "Engineered for all-day communication reliability rather than general consumer entertainment",
    ],
    limitations: [
      "Significantly more expensive than consumer tablets",
      "Heavier to carry without a wheelchair or floor mount",
    ],
    typesAndVariations: [
      "Symbol-based dedicated SGDs",
      "Text/spelling-based SGDs",
      "Eye-gaze integrated SGDs",
    ],
    trainingMaintenance:
      "Back up custom vocabulary layouts regularly; check wheelchair mount tightness.",
    compatibility: "Supports standard 3.5 mm switches and mounting standards.",
    accessAffordability:
      "High cost; check national institutes (NIEPMD, AYJNISHD) or institutional funding where available.",
    costTier: "high-cost-or-funded",
    availabilityNote: "Supplied through specialized AAC distributors and rehabilitation centres.",
    questionsToAsk: [
      "Is the speaker loud enough for noisy classrooms or outdoor streets?",
      "Is a physical keyguard available to prevent accidental taps?",
    ],
    relatedSlugs: ["communication-applications", "eye-gaze-communication-systems", "switch-access-technology"],
    referenceIds: ["ref_who_global_report", "ref_who_at"],
    diagramKind: "workflow",
    mediaAlt: "Diagram of a rugged speech-generating tablet mounted on a wheelchair with switch port.",
    mediaCaption: "Dedicated SGDs combine loud audio, mounting hardware and switch/eye interfaces.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "eye-gaze-communication-systems",
    name: "Eye-Gaze Communication Systems",
    shortDefinition:
      "Infrared camera bars that track where a user looks on a screen so they can type, speak or control a computer using only eye movement.",
    primaryCategory: "communication",
    categories: ["communication", "mobility"],
    techType: "advanced",
    whatItDoes:
      "Replaces mouse and touch input with dwell-based or blink-based selection driven by eye position.",
    howItWorks:
      "Safe low-level infrared LEDs illuminate the eyes while cameras track pupil and corneal reflections to compute the user's exact gaze point on screen.",
    functionalNeeds: [
      "Communicating and controlling a computer without hand or head movement",
    ],
    whoFindsUseful: [
      "People with severe motor impairments such as ALS/MND, high cervical spinal injury or quadriplegic cerebral palsy",
    ],
    mainFeatures: [
      "Dwell-time click customization",
      "Works with on-screen keyboards and symbol AAC grids",
      "Wheelchair or floor-stand mounting",
    ],
    practicalBenefits: [
      "Unlocks independent speech, email and internet access when limbs cannot operate switches reliably",
    ],
    limitations: [
      "Affected by bright direct sunlight outdoors, certain eye conditions or droopy eyelids",
      "High cost and can cause eye fatigue; requires careful calibration",
    ],
    typesAndVariations: [
      "USB eye-tracker bars for Windows laptops/tablets",
      "Integrated medical-grade eye-gaze AAC systems",
    ],
    trainingMaintenance:
      "Recalibrate when seating posture shifts; keep camera bar clean and shaded from direct sunlight.",
    compatibility: "Most systems run on Windows or dedicated AAC OS.",
    accessAffordability: "High cost; typically funded via institutional, CSR or specialist rehab programmes.",
    costTier: "high-cost-or-funded",
    availabilityNote: "Available through specialist AAC vendors.",
    questionsToAsk: [
      "Can I trial the tracker with my glasses/lighting before purchasing?",
    ],
    relatedSlugs: ["switch-access-technology", "speech-generating-devices"],
    referenceIds: ["ref_who_global_report"],
    diagramKind: "workflow",
    mediaAlt: "Diagram showing infrared camera bar tracking gaze onto an on-screen AAC keyboard.",
    mediaCaption: "Eye-gaze trackers translate focused gaze dwell into selections.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "switch-access-technology",
    name: "Switch-Access Technology",
    shortDefinition:
      "Adaptive buttons, sip-and-puff sensors or proximity switches connected to scanning software so one or two reliable movements control a whole device.",
    primaryCategory: "communication",
    categories: ["communication", "mobility", "cognitive"],
    techType: "digital",
    whatItDoes:
      "Lets a user operate computers, phones, AAC boards or toys using any repeatable movement—a finger tap, head tilt, knee press or breath.",
    howItWorks:
      "A switch interface translates switch presses into keyboard/access signals; scanning software highlights rows and items one by one until the user activates the switch.",
    functionalNeeds: [
      "Operating phones, tablets, AAC apps or smart home controls without standard touch/mouse precision",
    ],
    whoFindsUseful: [
      "People with cerebral palsy, muscular dystrophy, tremor or severe motor impairments",
    ],
    mainFeatures: [
      "Single-switch automatic scanning or two-switch step-and-select",
      "Mechanical, light-touch, pillow, squeeze or sip-and-puff switches",
      "Built-in Switch Control on iOS, Android, Windows and macOS",
    ],
    practicalBenefits: [
      "Highly adaptable—any consistent body movement can become reliable digital control",
    ],
    limitations: [
      "Scanning is slower than direct selection; positioning requires careful ergonomic mounting",
    ],
    typesAndVariations: [
      "Wired 3.5 mm mechanical/proximity switches + Bluetooth switch box",
      "Sip-and-puff and EMG muscle switches",
    ],
    trainingMaintenance: "Work with an occupational therapist to find the least fatiguing switch placement.",
    compatibility: "Native Switch Control is built into iOS, Android and macOS.",
    accessAffordability: "Software scanning is built into OS for free; switches range from low-cost DIY to moderate specialized hardware.",
    costTier: "moderate",
    availabilityNote: "Widely supported in OS accessibility settings; hardware via rehab suppliers.",
    questionsToAsk: [
      "Which body movement stays comfortable and reliable at the end of a long day?",
    ],
    relatedSlugs: ["eye-gaze-communication-systems", "powered-wheelchairs", "communication-applications"],
    referenceIds: ["ref_who_global_report", "ref_wcag22"],
    diagramKind: "workflow",
    mediaAlt: "Diagram of a physical adaptive switch linked to a Bluetooth interface scanning an AAC grid.",
    mediaCaption: "Single- or dual-switch scanning opens full digital control from minimal movement.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "communication-applications",
    name: "Communication Applications (AAC Apps)",
    shortDefinition:
      "Tablet, phone and web applications—like AccessBridge AI's Communication Assistant—that turn symbol boards and phrases into spoken speech.",
    primaryCategory: "communication",
    categories: ["communication", "cognitive"],
    techType: "digital",
    whatItDoes:
      "Provides customizable symbol tiles, quick phrase banks and sentence-building bars with instant text-to-speech output.",
    howItWorks:
      "Users tap symbols or type words to assemble a sentence bar, then play synthesized speech aloud.",
    functionalNeeds: [
      "Fast everyday expressive communication in multiple languages",
      "Saving frequent phrases for appointments, shops and emergencies",
    ],
    whoFindsUseful: [
      "People with speech disabilities, autism, aphasia or temporary vocal strain",
    ],
    mainFeatures: [
      "Editable grids and personal photos/symbols",
      "Multi-language voices and quick-phrase lists",
      "Works on standard phones, tablets and browsers",
    ],
    practicalBenefits: [
      "Much lower cost and more socially familiar than specialized hardware",
      "Easy to update vocabulary instantly",
    ],
    limitations: [
      "Consumer tablets have softer speakers and shorter battery life than dedicated SGDs",
      "Requires protective case and screen lock ('Guided Access') if used solely for AAC",
    ],
    typesAndVariations: [
      "Symbol-grid AAC apps",
      "Text-to-speech / phrase-bank apps",
      "Web-based AAC boards like AccessBridge Communication Assistant",
    ],
    trainingMaintenance: "Enable Guided Access / Screen Pinning for dedicated communicators; back up boards.",
    compatibility: "Runs on iOS, Android and modern web browsers.",
    accessAffordability: "Free/open-source apps and built-in AccessBridge tools exist alongside paid commercial apps.",
    costTier: "free-or-open",
    availabilityNote: "Included in AccessBridge AI (/communication) and app stores.",
    questionsToAsk: [
      "Can I back up and customize my board vocabulary in my preferred language?",
    ],
    relatedSlugs: ["aac-overview", "communication-boards", "text-to-speech-applications"],
    referenceIds: ["ref_who_global_report", "ref_who_at"],
    diagramKind: "workflow",
    mediaAlt: "Diagram of symbol tiles forming a spoken sentence in a tablet/web AAC app.",
    mediaCaption: "Modern AAC apps combine picture grids, typed text and saved phrases.",
    mediaUrl: "",
    featured: true,
  },

  // ================== E. COGNITIVE & LEARNING ASSISTANCE ==================
  {
    slug: "digital-planners-and-reminders",
    name: "Digital Planners & Reminder Systems",
    shortDefinition:
      "Accessible calendars, step-by-step checklists and timed audio/visual reminders for managing daily routines and appointments.",
    primaryCategory: "cognitive",
    categories: ["cognitive", "daily-life"],
    techType: "digital",
    whatItDoes:
      "Breaks tasks into manageable steps and sends timely notifications so users don't have to hold every deadline in working memory.",
    howItWorks:
      "Scheduled triggers send visual banners, vibration or spoken prompts across phones, smartwatches and web dashboards.",
    functionalNeeds: [
      "Time management, medication schedules and study/work planning",
      "Reducing anxiety from missed steps",
    ],
    whoFindsUseful: [
      "People with ADHD, memory loss, brain injury, autism or cognitive fatigue",
    ],
    mainFeatures: [
      "Recurring alarms and clear plain-language titles",
      "Single-tap completion tracking",
      "Synchronization across devices",
    ],
    practicalBenefits: [
      "Supports independent living and workplace reliability",
      "Readily available inside AccessBridge Daily-Life Assistant",
    ],
    limitations: [
      "Notification overload can cause users to mute alerts if too many alarms fire",
    ],
    typesAndVariations: [
      "Web/mobile reminder apps (including AccessBridge /daily-life)",
      "Smartwatch haptic reminders",
    ],
    trainingMaintenance: "Keep reminders concise and limited to essential high-value cues.",
    compatibility: "Runs on browsers, Android, iOS and smartwatches.",
    accessAffordability: "Free built-in tools and AccessBridge Daily-Life Assistant.",
    costTier: "free-or-open",
    availabilityNote: "Widely available across devices.",
    questionsToAsk: [
      "Which alert style (visual, audio, or wrist vibration) is hardest for me to miss?",
    ],
    relatedSlugs: ["visual-schedules", "pill-organizers-and-reminders"],
    referenceIds: ["ref_who_global_report", "ref_wcag22"],
    diagramKind: "workflow",
    mediaAlt: "Diagram of a task timeline sending timely visual and audio reminders.",
    mediaCaption: "Structured reminders offload working memory for everyday independence.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "visual-schedules",
    name: "Visual Schedules",
    shortDefinition:
      "Ordered sequences of pictures, icons or short phrases showing what happens now, next and later.",
    primaryCategory: "cognitive",
    categories: ["cognitive", "daily-life", "communication"],
    techType: "low-tech",
    whatItDoes:
      "Makes abstract time and multi-step routines concrete, predictable and easy to follow.",
    howItWorks:
      "Displays sequential cards (physical Velcro strips or digital tiles) that are checked off or moved to 'Done' as each step finishes.",
    functionalNeeds: [
      "Easing transitions between activities",
      "Following morning, cooking, classroom or workplace routines independently",
    ],
    whoFindsUseful: [
      "Autistic individuals, people with intellectual or developmental disabilities, young learners and people with dementia",
    ],
    mainFeatures: [
      "'First → Then' boards or full-day step strips",
      "Real photos or clear symbols",
      "Physical paper/Velcro or tablet versions",
    ],
    practicalBenefits: [
      "Reduces transition anxiety and verbal prompting from caregivers",
      "Low-tech versions work anywhere without screens",
    ],
    limitations: [
      "Must reflect real schedule changes honestly so trust in the schedule stays high",
    ],
    typesAndVariations: [
      "Paper/laminated Velcro strip schedules",
      "Magnetic home routine boards",
      "Tablet visual timer & schedule apps",
    ],
    trainingMaintenance: "Involve the person in building and updating their own schedule icons.",
    compatibility: "Non-electronic boards need no tech; digital apps run on tablets/phones.",
    accessAffordability: "Very low cost for printable/laminated cards; free/low-cost apps available.",
    costTier: "low-cost",
    availabilityNote: "Easy to build at home, schools or therapy centres.",
    questionsToAsk: [
      "Does the person understand photographs, line symbols or short written labels best?",
    ],
    relatedSlugs: ["digital-planners-and-reminders", "communication-boards"],
    referenceIds: ["ref_who_at"],
    diagramKind: "workflow",
    mediaAlt: "Illustration of a three-step First-Next-Done visual schedule with clear icons.",
    mediaCaption: "Visual schedules make sequence and expectations clear at a glance.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "reading-assistance-software",
    name: "Reading Assistance Software",
    shortDefinition:
      "Tools that reformat dense text with larger spacing, reading rulers, plain typography and synchronized read-aloud highlighting.",
    primaryCategory: "cognitive",
    categories: ["cognitive", "vision"],
    techType: "digital",
    whatItDoes:
      "Reduces visual crowding and decoding fatigue so readers can focus on comprehension.",
    howItWorks:
      "Applies custom CSS/reader views (line height, column width, font spacing), screen-tint overlays and TTS highlighting.",
    functionalNeeds: [
      "Keeping place across lines of text",
      "Decoding long study PDFs and web articles",
    ],
    whoFindsUseful: [
      "People with dyslexia, ADHD, visual stress or low vision",
    ],
    mainFeatures: [
      "Distraction-free Reader Mode",
      "Line-focus ruler / masking bar",
      "Adjustable text spacing and background tint",
    ],
    practicalBenefits: [
      "Immediately improves reading comfort with zero hardware cost",
    ],
    limitations: [
      "Works best on real text; scanned images need OCR first",
    ],
    typesAndVariations: [
      "Browser Reader Modes (Firefox, Safari, Edge)",
      "Reading ruler & colour-overlay extensions",
      "E-reader typography controls",
    ],
    trainingMaintenance: "Save preferred spacing and colour settings once across devices.",
    compatibility: "Built into major browsers and e-readers.",
    accessAffordability: "Mostly free and built into browsers.",
    costTier: "free-or-open",
    availabilityNote: "Available across desktop and mobile browsers.",
    questionsToAsk: [
      "Which line spacing and background contrast reduce eye fatigue best for me?",
    ],
    relatedSlugs: ["text-to-speech-applications", "learning-support-applications"],
    referenceIds: ["ref_wcag22"],
    diagramKind: "workflow",
    mediaAlt: "Illustration comparing dense cramped text with clean wide-spaced Reader Mode text and line ruler.",
    mediaCaption: "Clean spacing and line guides reduce visual crowding.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "learning-support-applications",
    name: "Learning Support & Text Simplification Apps",
    shortDefinition:
      "Educational software that summarizes dense text, explains jargon in plainer language, and structures study notes.",
    primaryCategory: "cognitive",
    categories: ["cognitive"],
    techType: "digital",
    whatItDoes:
      "Transforms dense documents into shorter summaries, plain-language explanations or step-by-step study outlines.",
    howItWorks:
      "Extractive summarization and vocabulary simplification algorithms—like AccessBridge AI's Learning Assistant—condense complex paragraphs while preserving key facts.",
    functionalNeeds: [
      "Understanding complex forms, syllabi and government circulars",
      "Breaking reading assignments into manageable chunks",
    ],
    whoFindsUseful: [
      "Students with learning disabilities, intellectual disabilities, ADHD or second-language barriers",
    ],
    mainFeatures: [
      "Adjustable simplification levels (basic / medium / detailed)",
      "Key-point bullet extraction",
      "Paired read-aloud audio",
    ],
    practicalBenefits: [
      "Supports independent study and comprehension of dense public documents",
    ],
    limitations: [
      "Automated simplification can drop nuance in legal or medical texts—always verify original rules for critical decisions",
    ],
    typesAndVariations: [
      "Text simplifiers and summarizers (AccessBridge /learning)",
      "Mind-mapping and graphic-organizer tools",
    ],
    trainingMaintenance: "Compare simplified summaries against original instructions for legal/medical forms.",
    compatibility: "Runs in standard web browsers and study apps.",
    accessAffordability: "Included in AccessBridge AI (/learning) and many free study tools.",
    costTier: "free-or-open",
    availabilityNote: "Accessible via web browsers.",
    questionsToAsk: [
      "Do I need to preserve exact legal terms alongside a plain-language summary?",
    ],
    relatedSlugs: ["reading-assistance-software", "simplified-digital-interfaces", "text-to-speech-applications"],
    referenceIds: ["ref_wcag22", "ref_un_comms"],
    diagramKind: "workflow",
    mediaAlt: "Diagram showing a dense paragraph simplified into plain language and bulleted takeaways.",
    mediaCaption: "Text simplification makes core ideas easier to grasp.",
    mediaUrl: "",
    featured: true,
  },
  {
    slug: "simplified-digital-interfaces",
    name: "Simplified Digital Interfaces",
    shortDefinition:
      "Focused phone, tablet and web modes that use larger targets, clear labels, high contrast and reduced clutter.",
    primaryCategory: "cognitive",
    categories: ["cognitive", "vision", "mobility"],
    techType: "digital",
    whatItDoes:
      "Removes distracting popups, tiny icons and deep menus so core actions stay clear and predictable.",
    howItWorks:
      "OS 'Simple/Easy Mode' launchers or accessible web settings enlarge touch targets, boost contrast, reduce motion and group key shortcuts on one screen.",
    functionalNeeds: [
      "Reducing accidental taps and navigation confusion",
      "Comfortable reading and reduced sensory overload",
    ],
    whoFindsUseful: [
      "People with cognitive/learning disabilities, tremor, low vision or older adults new to smartphones",
    ],
    mainFeatures: [
      "Oversized buttons (44px+ targets) and clear text labels",
      "Reduced-motion and high-contrast toggles",
      "Single-purpose streamlined flows",
    ],
    practicalBenefits: [
      "Demonstrates WCAG 2.2 cognitive and target-size accessibility principles in action",
    ],
    limitations: [
      "Over-simplified launchers can hide advanced settings when needed",
    ],
    typesAndVariations: [
      "Android Simple/Easy Mode & iOS Assistive Access",
      "Accessible web preference toolbars (like AccessBridge AI's toolbar)",
    ],
    trainingMaintenance: "Keep an easy way for the user or trusted helper to adjust settings when needed.",
    compatibility: "Built into modern smartphones and accessible web apps.",
    accessAffordability: "Free built-in OS features.",
    costTier: "free-or-open",
    availabilityNote: "Pre-installed in iOS Assistive Access and major Android launchers.",
    questionsToAsk: [
      "Can the user still call emergency numbers and reach core apps in one or two taps?",
    ],
    relatedSlugs: ["screen-magnification-software", "learning-support-applications"],
    referenceIds: ["ref_wcag22"],
    diagramKind: "workflow",
    mediaAlt: "Diagram comparing a cluttered multi-icon grid with a simplified large-target interface.",
    mediaCaption: "Clear labels and generous spacing reduce cognitive and motor errors.",
    mediaUrl: "",
    featured: false,
  },

  // ============== F. DAILY LIVING & SELF-CARE ASSISTANCE ==============
  {
    slug: "adaptive-utensils",
    name: "Adaptive Eating & Drinking Utensils",
    shortDefinition:
      "Low-tech ergonomic spoons, forks, plates and cups with built-up grips, angled heads, weights or non-slip bases.",
    primaryCategory: "daily-life",
    categories: ["daily-life", "mobility"],
    techType: "non-electronic",
    whatItDoes:
      "Makes eating and drinking independently easier with limited grip strength, tremor or restricted wrist motion.",
    howItWorks:
      "Thick foam handles reduce finger pinch; weighted shafts dampen hand tremor; high-rim plate guards provide a backstop for scooping.",
    functionalNeeds: [
      "Independent eating without spills or wrist strain",
    ],
    whoFindsUseful: [
      "People with arthritis, Parkinson's disease, essential tremor, stroke recovery or cerebral palsy",
    ],
    mainFeatures: [
      "Built-up non-slip handles or cuff straps",
      "Swivel/weighted or angled utensil heads",
      "Two-handled cups and non-slip Dycem mats",
    ],
    practicalBenefits: [
      "Durable, dishwasher-safe, zero electronics and promotes mealtime dignity",
    ],
    limitations: [
      "Weighted utensils can tire people with muscle weakness (choose lightweight built-up handles instead)",
    ],
    typesAndVariations: [
      "Foam handle sleeves (fit ordinary spoons)",
      "Weighted anti-tremor utensils and angled cutlery",
      "Scoop plates, plate guards and nose-cutout cups",
    ],
    trainingMaintenance: "Clean handles thoroughly; an occupational therapist can match handle weight to tremor vs weakness.",
    compatibility: "Works with standard home dishware (foam sleeves slip onto existing spoons).",
    accessAffordability: "Foam grips and plate guards are low-cost; specialized stabilizing electronic spoons are high-cost.",
    costTier: "low-cost",
    availabilityNote: "Available through medical-aid stores and simple DIY foam tubing.",
    questionsToAsk: [
      "Do I need a heavier utensil for tremor, or a lighter wide grip for muscle weakness?",
    ],
    relatedSlugs: ["dressing-aids", "adapted-household-equipment"],
    referenceIds: ["ref_who_global_report", "ref_who_at"],
    diagramKind: "workflow",
    mediaAlt: "Illustration of a wide-grip angled spoon, plate guard rim and non-slip mat.",
    mediaCaption: "Simple ergonomic shapes reduce grip force and prevent spills.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "dressing-aids",
    name: "Dressing & Grooming Aids",
    shortDefinition:
      "Simple non-electronic tools—button hooks, zipper pulls, sock aids and long-handled reachers—that support independent dressing.",
    primaryCategory: "daily-life",
    categories: ["daily-life", "mobility"],
    techType: "non-electronic",
    whatItDoes:
      "Extends reach and substitutes for fine finger pinching when fastening buttons, zips, socks or shoes.",
    howItWorks:
      "Wire loops pull buttons through buttonholes; curved troughs hold socks open while pulling up with cords; long-handled shoehorns reduce bending.",
    functionalNeeds: [
      "Dressing independently with one hand, stiff joints or limited hip/back bending",
    ],
    whoFindsUseful: [
      "People with arthritis, hemiplegia (one-handed dressing), back/hip surgery recovery or limited fine motor control",
    ],
    mainFeatures: [
      "Combined button hook + zipper pull",
      "Elastic no-tie shoelaces and Velcro/magnetic fasteners",
      "Sock aid and long-handled reacher/grabber",
    ],
    practicalBenefits: [
      "Inexpensive, compact and preserves personal privacy during dressing",
    ],
    limitations: [
      "Small shirt buttons and tight socks still work best alongside adaptive clothing fasteners",
    ],
    typesAndVariations: [
      "Button hooks and zip rings",
      "Rigid and flexible sock aids",
      "Long-handled shoehorns and dressing sticks",
    ],
    trainingMaintenance: "Pair with adaptive clothing (elastic waistbands, magnetic closures) for best ease.",
    compatibility: "No power or software required.",
    accessAffordability: "Low-cost everyday rehabilitation aids.",
    costTier: "low-cost",
    availabilityNote: "Available at orthopaedic/rehab shops and pharmacies.",
    questionsToAsk: [
      "Would swapping tricky buttons for magnetic or Velcro tabs save time alongside a button hook?",
    ],
    relatedSlugs: ["adaptive-utensils", "adapted-household-equipment"],
    referenceIds: ["ref_who_global_report"],
    diagramKind: "workflow",
    mediaAlt: "Illustration of a button hook loop, elastic shoelaces and long-handled reacher.",
    mediaCaption: "Low-tech dressing tools replace fine pinch and deep bending.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "pill-organizers-and-reminders",
    name: "Pill Organizers & Medication Reminders",
    shortDefinition:
      "Tactile, Braille-labelled or automated-alarm compartments that keep daily medications organized and on schedule.",
    primaryCategory: "daily-life",
    categories: ["daily-life", "cognitive", "vision"],
    techType: "low-tech",
    whatItDoes:
      "Prevents missed or double doses by separating pills by day/time and alerting users when a dose is due.",
    howItWorks:
      "Compartments carry raised tactile/Braille letters and high-contrast labels; electronic dispensers sound alarms, flash lights or lock compartments until scheduled times.",
    functionalNeeds: [
      "Safe medication adherence without relying purely on memory or small print",
    ],
    whoFindsUseful: [
      "People with memory or cognitive disabilities, low vision/blindness, chronic illnesses or complex schedules",
    ],
    mainFeatures: [
      "Raised/Braille day-of-week markings and high-contrast lids",
      "Easy-open flip tabs for arthritic fingers",
      "Timed audio/vibrating dispensers or linked phone reminders",
    ],
    practicalBenefits: [
      "Reduces medication errors and supports safe independent living",
    ],
    limitations: [
      "Boxes must be refilled accurately each week (with a pharmacist/helper if small print is hard to read)",
      "Always verify dosage with a doctor or pharmacist",
    ],
    typesAndVariations: [
      "7-day Braille/tactile pill boxes",
      "High-contrast large-compartment organizers",
      "Electronic timed dispensers and reminder apps",
    ],
    trainingMaintenance: "Keep away from moisture and children; verify refill labels carefully.",
    compatibility: "Pair low-tech boxes with AccessBridge Daily-Life Assistant reminders.",
    accessAffordability: "Tactile boxes are low-cost; automated locking dispensers are moderate-to-high cost.",
    costTier: "low-cost",
    availabilityNote: "Widely available at pharmacies and online.",
    questionsToAsk: [
      "Can I open the compartment lids comfortably with stiff fingers?",
    ],
    relatedSlugs: ["digital-planners-and-reminders", "adapted-household-equipment"],
    referenceIds: ["ref_who_global_report", "ref_who_at"],
    diagramKind: "workflow",
    mediaAlt: "Diagram of a 7-day tactile Braille pill organizer paired with a scheduled reminder alert.",
    mediaCaption: "Combining tactile compartments with timed reminders helps prevent missed or double doses.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "smart-home-controls",
    name: "Smart Home Environmental Controls",
    shortDefinition:
      "Voice-, app- or switch-operated plugs, lights, fans and locks enabling independent control of the home environment.",
    primaryCategory: "daily-life",
    categories: ["daily-life", "mobility", "vision"],
    techType: "digital",
    whatItDoes:
      "Allows users to switch lights, fans, appliances and doors from a bed, wheelchair, switch or voice command.",
    howItWorks:
      "Wi-Fi/Matter smart plugs, bulbs and IR blasters receive commands from a smartphone app, voice assistant or accessible switch.",
    functionalNeeds: [
      "Controlling lights and appliances without walking to wall switches",
      "Checking door status or turning off appliances safely",
    ],
    whoFindsUseful: [
      "People with mobility impairments, low vision, blindness or chronic fatigue",
    ],
    mainFeatures: [
      "Voice, smartphone and switch routines",
      "Scheduled lighting and appliance shut-offs",
      "Audio confirmation of device state",
    ],
    practicalBenefits: [
      "Reduces physical exertion and improves evening safety",
    ],
    limitations: [
      "Depends on Wi-Fi/power stability; keep physical wall switches usable as backup",
      "Check data-privacy settings on microphones and cloud accounts",
    ],
    typesAndVariations: [
      "Smart plugs and bulbs",
      "Universal IR remotes for existing ACs/TVs",
      "Dedicated Environmental Control Units (ECUs)",
    ],
    trainingMaintenance: "Label devices clearly and always keep manual switch access available.",
    compatibility: "Standard home Wi-Fi and iOS/Android/voice ecosystems.",
    accessAffordability: "Smart plugs and bulbs are moderate/increasingly affordable; medical ECUs are higher cost.",
    costTier: "moderate",
    availabilityNote: "Consumer smart plugs are widely available in electronics retail.",
    questionsToAsk: [
      "Can family members or carers still operate lights manually if Wi-Fi drops?",
    ],
    relatedSlugs: ["automated-accessibility-solutions", "visual-and-vibrating-alerts"],
    referenceIds: ["ref_who_global_report"],
    diagramKind: "workflow",
    mediaAlt: "Diagram showing voice, phone or switch commands controlling lights, fan and smart plugs.",
    mediaCaption: "Smart controls let users operate rooms from one accessible interface.",
    mediaUrl: "",
    featured: true,
  },
  {
    slug: "automated-accessibility-solutions",
    name: "Automated Home Accessibility Solutions",
    shortDefinition:
      "Motorized door openers, automated blinds, adjustable beds and emergency alert systems for barrier-free living.",
    primaryCategory: "daily-life",
    categories: ["daily-life", "mobility"],
    techType: "advanced",
    whatItDoes:
      "Automates heavy physical home actions—such as opening heavy entrance doors, adjusting bed posture or triggering help alerts.",
    howItWorks:
      "Low-voltage motors and sensors respond to wall push-plates, remote fobs, smartphone controls or emergency pull-cords.",
    functionalNeeds: [
      "Passing through heavy fire/entrance doors independently",
      "Adjusting sleeping position for comfort and transfers",
    ],
    whoFindsUseful: [
      "Powered wheelchair users, people with severe upper-limb weakness, and older adults living alone",
    ],
    mainFeatures: [
      "Large low-force push-plates or remote door openers",
      "Electric height-adjustable beds and kitchen counters",
      "Wearable emergency SOS / fall-alert buttons",
    ],
    practicalBenefits: [
      "Removes daily bottlenecks at doors and improves safe emergency response",
    ],
    limitations: [
      "Requires professional installation, power backup and higher budget",
    ],
    typesAndVariations: [
      "Automatic swing-door operators",
      "Electric profiling beds and motorized curtain tracks",
      "Personal emergency response buttons",
    ],
    trainingMaintenance: "Ensure battery backup on entrance door openers in case of power cuts.",
    compatibility: "Verify local electrical safety standards and doorway clearances.",
    accessAffordability: "Higher-cost home modification; check employer/institutional/state grant support where applicable.",
    costTier: "high-cost-or-funded",
    availabilityNote: "Available through home-automation and medical-bed suppliers.",
    questionsToAsk: [
      "Can the automatic door still be opened manually during a power outage?",
    ],
    relatedSlugs: ["smart-home-controls", "accessible-ramps-and-mobility-equipment"],
    referenceIds: ["ref_who_global_report", "ref_sugamya"],
    diagramKind: "workflow",
    mediaAlt: "Diagram of a wheelchair user activating a low-force push plate to open a motorized door.",
    mediaCaption: "Motorized doors with manual backup make heavy entryways accessible.",
    mediaUrl: "",
    featured: false,
  },
  {
    slug: "adapted-household-equipment",
    name: "Adapted Household Equipment",
    shortDefinition:
      "Everyday home tools modified with tactile dots, talking audio, lever handles and high-contrast markings.",
    primaryCategory: "daily-life",
    categories: ["daily-life", "vision", "mobility"],
    techType: "low-tech",
    whatItDoes:
      "Makes kitchens, bathrooms and laundry appliances usable safely without fine grip or visual guesswork.",
    howItWorks:
      "Raised bump-dots mark appliance dial settings; talking thermometers/scales speak measurements; lever taps open with a palm or elbow.",
    functionalNeeds: [
      "Safe cooking, measuring and household chores",
      "Operating washing machines, stoves and taps independently",
    ],
    whoFindsUseful: [
      "Blind and low-vision cooks, people with arthritis or hand weakness, and multi-generational households",
    ],
    mainFeatures: [
      "Adhesive tactile bump dots for microwaves and washing machines",
      "Liquid-level indicators that beep/vibrate before a cup overflows",
      "Talking kitchen scales, measuring tapes and blood-pressure monitors",
    ],
    practicalBenefits: [
      "Very affordable, practical upgrades for ordinary appliances",
    ],
    limitations: [
      "Touchscreen-only glass appliances are hard to mark with bump dots—prefer physical dials or accessible companion apps when buying new appliances",
    ],
    typesAndVariations: [
      "Tactile bump dots and high-contrast labels",
      "Liquid-level indicators and talking measuring tools",
      "Lever-handle taps and easy-grip jar openers",
    ],
    trainingMaintenance: "Clean around tactile stickers carefully; replace batteries in talking scales/sensors.",
    compatibility: "Works with standard existing home kitchens and bathrooms.",
    accessAffordability: "Bump dots, lever taps and liquid-level sensors are low-cost.",
    costTier: "low-cost",
    availabilityNote: "Widely available; talking tools and tactile markers are stocked by blind-welfare organizations.",
    questionsToAsk: [
      "Before buying a new appliance, does it have physical tactile buttons or only a flat glass touchscreen?",
    ],
    relatedSlugs: ["adaptive-utensils", "pill-organizers-and-reminders", "smart-home-controls"],
    referenceIds: ["ref_who_global_report", "ref_who_at"],
    diagramKind: "workflow",
    mediaAlt: "Illustration of tactile bump dots on a microwave panel, a liquid-level cup sensor, and a lever tap.",
    mediaCaption: "Small tactile and audible adaptations make standard kitchens much safer.",
    mediaUrl: "",
    featured: false,
  },
];

export const SEED_TECHNOLOGIES: AssistiveTechnology[] = RAW_TECHS.map((t, i) =>
  makeTech(i, t)
);

type ArticleSeedInput = Omit<
  EducationalArticle,
  "id" | "publicationStatus" | "lastVerifiedDate" | "nextReviewDate" | "reviewedBy" | "createdAt" | "updatedAt"
>;

function makeArticle(index: number, input: ArticleSeedInput): EducationalArticle {
  const ts = "2026-12-02T00:00:00.000Z";
  return {
    id: `art_${String(index + 1).padStart(3, "0")}_${input.slug.slice(0, 12)}`,
    ...input,
    publicationStatus: "published",
    lastVerifiedDate: VERIFIED_ON,
    nextReviewDate: NEXT_REVIEW_ON,
    reviewedBy: SEED_REVIEWER,
    createdAt: ts,
    updatedAt: ts,
  };
}

const RAW_ARTICLES: ArticleSeedInput[] = [
  // ================= ASSISTIVE TECHNOLOGY HUB ARTICLES =================
  {
    slug: "what-is-assistive-technology",
    title: "What Is Assistive Technology and Why Does It Matter?",
    section: "assistive-technology",
    topicCategory: "Fundamentals",
    summary:
      "An introduction to assistive products—from low-tech walking sticks and picture boards to screen readers—and the global access gap documented by WHO and UNICEF.",
    bodySections: [
      {
        heading: "Understanding assistive technology in plain language",
        paragraphs: [
          "Assistive technology (AT) is an umbrella term for assistive products and their related systems and services. Assistive products maintain or improve a person's functioning and independence, thereby promoting well-being.",
          "Assistive technology is not limited to expensive electronics. A pair of reading glasses, a laminated picture communication board, a gentle doorway ramp, a walking cane and a free open-source screen reader are all assistive technologies.",
        ],
        bullets: [
          "Non-electronic & low-tech: white canes, communication boards, adaptive spoons, button hooks, walkers and orthotic braces.",
          "Digital & software: screen readers, magnification, live captions, text simplifiers and AAC tablet apps.",
          "Advanced & specialized: powered wheelchairs, cochlear implants, refreshable Braille displays and eye-gaze systems.",
        ],
      },
      {
        heading: "Global need and why access matters",
        paragraphs: [
          "According to the WHO and UNICEF Global Report on Assistive Technology (2022), more than 2.5 billion people worldwide need one or more assistive products—and nearly 1 billion of them are denied access, particularly in low- and middle-income countries.",
          "By 2050, with ageing populations and rising chronic conditions, more than 3.5 billion people are projected to need assistive technology. Timely access enables children to stay in school, adults to work, and older persons to live with dignity.",
        ],
        callout: {
          title: "One size never fits everyone",
          body: "Two people with the same medical diagnosis may prefer completely different tools based on their environment, language, daily tasks, comfort and personal goals.",
        },
      },
    ],
    keyTakeaways: [
      "Assistive technology spans low-tech, non-electronic, digital and advanced solutions.",
      "Over 2.5 billion people globally need assistive products, and ~1 billion still lack access (WHO & UNICEF, 2022).",
      "Individual assessment and personal choice matter more than assuming one product fits an entire disability group.",
    ],
    referenceIds: ["ref_who_global_report", "ref_who_at"],
    language: "en",
    featured: true,
  },
  {
    slug: "choosing-the-right-assistive-technology",
    title: "How to Choose, Fit and Maintain Assistive Technology",
    section: "assistive-technology",
    topicCategory: "Practical Guide",
    summary:
      "A step-by-step guide for persons with disabilities and families on assessing needs, trialling options and preventing device abandonment.",
    bodySections: [
      {
        heading: "Start with the activity, not the gadget",
        paragraphs: [
          "Before buying or applying for any assistive product, define what everyday goal matters most—reading textbooks, travelling independently to college, joining noisy meetings or managing medicines safely.",
          "Consult qualified professionals where appropriate—such as occupational therapists, physiotherapists, audiologists, speech-language pathologists, or Orientation & Mobility specialists—alongside peer users who already use the product.",
        ],
      },
      {
        heading: "Four checks before committing",
        paragraphs: [
          "Devices often end up unused in a cupboard when fitting, environment or repair support are overlooked.",
        ],
        bullets: [
          "Environment check: Does a wheelchair fit through home doorways? Does an app work offline in low-connectivity areas?",
          "Trial first: Test demo units at National Institutes, CRCs, DDRCs or software trial modes before purchasing.",
          "Training & follow-up: Ask who will teach you to use, map or adjust the device.",
          "Maintenance & spare parts: Check battery life, local repair centres, warranty and recurring consumable costs.",
        ],
      },
    ],
    keyTakeaways: [
      "Match the product to real tasks and home/school environments.",
      "Always ask about fitting, training, repair support and ongoing part costs.",
      "Keep a low-tech backup alongside battery- or internet-dependent tools.",
    ],
    referenceIds: ["ref_who_global_report", "ref_who_at", "ref_depwd"],
    language: "en",
    featured: true,
  },
  {
    slug: "assistive-technology-in-india-guide",
    title: "Assistive Technology: Access and Support in India",
    section: "assistive-technology",
    topicCategory: "India Support",
    summary:
      "Overview of India's statutory rights, UDID certification, the ADIP Scheme, ALIMCO, ISLRTC and National Institutes.",
    bodySections: [
      {
        heading: "Key national pillars in India",
        paragraphs: [
          "In India, the Department of Empowerment of Persons with Disabilities (DEPwD) under the Ministry of Social Justice and Empowerment coordinates national policy, disability certification and assistive-device schemes.",
          "Core programmes include the Rights of Persons with Disabilities (RPwD) Act, 2016, the Unique Disability ID (UDID) portal, the ADIP Scheme (via ARJUN portal and ALIMCO), the Accessible India Campaign (Sugamya Bharat Abhiyan) and ISLRTC.",
        ],
        bullets: [
          "UDID (swavlambancard.gov.in): Single national disability identity card used to access government benefits and schemes.",
          "ADIP Scheme (adip.depwd.gov.in): Subsidized or free durable aids and appliances for eligible citizens with >=40% disability and income within official ceilings.",
          "ALIMCO (alimco.in) & National Institutes: Manufacture, clinical assessment and distribution camps across districts.",
        ],
      },
      {
        heading: "Verify latest notifications before applying",
        paragraphs: [
          "Eligibility ceilings, covered device lists, subsidy caps and required documents are updated periodically by DEPwD notifications. Visit the official Resources section on AccessBridge AI or the respective .gov.in/.nic.in portals to confirm current rules.",
        ],
      },
    ],
    keyTakeaways: [
      "A UDID card or enrolment number is commonly required for central disability schemes in India.",
      "ADIP provides 100% or 50% subsidies based on verified income and >=40% disability criteria.",
      "Always confirm latest eligibility rules directly on official DEPwD and ARJUN portals.",
    ],
    referenceIds: ["ref_rpwd_2016", "ref_depwd", "ref_adip_arjun", "ref_udid", "ref_alimco", "ref_islrtc"],
    language: "en",
    featured: false,
  },

  // ============== DISABILITY AWARENESS & INCLUSION CENTRE ==============
  {
    slug: "understanding-disability-and-rpwd-2016",
    title: "Understanding Disability: Diversity, Terminology & India's 21 Categories",
    section: "disability-awareness",
    topicCategory: "Understanding Disability",
    summary:
      "Clarifies impairment vs disability vs accessibility vs inclusion, visible and non-visible disabilities, and lists all 21 specified disabilities under India's RPwD Act, 2016.",
    bodySections: [
      {
        heading: "Impairment, disability, accessibility and inclusion",
        paragraphs: [
          "An impairment is a variation or loss in body function or structure (such as vision, hearing, mobility, cognition or mental health). Under the UNCRPD and modern social-rights thinking, disability results from the interaction between persons with impairments and attitudinal and environmental barriers that hinder full and effective participation on an equal basis with others.",
          "Accessibility is removing barriers in buildings, transport, websites, media and processes. Inclusion goes a step further: actively welcoming, valuing and designing with persons with disabilities so everyone participates with dignity and equal choice.",
        ],
      },
      {
        heading: "Diverse experiences: visible, non-visible, temporary and lifelong",
        paragraphs: [
          "Disability is not a single uniform experience. Some disabilities are visible (such as wheelchair use or a white cane), while many are non-visible (such as dyslexia, epilepsy, chronic pain, hearing loss, psychosocial disabilities or blood disorders).",
          "Some disabilities are lifelong from birth, others are acquired through illness, ageing or injury, and some are temporary (such as recovering from surgery). Even two individuals sharing the exact same diagnosis can have completely different strengths, preferences and support needs.",
        ],
        bullets: [
          "Physical & sensory impairments: locomotor, visual (blindness, low vision), hearing (deaf, hard of hearing), speech and language.",
          "Intellectual disabilities: significant limitations in both intellectual functioning and adaptive behaviour.",
          "Psychosocial disabilities: barriers experienced by persons with mental health conditions in society.",
          "Neurodevelopmental & learning-related: autism spectrum disorder, specific learning disabilities (dyslexia, dysgraphia, dyscalculia).",
          "Multiple disabilities: a combination of two or more disabilities, including deaf-blindness.",
        ],
      },
      {
        heading: "The 21 specified disabilities under India's RPwD Act, 2016",
        paragraphs: [
          "India's Rights of Persons with Disabilities Act, 2016 (Schedule) expanded statutory recognition from 7 to 21 categories (plus any other category notified by the Central Government):",
        ],
        bullets: [
          "Physical Disability: (1) Locomotor Disability, (2) Leprosy Cured Person, (3) Cerebral Palsy, (4) Dwarfism, (5) Muscular Dystrophy, (6) Acid Attack Victims.",
          "Visual Impairment: (7) Blindness, (8) Low-vision.",
          "Hearing Impairment: (9) Deaf, (10) Hard of Hearing.",
          "Speech & Language: (11) Speech and Language Disability.",
          "Intellectual & Learning: (12) Intellectual Disability (including Autism Spectrum Disorder & Specific Learning Disabilities listed in the Schedule: (13) Specific Learning Disabilities, (14) Autism Spectrum Disorder).",
          "Mental Behaviour: (15) Mental Illness.",
          "Chronic Neurological Conditions: (16) Multiple Sclerosis, (17) Parkinson's Disease.",
          "Blood Disorders: (18) Haemophilia, (19) Thalassemia, (20) Sickle Cell Disease.",
          "Multiple Disabilities: (21) Multiple Disabilities (more than one of the above specified disabilities, including deaf-blindness).",
        ],
        callout: {
          title: "Statutory definitions vs individual identity",
          body: "Statutory categories exist to protect legal rights and entitlements; they never define a person's full identity, talents or aspirations.",
        },
      },
    ],
    keyTakeaways: [
      "Disability arises when impairments meet unaccommodating environments and attitudes.",
      "Many disabilities are non-visible; never judge support needs from appearance alone.",
      "India's RPwD Act, 2016 recognizes 21 specified disability categories across physical, sensory, intellectual, learning, neurological, mental health and blood-disorder domains.",
    ],
    referenceIds: ["ref_rpwd_2016", "ref_uncrpd", "ref_depwd"],
    language: "en",
    featured: true,
  },
  {
    slug: "models-of-disability-and-universal-design",
    title: "Models of Disability, Universal Design & Reasonable Accommodation",
    section: "disability-awareness",
    topicCategory: "Disability Models",
    summary:
      "Explains the Medical Model, Social Model, Rights-Based Approach, Universal Design and Reasonable Accommodation using practical everyday examples.",
    bodySections: [
      {
        heading: "Three ways society has viewed disability",
        paragraphs: [
          "1. Medical Model: Views disability solely as an individual medical problem inside a person's body that needs to be 'fixed' or 'cured'. While medical care is vital when wanted, treating disability purely as a medical defect ignores stairs without ramps, websites without alt text and exclusionary attitudes.",
          "2. Social Model: Distinguishes between impairment (a bodily or cognitive variation) and disability (the barriers society builds). A wheelchair user isn't 'unable to enter a bank' because of their legs—they are excluded because the entrance has only stairs and no ramp.",
          "3. Rights-Based Approach (UNCRPD & RPwD Act 2016): Recognizes persons with disabilities as equal rights-holders—not objects of charity or pity—entitled to dignity, autonomy, legal equality and participation.",
        ],
      },
      {
        heading: "Universal Design and Reasonable Accommodation",
        paragraphs: [
          "Universal Design means designing spaces, products and services from the start so the widest possible range of people can use them without needing special retrofits—like step-free entrances, clear signage, captions on videos and high-contrast interfaces.",
          "Reasonable Accommodation means making necessary and appropriate modifications in a particular case (without imposing disproportionate or undue burden) so an individual can enjoy rights equally—such as providing extra exam time, a screen-reader-compatible workstation, flexible hours or a sign-language interpreter.",
        ],
        bullets: [
          "Attitudinal barrier example: Assuming a non-speaking colleague cannot lead a project instead of respecting their AAC device.",
          "Communication barrier example: Publishing an important notice only as an un-tagged scanned image PDF.",
          "Institutional barrier example: Requiring timed mouse-only CAPTCHAs or biometric scans that exclude assistive users.",
        ],
      },
    ],
    keyTakeaways: [
      "The Social Model and Rights-Based Approach focus on removing environmental and systemic barriers rather than 'fixing' people.",
      "Universal Design builds accessibility in upfront; Reasonable Accommodation tailors specific adjustments when needed.",
      "Removing barriers benefits everyone—students, workers, families and ageing communities.",
    ],
    referenceIds: ["ref_uncrpd", "ref_rpwd_2016", "ref_wcag22"],
    language: "en",
    featured: true,
  },
  {
    slug: "disability-etiquette-and-respectful-communication",
    title: "Disability Etiquette & Respectful Everyday Communication",
    section: "disability-awareness",
    topicCategory: "Etiquette & Inclusion",
    summary:
      "Practical guide to respectful communication—asking before helping, interacting with wheelchair, deaf, blind and AAC users, and respecting autonomy.",
    bodySections: [
      {
        heading: "Core principles: autonomy, consent and direct respect",
        paragraphs: [
          "Always speak directly to the person with a disability—not to a companion, interpreter or caregiver standing beside them.",
          "Ask before offering physical assistance, and wait for a 'yes' and instructions on how they prefer help. Uninvited grabbing or pushing can startle or injure someone.",
        ],
      },
      {
        heading: "Practical examples across situations",
        paragraphs: [
          "Respectful habits are straightforward once you understand each person's space and communication channel:",
        ],
        bullets: [
          "Wheelchair users: Never lean on, hang bags on or push a person's wheelchair without asking—it is part of their personal space. For long conversations, sit or position yourself comfortably at eye level.",
          "Deaf and hard-of-hearing people: Get their attention gently (a wave or light tap on the arm if appropriate), face them clearly without covering your mouth, speak normally (shouting distorts lip shapes), and offer pen/paper, typing or captions if needed. When an interpreter is present, address the deaf person directly.",
          "People with visual impairments: Introduce yourself clearly when approaching or entering a room, offer your elbow rather than grabbing their arm if guiding is accepted, and describe directions specifically ('on your left at 10 o'clock') rather than saying 'over there'. Do not pet or distract a guide dog while it is working.",
          "People who use AAC: Give them time to compose their message; do not guess or finish their sentences unless they invite you to; read/listen attentively.",
          "Language & dignity: Prefer 'persons with disabilities' formally while respecting personal preferences (many autistic or Deaf people prefer identity-first language). Avoid pity phrases ('suffers from', 'wheelchair-bound') and avoid praising everyday tasks as 'extraordinary inspiration'.",
        ],
      },
    ],
    keyTakeaways: [
      "Address the person directly, ask before assisting and respect assistive devices as personal space.",
      "Offer patience and plain, accessible alternatives rather than making assumptions about capability.",
      "Dignity means neither pity nor exaggerated 'inspiration' for ordinary daily activities.",
    ],
    referenceIds: ["ref_un_comms", "ref_uncrpd"],
    language: "en",
    featured: true,
  },
  {
    slug: "accessibility-in-everyday-environments",
    title: "Accessibility in Everyday Environments: Physical, Digital & Social Spaces",
    section: "disability-awareness",
    topicCategory: "Everyday Accessibility",
    summary:
      "Identifies real barriers across schools, workplaces, hospitals, transport, public buildings, websites and government services—and practical ways to remove them.",
    bodySections: [
      {
        heading: "Built environment & public transport",
        paragraphs: [
          "Physical barriers often start at the very first step: missing ramps, locked lifts, narrow toilet stalls or uneven broken pavements.",
        ],
        bullets: [
          "Schools & colleges: Step-free classrooms and labs, accessible toilets, adjustable desks, captioned lectures and alternative exam formats.",
          "Workplaces: Accessible workstations, screen-reader-compatible HR/finance software, quiet sensory spaces and inclusive emergency evacuation plans.",
          "Hospitals & clinics: Height-adjustable examination tables, tactile/Braille room labels, ISL interpretation or written health instructions and accessible diagnostic queues.",
          "Public transport & roads: Low-floor buses with working ramps, tactile paving at crossings and railway platforms, audible + visual stop announcements.",
          "Shopping centres & public spaces: Clear uncluttered aisles, accessible fitting rooms, seating for rest, and sensory-friendly hours.",
        ],
      },
      {
        heading: "Digital communication, websites & government services",
        paragraphs: [
          "In a digital-first society, an inaccessible website, mobile app or government portal locks people out just as surely as a locked door.",
        ],
        bullets: [
          "Websites & mobile apps: Keyboard accessibility, proper alt text on images, sufficient colour contrast, clear labels on form inputs, captions/transcripts on videos and WCAG 2.2 compliance.",
          "Government services: Multiple accessible channels (online + assisted offline counters), readable PDFs instead of scanned images, and clear plain-language instructions.",
          "Everyday digital communication: Descriptive link text instead of 'click here', alt text on social media posters, and CamelCase hashtags (#AccessForAll).",
        ],
      },
    ],
    keyTakeaways: [
      "Accessibility spans physical architecture, transport, healthcare, workplaces and digital platforms.",
      "Small fixes—alt text, captions, clear signage, uncluttered walkways and accessible forms—prevent major exclusion.",
    ],
    referenceIds: ["ref_sugamya", "ref_wcag22", "ref_rpwd_2016"],
    language: "en",
    featured: false,
  },
  {
    slug: "disability-rights-and-india-initiatives",
    title: "Disability Rights & Government Initiatives in India",
    section: "disability-awareness",
    topicCategory: "Rights & Policy",
    summary:
      "Plain-language overview of equality, non-discrimination, accessibility and reasonable accommodation under India's RPwD Act 2016, UNCRPD and Accessible India Campaign.",
    bodySections: [
      {
        heading: "Core principles in India's RPwD Act, 2016",
        paragraphs: [
          "India ratified the UNCRPD in 2007 and enacted the Rights of Persons with Disabilities Act, 2016 to replace the 1995 Act. The Act affirms equality and non-discrimination, reasonable accommodation, community living and barrier-free access.",
        ],
        bullets: [
          "Equality & non-discrimination (Section 3): Prohibits discrimination on the ground of disability and obliges appropriate steps to ensure reasonable accommodation.",
          "Inclusive education (Chapter III): Requires educational institutions funded or recognized by the Government to provide inclusive education, reasonable accommodation and individualized support.",
          "Employment & non-discrimination (Chapter IV): Protects equal opportunity in government establishments (including reservation provisions for benchmark disabilities as defined in the Act) and mandates equal-opportunity policies.",
          "Accessibility (Chapter VIII): Mandates standards for public buildings, transportation and information & communication technology (ICT).",
        ],
      },
      {
        heading: "National programmes and official portals",
        paragraphs: [
          "Key central initiatives administered by DEPwD include the Accessible India Campaign (Sugamya Bharat Abhiyan), the Unique Disability ID (UDID) portal, the ADIP Scheme for assistive devices and the Indian Sign Language Research and Training Centre (ISLRTC).",
        ],
        callout: {
          title: "Educational overview — not legal advice",
          body: "This summary explains general statutory principles in plain language for public education. For legal advice on specific claims, entitlements or grievances, consult qualified legal aid services, State/Central Commissioners for Persons with Disabilities, or official India Code text.",
        },
      },
    ],
    keyTakeaways: [
      "RPwD Act, 2016 establishes legal duties for accessibility, non-discrimination and reasonable accommodation in India.",
      "DEPwD portals (depwd.gov.in, swavlambancard.gov.in, adip.depwd.gov.in, sugamyabharat.gov.in) provide official notifications and applications.",
      "General educational summaries do not substitute for formal legal counsel.",
    ],
    referenceIds: ["ref_rpwd_2016", "ref_uncrpd", "ref_depwd", "ref_sugamya"],
    language: "en",
    featured: false,
  },
  {
    slug: "stories-and-achievements-with-dignity",
    title: "Contribution, Talent & Everyday Participation Across Fields",
    section: "disability-awareness",
    topicCategory: "Inclusion & Representation",
    summary:
      "Explores participation and leadership by persons with disabilities across science, technology, sports, arts, entrepreneurship and public life—grounded in dignity rather than pity.",
    bodySections: [
      {
        heading: "Moving beyond stereotypes in storytelling",
        paragraphs: [
          "Persons with disabilities are researchers, software engineers, teachers, athletes, musicians, entrepreneurs, parents and community leaders—not a separate group defined solely by impairment.",
          "When media and educational platforms avoid pity-based narratives and 'inspiration porn' (treating ordinary everyday tasks as extraordinary simply because someone has a disability), society focuses on real talent, craft and removing systemic barriers.",
        ],
      },
      {
        heading: "Participation across diverse domains",
        paragraphs: [
          "Accessible tools and inclusive policies unlock leadership across every field:",
        ],
        bullets: [
          "Science & Technology: Blind software engineers, accessibility researchers and deaf scientists leading assistive innovation, open-source tools (such as screen readers) and inclusive AI design.",
          "Sports & Recreation: Paralympic, Deaflympic and community adaptive athletes competing with specialized wheelchairs, prostheses, acoustic balls and guides—not as charity, but as elite and recreational sport.",
          "Arts, Literature & Culture: Deaf theatre companies, tactile sculpture exhibitions, caption-first cinema and musicians using adaptive instruments.",
          "Entrepreneurship & Employment: Disability-led accessibility consultancies, inclusive cafes, engineering studios and remote-first digital careers.",
          "Community & Policy Leadership: Self-advocates and disabled persons' organizations (DPOs) shaping laws like the UNCRPD ('Nothing About Us Without Us') and RPwD Act.",
        ],
        callout: {
          title: "Privacy & consent commitment",
          body: "AccessBridge AI only publishes identifiable personal profiles, photographs or first-person stories when explicit documented permission has been obtained from the individual.",
        },
      },
    ],
    keyTakeaways: [
      "Persons with disabilities contribute across every profession, sport, art form and leadership space.",
      "Represent people as full individuals with diverse skills—avoid pity or inspiration-porn framing.",
      "Always secure explicit permission before publishing identifiable personal stories or photos.",
    ],
    referenceIds: ["ref_un_comms", "ref_uncrpd", "ref_who_global_report"],
    language: "en",
    featured: false,
  },
];

export const SEED_ARTICLES: EducationalArticle[] = RAW_ARTICLES.map((a, i) =>
  makeArticle(i, a)
);

type ResourceSeedInput = Omit<
  GovernmentResource,
  "id" | "publicationStatus" | "lastVerifiedDate" | "nextReviewDate" | "reviewedBy" | "createdAt" | "updatedAt"
>;

function makeResource(index: number, input: ResourceSeedInput): GovernmentResource {
  const ts = "2026-12-02T00:00:00.000Z";
  return {
    id: `res_${String(index + 1).padStart(3, "0")}_${input.slug.slice(0, 12)}`,
    ...input,
    publicationStatus: "published",
    lastVerifiedDate: VERIFIED_ON,
    nextReviewDate: NEXT_REVIEW_ON,
    reviewedBy: SEED_REVIEWER,
    createdAt: ts,
    updatedAt: ts,
  };
}

const RAW_RESOURCES: ResourceSeedInput[] = [
  {
    slug: "rpwd-act-2016",
    name: "Rights of Persons with Disabilities (RPwD) Act, 2016",
    shortName: "RPwD Act 2016",
    organisation: "Ministry of Law and Justice / DEPwD, Government of India",
    geographicScope: "India (National)",
    resourceKind: "law",
    whatItIs:
      "India's primary disability rights legislation, enacted in December 2016 to give effect to the UNCRPD.",
    purpose:
      "Protects equality, non-discrimination, accessibility, reasonable accommodation, inclusive education and social security across 21 specified disabilities.",
    eligibility:
      "Applies across India to persons with disabilities as defined in the Act (including specific benchmark disability provisions at >=40% certified disability).",
    applicationProcess:
      "Read the official bare Act and Rules on India Code or DEPwD; grievances regarding rights violations can be raised with State/Chief Commissioners for Persons with Disabilities.",
    requiredDocuments: [
      "Disability Certificate / UDID Card (where statutory benchmark disability status is required)",
    ],
    officialUrl: "https://www.indiacode.nic.in/",
    referenceIds: ["ref_rpwd_2016", "ref_depwd"],
  },
  {
    slug: "depwd-india",
    name: "Department of Empowerment of Persons with Disabilities (DEPwD)",
    shortName: "DEPwD",
    organisation: "Ministry of Social Justice and Empowerment, Government of India",
    geographicScope: "India (National)",
    resourceKind: "portal",
    whatItIs:
      "The nodal Central Government department responsible for disability policy, schemes, National Institutes and statutory bodies in India.",
    purpose:
      "Publishes official circulars, scheme guidelines (ADIP, DDRS, scholarships), accessibility standards and national institute directories.",
    eligibility: "Open public information portal for citizens, institutions and state governments.",
    applicationProcess:
      "Visit depwd.gov.in to browse schemes, latest office memoranda and links to central portals.",
    requiredDocuments: [],
    officialUrl: "https://depwd.gov.in/",
    referenceIds: ["ref_depwd"],
  },
  {
    slug: "adip-scheme-arjun",
    name: "ADIP Scheme (Assistance to Persons with Disabilities for Purchase/Fitting of Aids and Appliances)",
    shortName: "ADIP / ARJUN",
    organisation: "DEPwD & Implementing Agencies (ALIMCO, National Institutes, CRCs, NGOs)",
    geographicScope: "India (National)",
    resourceKind: "scheme",
    whatItIs:
      "A Central Sector Scheme providing free or subsidized durable, scientifically manufactured assistive aids and appliances.",
    purpose:
      "Enhances physical, social and psychological rehabilitation and economic independence through verified assistive devices (wheelchairs, tricycles, hearing aids, Braille/smart canes, calipers, prosthetics and eligible learning/low-vision aids).",
    eligibility:
      "Indian citizens with a valid Disability Certificate showing >=40% disability and UDID/Enrolment number, within official monthly family income limits (verify latest DEPwD/ARJUN guidelines: currently 100% subsidy up to Rs. 22,500/month and 50% subsidy from Rs. 22,501 to Rs. 30,000/month, subject to official recurrence intervals).",
    applicationProcess:
      "Register online via the ARJUN portal (adip.depwd.gov.in) using mobile OTP and UDID number, or attend an assessment & distribution camp organized by ALIMCO, National Institutes, CRCs or DDRCs.",
    requiredDocuments: [
      "UDID Card or UDID Enrolment Number",
      "Valid Disability Certificate (>=40% disability)",
      "Aadhaar Card / Enrolment (for e-KYC)",
      "Income Certificate / proof as per official norms",
      "Passport-size photographs and clinical assessment/prescription where required",
    ],
    officialUrl: "https://adip.depwd.gov.in/",
    referenceIds: ["ref_adip_arjun", "ref_depwd", "ref_alimco"],
  },
  {
    slug: "udid-swavlamban",
    name: "Unique Disability ID (UDID) — Swavlamban Portal",
    shortName: "UDID",
    organisation: "DEPwD, Ministry of Social Justice and Empowerment",
    geographicScope: "India (National)",
    resourceKind: "portal",
    whatItIs:
      "National database and centralized portal for issuing Disability Certificates and Unique Disability Identity (UDID) cards.",
    purpose:
      "Creates a single, verifiable digital and physical identity document recognized across states for government schemes, travel concessions and benefits.",
    eligibility:
      "Indian citizens with any disability covered under the RPwD Act, 2016 seeking fresh certification, renewal or digitization of an existing certificate.",
    applicationProcess:
      "Apply online at swavlambancard.gov.in (or via nearby District Medical Authority/hospital), book assessment if needed, and download e-UDID once approved.",
    requiredDocuments: [
      "Passport-size photograph and signature/thumb impression",
      "Address proof and Identity proof (e.g., Aadhaar)",
      "Existing Disability Certificate (if applying for renewal/digitization)",
    ],
    officialUrl: "https://www.swavlambancard.gov.in/",
    referenceIds: ["ref_udid", "ref_depwd"],
  },
  {
    slug: "accessible-india-campaign",
    name: "Accessible India Campaign (Sugamya Bharat Abhiyan)",
    shortName: "Sugamya Bharat",
    organisation: "DEPwD, Government of India",
    geographicScope: "India (National)",
    resourceKind: "campaign",
    whatItIs:
      "Nationwide flagship campaign launched in December 2015 to make built environments, public transport and ICT ecosystems accessible.",
    purpose:
      "Monitors accessibility audits and upgrades across government buildings, railway stations, airports, buses, websites and public TV/documents.",
    eligibility: "Applies to public infrastructure, transport authorities and government digital platforms; citizens can report barriers via the Sugamya Bharat App.",
    applicationProcess:
      "Visit sugamyabharat.gov.in or use the Sugamya Bharat mobile app to view guidelines or log accessibility gaps.",
    requiredDocuments: [],
    officialUrl: "https://sugamyabharat.gov.in/",
    referenceIds: ["ref_sugamya", "ref_depwd"],
  },
  {
    slug: "alimco",
    name: "Artificial Limbs Manufacturing Corporation of India (ALIMCO)",
    shortName: "ALIMCO",
    organisation: "Central PSU under DEPwD, Government of India",
    geographicScope: "India (Headquartered in Kanpur, nationwide regional centres)",
    resourceKind: "institution",
    whatItIs:
      "A not-for-profit Central Public Sector Enterprise manufacturing assistive aids, prosthetics, orthotics, wheelchairs, hearing aids and Braille equipment.",
    purpose:
      "Produces affordable, quality-checked assistive products and runs ADIP assessment and fitting camps across India.",
    eligibility: "Supplies institutions, state governments and eligible ADIP beneficiaries.",
    applicationProcess:
      "Browse product catalogues and regional offices at alimco.in, or apply through the ARJUN portal / local DDRC camps.",
    requiredDocuments: [
      "UDID / Disability Certificate & income proof when applying through ADIP camps",
    ],
    officialUrl: "https://www.alimco.in/",
    referenceIds: ["ref_alimco", "ref_adip_arjun"],
  },
  {
    slug: "islrtc",
    name: "Indian Sign Language Research and Training Centre (ISLRTC)",
    shortName: "ISLRTC",
    organisation: "Autonomous Institution under DEPwD, New Delhi",
    geographicScope: "India (National)",
    resourceKind: "institution",
    whatItIs:
      "India's national centre for developing, standardizing and teaching Indian Sign Language (ISL).",
    purpose:
      "Publishes free ISL dictionaries and educational videos, conducts diploma courses for ISL interpreters and teachers, and promotes bilingual education.",
    eligibility: "Online ISL dictionaries and videos are open to all; training diplomas follow published admission notices.",
    applicationProcess: "Access dictionaries, videos and admission notices directly at islrtc.nic.in.",
    requiredDocuments: [],
    officialUrl: "https://islrtc.nic.in/",
    referenceIds: ["ref_islrtc", "ref_depwd"],
  },
  {
    slug: "national-institutes-depwd",
    name: "DEPwD National Institutes (NIEPVD, AYJNISHD, NIEPMD, NILD)",
    shortName: "National Institutes",
    organisation: "DEPwD, Ministry of Social Justice and Empowerment",
    geographicScope: "India (Dehradun, Mumbai, Chennai, Kolkata & Regional Centres)",
    resourceKind: "institution",
    whatItIs:
      "Specialized national rehabilitation, clinical assessment, research and training institutes across disability domains.",
    purpose:
      "Provide multidisciplinary clinical assessment, therapy, assistive device fitting, special education resources and professional training.",
    eligibility: "Open clinical and rehabilitation services for persons with disabilities and families (consult individual institute portals for OPD timings and fees).",
    applicationProcess:
      "Visit DEPwD's institute directory or individual portals (niepvd.nic.in, ayjnishd.nic.in, niepmd.nic.in, niohkol.nic.in) to locate nearby Regional Centres (CRCs).",
    requiredDocuments: [
      "Medical records and UDID / Disability Certificate (if available) for clinic registration",
    ],
    officialUrl: "https://depwd.gov.in/",
    referenceIds: ["ref_depwd"],
  },
  {
    slug: "who-unicef-global-report-at",
    name: "WHO & UNICEF Global Report on Assistive Technology (2022)",
    shortName: "WHO/UNICEF Report",
    organisation: "World Health Organization & UNICEF",
    geographicScope: "Global",
    resourceKind: "international-guideline",
    whatItIs:
      "Landmark global evidence report on assistive technology access, barriers and policy recommendations.",
    purpose:
      "Establishes verified global baselines (>2.5 billion people in need, ~1 billion without access) and 10 actionable recommendations for governments.",
    eligibility: "Public research and policy publication (open access).",
    applicationProcess: "Read and download directly from the WHO publication portal.",
    requiredDocuments: [],
    officialUrl: "https://www.who.int/publications/i/item/9789240049451",
    referenceIds: ["ref_who_global_report", "ref_who_at"],
  },
  {
    slug: "w3c-wcag-22",
    name: "W3C Web Content Accessibility Guidelines (WCAG) 2.2",
    shortName: "WCAG 2.2",
    organisation: "World Wide Web Consortium (W3C)",
    geographicScope: "Global",
    resourceKind: "international-guideline",
    whatItIs:
      "International technical standard (October 2023) defining how to make websites and web applications accessible to persons with disabilities.",
    purpose:
      "Provides testable success criteria across Perceivable, Operable, Understandable and Robust (POUR) principles, adding criteria for cognitive, low-vision and mobile touch accessibility.",
    eligibility: "Free open technical specification for developers, designers and auditors.",
    applicationProcess: "Review guidelines and quick-reference criteria at w3.org/TR/WCAG22/.",
    requiredDocuments: [],
    officialUrl: "https://www.w3.org/TR/WCAG22/",
    referenceIds: ["ref_wcag22"],
  },
];

export const SEED_RESOURCES: GovernmentResource[] = RAW_RESOURCES.map((r, i) =>
  makeResource(i, r)
);

type CampaignSeedInput = Omit<
  AwarenessCampaign,
  "id" | "publicationStatus" | "lastVerifiedDate" | "nextReviewDate" | "reviewedBy" | "createdAt" | "updatedAt"
>;

function makeCampaign(index: number, input: CampaignSeedInput): AwarenessCampaign {
  const ts = "2026-12-02T00:00:00.000Z";
  return {
    id: `cmp_${String(index + 1).padStart(3, "0")}_${input.slug.slice(0, 12)}`,
    ...input,
    publicationStatus: "published",
    lastVerifiedDate: VERIFIED_ON,
    nextReviewDate: NEXT_REVIEW_ON,
    reviewedBy: SEED_REVIEWER,
    createdAt: ts,
    updatedAt: ts,
  };
}

const RAW_CAMPAIGNS: CampaignSeedInput[] = [
  {
    slug: "international-day-of-persons-with-disabilities",
    title: "International Day of Persons with Disabilities (IDPD)",
    observanceType: "observance",
    organiser: "United Nations",
    dateWindow: "Annual observance — 3 December every year",
    location: "Global & India",
    summary:
      "Proclaimed by the UN General Assembly in 1992 to promote the rights, dignity and well-being of persons with disabilities across all spheres of society.",
    howToParticipate:
      "Verify annual UN themes and local institution events directly on un.org or depwd.gov.in before attending.",
    officialUrl: "https://www.un.org/development/desa/disabilities/",
    isVerifiedActive: false,
    referenceIds: ["ref_uncrpd"],
  },
  {
    slug: "accessible-india-campaign-ongoing",
    title: "Accessible India Campaign (Sugamya Bharat Abhiyan)",
    observanceType: "campaign",
    organiser: "DEPwD, Government of India",
    dateWindow: "Ongoing national initiative (launched 3 December 2015)",
    location: "India (National)",
    summary:
      "Focuses on barrier-free public buildings, accessible transport and accessible websites, documents and sign-language/captioning ecosystems.",
    howToParticipate:
      "Explore official accessibility standards or report public infrastructure barriers via the Sugamya Bharat portal/app.",
    officialUrl: "https://sugamyabharat.gov.in/",
    isVerifiedActive: true,
    referenceIds: ["ref_sugamya", "ref_depwd"],
  },
  {
    slug: "international-day-of-sign-languages",
    title: "International Day of Sign Languages",
    observanceType: "observance",
    organiser: "United Nations (with national Deaf organizations & ISLRTC)",
    dateWindow: "Annual observance — 23 September every year",
    location: "Global & India",
    summary:
      "Raises awareness of the importance of sign languages in realizing the human rights of deaf people; complements ISLRTC initiatives in India.",
    howToParticipate:
      "Explore free Indian Sign Language dictionaries at islrtc.nic.in and verify local event dates with ISLRTC or local Deaf associations.",
    officialUrl: "https://islrtc.nic.in/",
    isVerifiedActive: false,
    referenceIds: ["ref_islrtc", "ref_uncrpd"],
  },
];

export const SEED_CAMPAIGNS: AwarenessCampaign[] = RAW_CAMPAIGNS.map((c, i) =>
  makeCampaign(i, c)
);
