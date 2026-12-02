/**
 * Interactive educational data for the Disability Awareness & Inclusion Centre
 * and Assistive Technology Hub FAQs.
 *
 * All factual claims and legal/statutory descriptions reference primary sources
 * (WHO/UNICEF 2022, India Code RPwD Act 2016, UNCRPD, UN Disability-Inclusive
 * Communications Guidelines, W3C WCAG 2.2, ISLRTC).
 */

export interface MythFactItem {
  id: string;
  topic: string;
  myth: string;
  fact: string;
  whyMisleading: string;
  referenceTitle: string;
  referenceUrl: string;
}

export const MYTHS_VS_FACTS: MythFactItem[] = [
  {
    id: "myth-dependence",
    topic: "Independence & Support",
    myth: "Disability always means complete dependence on others.",
    fact: "Most persons with disabilities live, learn, work and make decisions independently when barriers are removed and appropriate assistive tools or reasonable accommodations are available.",
    whyMisleading:
      "Confuses needing an accessible environment or occasional support with lacking agency or capability. Every person in society relies on tools and infrastructure (roads, glasses, elevators).",
    referenceTitle: "UNCRPD & WHO/UNICEF Global Report on Assistive Technology (2022)",
    referenceUrl: "https://www.who.int/publications/i/item/9789240049451",
  },
  {
    id: "myth-careers",
    topic: "Employment & Careers",
    myth: "People with disabilities cannot participate in professional or leadership careers.",
    fact: "Persons with disabilities succeed across engineering, medicine, law, education, arts, public administration and entrepreneurship when hiring and workplaces are accessible.",
    whyMisleading:
      "Exclusion usually comes from inaccessible hiring portals, inflexible workspaces or employer assumptions—not lack of professional competence.",
    referenceTitle: "Rights of Persons with Disabilities Act, 2016 (Chapter IV) & UNCRPD",
    referenceUrl: "https://www.un.org/development/desa/disabilities/",
  },
  {
    id: "myth-braille",
    topic: "Visual Impairment",
    myth: "Every person with a visual impairment reads Braille.",
    fact: "Many people with visual impairments have usable low vision and prefer large print, screen magnification or contrast settings; others rely primarily on audio screen readers, while many blind and deafblind people use Braille.",
    whyMisleading:
      "Treats visual impairment as uniform instead of a wide spectrum of sight levels, onset ages and personal tool preferences.",
    referenceTitle: "WHO Assistive Technology Fact Sheet",
    referenceUrl: "https://www.who.int/health-topics/assistive-technology",
  },
  {
    id: "myth-sign-language",
    topic: "Deafness & Hearing Loss",
    myth: "All deaf and hard-of-hearing people use sign language.",
    fact: "Communication preferences vary widely: many Deaf community members use Indian Sign Language (or another national sign language) as a primary language, while others rely on spoken language, hearing aids, cochlear implants, lip-reading or live captions.",
    whyMisleading:
      "Assumes one communication channel fits everyone and overlooks the difference between Deaf cultural sign-language identity and late-deafened or hard-of-hearing experiences.",
    referenceTitle: "ISLRTC & UN Disability-Inclusive Communications Guidelines",
    referenceUrl: "https://islrtc.nic.in/",
  },
  {
    id: "myth-accessibility-benefit",
    topic: "Universal Design",
    myth: "Accessibility only benefits a tiny group of persons with disabilities.",
    fact: "Accessibility features benefit everyone: step-free ramps help parents with strollers and older adults; captions help people in noisy cafés or quiet libraries; clear plain text helps non-native speakers and stressed readers.",
    whyMisleading:
      "Frames inclusion as an isolated niche cost rather than universal design that improves usability and safety across the whole lifespan.",
    referenceTitle: "W3C Web Content Accessibility Guidelines (WCAG) 2.2",
    referenceUrl: "https://www.w3.org/TR/WCAG22/",
  },
  {
    id: "myth-at-severity",
    topic: "Assistive Technology",
    myth: "Assistive technology is useful only for severe disabilities.",
    fact: "Assistive products range from everyday reading glasses, ergonomic pens and smartphone text-to-speech to wheelchairs and screen readers, supporting mild, temporary, fluctuating and severe needs alike.",
    whyMisleading:
      "Restricts assistive technology to specialized medical equipment and stops people with mild or temporary impairments from using simple helpful tools.",
    referenceTitle: "WHO & UNICEF Global Report on Assistive Technology (2022)",
    referenceUrl: "https://www.who.int/publications/i/item/9789240049451",
  },
  {
    id: "myth-aac-speech",
    topic: "AAC & Speech",
    myth: "Using picture boards or AAC apps stops children from learning to speak.",
    fact: "Clinical evidence shows Augmentative and Alternative Communication supports language development, reduces frustration and never prevents natural speech when speech is physically possible.",
    whyMisleading:
      "Delays giving non-speaking children reliable communication while waiting for speech alone.",
    referenceTitle: "WHO Assistive Technology Guidance",
    referenceUrl: "https://www.who.int/health-topics/assistive-technology",
  },
];

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sourceLabel: string;
}

export const AWARENESS_QUIZ: QuizQuestion[] = [
  {
    id: "q-social-model",
    question:
      "Under the Social Model of disability and the UNCRPD, what primarily disables a wheelchair user from entering a public building with only stairs?",
    options: [
      "The person's medical condition alone",
      "The unaccommodating built environment (lack of a safe ramp or lift)",
      "A lack of motivation to climb stairs",
      "Using a manual rather than powered wheelchair",
    ],
    correctIndex: 1,
    explanation:
      "The Social Model distinguishes between an individual's impairment and the disabling barriers created by inaccessible buildings, attitudes and systems.",
    sourceLabel: "UNCRPD (2006) & RPwD Act (2016)",
  },
  {
    id: "q-rpwd-count",
    question:
      "How many specified disability categories are listed in the Schedule of India's Rights of Persons with Disabilities (RPwD) Act, 2016?",
    options: ["7 categories", "12 categories", "21 categories", "5 categories"],
    correctIndex: 2,
    explanation:
      "The RPwD Act, 2016 expanded statutory recognition in India from 7 categories (under the 1995 Act) to 21 specified disabilities.",
    sourceLabel: "India Code — RPwD Act, 2016",
  },
  {
    id: "q-etiquette-assist",
    question:
      "You see a blind person waiting near a busy street crossing. What is the most respectful first step?",
    options: [
      "Take their arm immediately and guide them across without speaking",
      "Address them calmly, introduce yourself and ask if they would like assistance",
      "Grab their white cane to steer them",
      "Speak loudly to their companion instead",
    ],
    correctIndex: 1,
    explanation:
      "Always ask before helping and wait for consent. Never grab someone's body, white cane or wheelchair without permission.",
    sourceLabel: "UN Disability-Inclusive Communications Guidelines",
  },
  {
    id: "q-who-at",
    question:
      "According to the WHO & UNICEF Global Report on Assistive Technology (2022), roughly how many people worldwide need at least one assistive product?",
    options: [
      "Around 100 million",
      "Around 500 million",
      "More than 2.5 billion",
      "About 50 million",
    ],
    correctIndex: 2,
    explanation:
      "WHO & UNICEF (2022) report that more than 2.5 billion people globally need one or more assistive products, and nearly 1 billion still lack access.",
    sourceLabel: "WHO & UNICEF Global Report on Assistive Technology (2022)",
  },
  {
    id: "q-aac-etiquette",
    question:
      "When conversing with someone who uses an AAC communication board or speech-generating device, what should you do?",
    options: [
      "Finish their sentences quickly to save time",
      "Wait patiently, look at the person (not just the helper) and let them complete their thought",
      "Take the tablet away and type for them",
      "Speak only to the person accompanying them",
    ],
    correctIndex: 1,
    explanation:
      "Give AAC users unhurried time to compose messages, address them directly, and never guess or interrupt unless invited.",
    sourceLabel: "UN Disability-Inclusive Communications Guidelines",
  },
  {
    id: "q-wcag-captions",
    question:
      "Why does WCAG 2.2 require captions for pre-recorded videos with audio and clear contrast on websites?",
    options: [
      "Only for compliance paperwork",
      "So people who are deaf, hard of hearing or have low vision can perceive information equally—and others benefit in noisy or bright settings",
      "Because screen readers cannot read HTML text",
      "Only for mobile phones",
    ],
    correctIndex: 1,
    explanation:
      "WCAG's Perceivable principle ensures essential audio and visual information is available in accessible alternative formats.",
    sourceLabel: "W3C WCAG 2.2 (2023)",
  },
];

export interface ChecklistItem {
  id: string;
  area: "Physical & Transport" | "Digital & Web" | "Communication & Meetings" | "Culture & Etiquette";
  label: string;
  tip: string;
}

export const ACCESSIBILITY_CHECKLIST: ChecklistItem[] = [
  {
    id: "chk-ramp",
    area: "Physical & Transport",
    label: "Step-free entrance with safe ramp slope and unobstructed hallways",
    tip: "Avoid blocking ramps or tactile paving with parked bikes, signs or furniture.",
  },
  {
    id: "chk-toilet",
    area: "Physical & Transport",
    label: "Accessible washroom unlocked, clearly signed and free of stored boxes",
    tip: "Accessible restrooms must never be used as storage closets.",
  },
  {
    id: "chk-keyboard",
    area: "Digital & Web",
    label: "All interactive buttons, forms and menus work using Tab, Enter and Escape alone",
    tip: "Test your website or form for 3 minutes without touching the mouse.",
  },
  {
    id: "chk-alt",
    area: "Digital & Web",
    label: "Meaningful alt text added to images, charts and event posters",
    tip: "Include dates, venue, times and registration links in poster text/alt descriptions.",
  },
  {
    id: "chk-contrast",
    area: "Digital & Web",
    label: "High colour contrast and resizable text (up to 200%) without layout overlap",
    tip: "Never use colour alone (e.g., red vs green) to convey status or errors.",
  },
  {
    id: "chk-captions",
    area: "Communication & Meetings",
    label: "Captions and transcripts provided for videos, webinars and online classes",
    tip: "Use a clear close microphone so live captions stay accurate.",
  },
  {
    id: "chk-plain",
    area: "Communication & Meetings",
    label: "Clear headings, simple language and accessible digital documents (not image-only PDFs)",
    tip: "Export PDFs with selectable text and heading tags rather than scanning paper.",
  },
  {
    id: "chk-ask-first",
    area: "Culture & Etiquette",
    label: "Ask before offering physical help and address the person directly",
    tip: "Respect wheelchairs, white canes and AAC devices as personal space.",
  },
];

export interface LearningChallenge {
  id: string;
  title: string;
  duration: string;
  steps: string[];
  goal: string;
}

export const INCLUSION_CHALLENGES: LearningChallenge[] = [
  {
    id: "chl-keyboard",
    title: "3-Minute Keyboard-Only Check",
    duration: "3 mins",
    steps: [
      "Set your mouse or trackpad aside on any webpage you visit or manage.",
      "Press Tab and Shift+Tab to move through links, buttons and forms.",
      "Notice whether you can always see where focus is and reach every control.",
    ],
    goal: "Experience why visible focus rings and semantic buttons matter.",
  },
  {
    id: "chl-alt-text",
    title: "Write One Descriptive Alt Text",
    duration: "2 mins",
    steps: [
      "Pick a poster or photo you plan to share on social media or in class.",
      "Write 1–2 plain sentences stating what is shown and any text inside the image.",
      "Avoid starting with 'Image of…' unless the medium itself matters.",
    ],
    goal: "Make visual announcements immediately readable by screen-reader users.",
  },
  {
    id: "chl-captions",
    title: "Check Captions & Audio Clarity",
    duration: "3 mins",
    steps: [
      "Turn on captions on an educational video or video call.",
      "Check whether speaker changes, technical words and sound cues are accurate.",
      "In meetings, encourage one speaker at a time so captions stay legible.",
    ],
    goal: "Improve comprehension for deaf, hard-of-hearing and multilingual peers.",
  },
];

export interface RpwdCategoryGroup {
  group: string;
  items: string[];
}

export const RPWD_2016_DISABILITIES: RpwdCategoryGroup[] = [
  {
    group: "I. Physical Disability",
    items: [
      "1. Locomotor Disability (including leprosy cured persons, cerebral palsy, dwarfism, muscular dystrophy, acid attack victims)",
      "2. Leprosy Cured Person",
      "3. Cerebral Palsy",
      "4. Dwarfism",
      "5. Muscular Dystrophy",
      "6. Acid Attack Victims",
    ],
  },
  {
    group: "II. Visual Impairment",
    items: ["7. Blindness", "8. Low-vision"],
  },
  {
    group: "III. Hearing Impairment",
    items: ["9. Deaf", "10. Hard of Hearing"],
  },
  {
    group: "IV. Speech & Language Disability",
    items: ["11. Speech and Language Disability"],
  },
  {
    group: "V. Intellectual & Learning Disabilities",
    items: [
      "12. Intellectual Disability",
      "13. Specific Learning Disabilities",
      "14. Autism Spectrum Disorder",
    ],
  },
  {
    group: "VI. Mental Behaviour",
    items: ["15. Mental Illness"],
  },
  {
    group: "VII. Chronic Neurological Conditions",
    items: ["16. Multiple Sclerosis", "17. Parkinson's Disease"],
  },
  {
    group: "VIII. Blood Disorders",
    items: ["18. Haemophilia", "19. Thalassemia", "20. Sickle Cell Disease"],
  },
  {
    group: "IX. Multiple Disabilities",
    items: ["21. Multiple Disabilities (including deaf-blindness)"],
  },
];

export interface HubFaqItem {
  question: string;
  answer: string;
}

export const HUB_FAQS: HubFaqItem[] = [
  {
    question: "Is assistive technology always expensive or electronic?",
    answer:
      "No. Assistive technology includes low-tech and non-electronic tools such as white canes, laminated communication boards, adaptive spoons, button hooks, walkers and doorway ramps, alongside free built-in software like screen readers, magnification and live captions.",
  },
  {
    question: "Can one product work for everyone with the same disability?",
    answer:
      "No. Individual needs, home and school environments, languages, comfort and personal preferences vary widely. Clinical assessments and product trials help match the right solution to each person.",
  },
  {
    question: "How can eligible persons in India access subsidized assistive devices?",
    answer:
      "Under DEPwD's ADIP Scheme (adip.depwd.gov.in) and ALIMCO (alimco.in), eligible Indian citizens with >=40% certified disability, a UDID card/enrolment and income within official ceilings can apply for free or subsidized aids. Always verify the latest guidelines on official .gov.in portals.",
  },
  {
    question: "Are AccessBridge AI's interactive tools a substitute for medical or legal advice?",
    answer:
      "No. Our educational pages and built-in assistants support learning, awareness and everyday productivity, but clinical device fittings (such as hearing aids, cochlear implants, prosthetics or custom seating) and legal decisions should always involve qualified specialists and official portals.",
  },
];
