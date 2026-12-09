// EN UI microcopy: the source of truth for every dictionary (ADR 0005). Values are byte-exact copies of the
// strings that were hardcoded in components (curly ’, em/en dashes, "...", trailing spaces included);
// `en.test.ts` locks them. Declared without `as const`, so `typeof en` widens every leaf to `string`.
// Placeholders: {year} {n} {title} {status} {name} {domain}.
// Phase 5a: values from docs/content/magneto-copy-en.md (line refs in docs/reports/phase-5a-…md).
export const en = {
  common: {
    bookStrategyCall: 'Book a Free Strategy Call',
    goHome: 'Go Home',
    loading: 'Loading...',
    close: 'Close',
    privacyPolicy: 'Privacy Policy',
    skipToContent: 'Skip to main content',
  },
  nav: {
    about: 'About',
    services: 'Services',
    packages: 'Packages',
    projects: 'Projects',
    contact: 'Contact',
  },
  header: {
    logoAlt: 'Magneto',
    scheduleCall: 'Book a Strategy Call',
    menuOpen: 'Menu',
    menuClose: 'Close',
    languageSwitcher: 'Language',
    navLabel: 'Main',
  },
  home: {
    recentProjects: 'Selected Web Projects',
    projectsIntro: 'Web experiences for wellness, professional services and digital commerce — built around the needs of each business.',
  },
  services: {
    errorTitle: 'Services',
    errorBody: "Sorry, we couldn't load the services right now. Please try again later.",
    featuredBadge: 'Featured Service',
  },
  about: {
    linkedinIconAlt: 'LinkedIn Icon',
  },
  footer: {
    copyright: 'Magneto Web Consulting © {year}',
    linkedin: 'Mauricio Bayuelo on LinkedIn',
  },
  // Phase 5f §7: privacy banner + footer control, verbatim from magneto-copy-en.md (export 2026-11-17):
  // privacyChoices :930 (= footer :170 item 2), body :932, accept / reject :934 items 1-2 (item 3 = common.privacyPolicy).
  consent: {
    privacyChoices: 'Privacy choices',
    body: 'Necessary technologies help this website function. With your permission, Magneto may also use analytics to understand how the site is used and improve the experience. You can accept or reject non-essential analytics.',
    accept: 'Accept analytics',
    reject: 'Reject non-essential',
  },
  testimonials: {
    title: 'Client feedback',
  },
  featuredServices: {
    explore: 'Explore {name}',
  },
  projects: {
    emptyTitle: 'Everything unfolds in its sacred time.',
    emptySubtitle: 'We’re planting and cultivating new digital projects with wonderful clients.',
    emptyQuestion: 'Do you have a project in mind?',
  },
  projectDetail: {
    challenges: 'Challenges',
    solutions: 'Solutions',
    results: 'What Was Delivered',
    viewLiveSite: 'View {domain}',
    backToProjects: '← Back to Projects',
  },
  packages: {
    popularBadge: 'Popular',
    included: "What's included:",
    errorTitle: 'Packages',
    errorBody: "Sorry, we couldn't load the packages right now. Please try again later.",
  },
  calendly: {
    closeDialog: 'Close scheduling dialog',
    frameTitle: 'Calendly scheduling',
  },
  forms: {
    namePlaceholder: 'Your name',
    emailPlaceholder: 'you@company.com',
  },
  contactForm: {
    // 5d-lite §8 (spec docs/specs/phase-5d-lite-contact-modal.md): verbatim from docs/content/magneto-copy-en.md (export 2026-11-17).
    // Option labels for the stable codes in src/utils/inquiry.ts.
    requiredNote: 'Fields marked * are required.',
    nameLabel: 'Name',
    emailLabel: 'Email',
    websiteLabel: 'Your website (if you have one)',
    websiteHelp: 'Optional if you do not have a website yet.',
    needLabel: 'What do you need help with?',
    needOptions: {
      newSite: 'A new website or rebuild',
      fixImprove: 'Fix or improve my current website',
      care: 'Ongoing website care',
      notSure: 'Not sure yet',
    },
    messageLabel: 'What is happening with your website, and what would you like to improve?',
    messageHelp: 'A few sentences is enough.',
    budgetLabel: 'Approximate budget',
    budgetOptions: {
      under1000: 'Under C$1,000',
      from1000to3500: 'Around C$1,000–3,500',
      from3500to8000: 'Around C$3,500–8,000',
      over8000: 'More than C$8,000',
      notSure: 'Not sure yet',
    },
    budgetHelp: 'A rough range is enough. It helps me suggest a realistic next step and does not create a quote. Choose Not sure yet if you are asking about ongoing care.',
    selectPlaceholder: 'Select an option',
    submit: 'Send project details',
    privacyText: 'I’ll use the information you provide to review and respond to your project inquiry. Sending this form does not subscribe you to marketing emails.',
    successTitle: 'Thank you. Your project details were sent.',
    successBody: 'I’ll review them and reply by email with a recommended next step.',
    errors: {
      nameRequired: 'Please enter your name.',
      emailInvalid: 'Please enter a valid email address.',
      needRequired: 'Please choose what you need help with.',
      messageRequired: 'Please tell me a little about your website or project.',
      budgetRequired: 'Please choose an approximate budget, or Not sure yet.',
      sendFailed: 'Something went wrong and your message was not sent. Please try again, or book a free strategy call instead.',
      // Derived (rev 3, A6): the booking phrase inside sendFailed, rendered as a button. Must be a substring of it.
      sendFailedCta: 'book a free strategy call',
    },
  },
  contactPage: {
    preferToTalk: 'Prefer to talk?',
    supporting: {
      reply: 'I read every inquiry personally and reply by email with a recommended next step.',
      languages: 'You can write in English, French or Spanish.',
      notAQuote: 'This is not a quote or an automatic sales call.',
    },
  },
  emailModal: {
    errors: {
      emailInvalid: 'Please enter a valid email',
      subscribeFailed: 'Failed to subscribe ({status})',
      unknown: 'Subscription failed',
    },
    downloadTitle: 'Grab your free guide',
    downloadReady: 'Thanks — your guide is ready for you.',
    downloadBody: 'Enter your name and email, so we can send marketing ideas and tips.',
    checking: 'Checking...',
    download: 'Download the free guide',
    openInNewTab: 'Open guide in new tab',
    downloadUnavailable: 'Download unavailable',
    preparing: 'Preparing download...',
    pdfNotFound:
      "Sorry — we couldn't find the PDF on the source site. If this keeps happening, contact us at contact@magnetomarketing.co",
    botChallenge:
      'The file appears to be protected by the host (bot challenge). Click "Open guide in new tab" to let your browser complete the challenge and download the file.',
    nameLabel: 'Name',
    emailLabel: 'Email',
    submitting: 'Submitting...',
    continueDownload: 'Continue to Download the Guide',
  },
  // 5d-lite §5.1 / §8.1: booking dialog (variant B), verbatim from export 2026-11-17 (EN 743/748/754/755/757/946).
  // Heading = common.bookStrategyCall; website/need labels and options = contactForm.*.
  bookingModal: {
    body: 'Answer three short questions so we can focus the conversation on your website. Then choose a time for a free 30-minute call.',
    websiteHelp: 'optional',
    problemLabel: 'What is the main website problem or goal?',
    problemHelp: 'One or two sentences is enough.',
    continue: 'Continue to scheduling',
    // B2 (D-1): true only once V1 + V2 confirm the answers reach Calendly (spec §5.3, AC-13).
    privacyText:
      'Your answers are passed to Calendly with your booking to prepare for the call. Calendly will ask for your name and email to schedule it. Booking a call does not subscribe you to marketing emails.',
  },
  notFound: {
    metaTitle: '404: This page could not be found.',
    heading: '404',
    body: 'This page could not be found.',
  },
  projectNotFound: {
    metaTitle: 'Project Not Found',
    heading: 'Project Not Found',
    body: "The project you're looking for doesn't exist or may have been moved.",
    viewAll: 'View All Projects',
  },
  // Shown only when a CMS field is empty or the fetch fails (spec §1b, Decision E).
  cmsFallback: {
    leadMagnet: {
      overTitle: 'Not ready to book a call?',
      title: 'Download our free guide:',
      subtitle: '5 Mistakes That Kill Funnel Conversions',
    },
    requestQuote: 'Request Free Quote',
    finalCta: {
      title: 'Start with a conversation.',
      subtitle: 'Share what is and is not working with your website. Magneto will help determine whether the sensible next step is a new website, a focused fix, ongoing care — or no major intervention yet.',
    },
    heroImageAlt: 'Hero Image',
    socialIconAlt: 'Social Icon',
    galleryImageAlt: 'Gallery image {n}',
  },
  meta: {
    site: {
      fallbackTitle: 'Magneto Web Consulting',
      fallbackDescription: 'Magneto builds, fixes and maintains websites for Montreal service businesses. Strategy, UX/UI and development with direct founder involvement, in English, French and Spanish.',
    },
    home: {
      title: 'Website Design & Development in Montreal | Magneto',
      description: 'Magneto builds, fixes and maintains websites for Montreal service businesses. Strategy, UX/UI and development with direct founder involvement, in English, French and Spanish.',
    },
    services: {
      title: 'Website Services in Montreal | Build, Fix & Care | Magneto',
      description: 'Website design, development, optimization and ongoing care for Montreal service businesses. BUILD, FIX and CARE with direct founder involvement.',
    },
    packages: {
      title: 'Website Design Pricing in Montreal | Magneto',
      description: 'Website pricing for Montreal service businesses. Landing pages from C$3,500, full websites typically C$5,000–8,000. Fixes start at C$1,000; care starts at C$200/month.',
    },
    projects: {
      title: 'Web Design Projects in Montreal | Magneto',
      description: 'Selected website projects by Magneto Web Consulting in Montreal: web experiences for wellness, professional services and digital commerce.',
    },
    about: {
      title: 'About Magneto | Montreal Web Consulting',
      description: 'Meet Mauricio Bayuelo, founder of Magneto Web Consulting in Montreal. Web strategy, UX/UI and development for service businesses in English, French and Spanish.',
    },
    contact: {
      title: 'Contact Magneto | Website Projects in Montreal',
      description: 'Contact Magneto Web Consulting in Montreal. Tell me what you need built, fixed or maintained and get a clear next step, in English, French or Spanish.',
    },
    // Privacy route (spec §4): magneto-copy-en.md:897 / :899 (export 2026-11-17).
    privacy: {
      title: 'Privacy Policy | Magneto Web Consulting',
      description: 'How Magneto Web Consulting collects, uses and protects personal information submitted through this website, and how to contact the Privacy Officer.',
    },
    project: {
      title: '{title} | Magneto Projects',
    },
    // Case-study pages by slug (5b §6): see CASE_STUDY_KEYS in src/utils/page-metadata.ts.
    caseStudies: {
      dangel: {
        title: 'Dangel Wellness — Trilingual Website | Magneto',
        description: 'A French, English and Spanish website for a Montreal wellness professional: clear service information, booking and contact paths, and owner-editable content.',
      },
      trepied: {
        title: 'Trépied — Video Studio Website | Magneto',
        description: 'A trilingual website for a Montreal video production studio, built to present its services and productions and lead clients to a call or quote request.',
      },
      shamanicca: {
        title: 'Shamanicca — Online Shop & Blog (Own Project) | Magneto',
        description: "Magneto's own project: an online shop and blog in one website, with one search across products and articles and a newsletter signup.",
      },
    },
  },
  carte: {
    meta: {
      title: 'Mauricio Bayuelo · Magneto',
      description: 'Founder of Magneto, a Montreal web consultancy. Save my contact and get 3 concrete ideas for your website.',
    },
    portraitAlt: 'Mauricio Bayuelo',
    role: 'Founder of Magneto · Montréal',
    statement: 'Website strategy, design and development for service businesses.',
    chips: {
      languages: 'FR · EN · ES',
      work: 'See my work ↓',
    },
    saveContact: 'Save my contact',
    offer: {
      eyebrow: 'Free · 5 business days',
      title: '3 concrete ideas to improve your website.',
      noSite: "No website yet? I'll send you the essentials your first site needs instead.",
      cta: 'Get my ideas',
    },
    bookCall: 'Book a call',
    services: {
      heading: 'What I do',
    },
    work: {
      heading: 'Work',
      swipeHint: 'Swipe →',
      listLabel: 'Work',
      seeAll: 'See all work',
      imageAlt: '{title} website homepage',
      lines: {
        dangel: 'A trilingual website for a Montreal wellness professional.',
        trepied: 'A website for a Montreal video production studio.',
        shamanicca: 'Magneto project · online shop and blog',
      },
    },
    closing: {
      title: "Let's start with a conversation.",
      body: 'You work directly with me, from strategy to launch.',
      bookCall: 'Book a call',
      emailAction: 'Email',
      phoneDisplay: '514-415-4887',
      phoneAction: 'Text me',
      linkedinLabel: 'LinkedIn',
      linkedinName: 'Mauricio Bayuelo on LinkedIn',
      vcardLabel: 'Save my contact',
      vcardAction: 'vCard',
    },
    footer: {
      copyright: '© Magneto',
    },
    confirm: {
      statusTitle: 'My contact is ready',
      statusBody: 'On iPhone, add it from the preview. On Android, open the downloaded file.',
      title: "While you're here: want 3 concrete ideas for your website?",
      back: 'No thanks, back to the page',
      backAfterSuccess: 'Back to the page',
    },
    form: {
      websiteLabel: 'Your website',
      websitePlaceholder: 'example.com',
      noSiteLabel: "I don't have a website yet",
      emailLabel: 'Email',
      emailPlaceholder: 'you@example.com',
      newsletterLabel: "I'd also like occasional emails from Magneto Web Consulting about website tips and services. I can unsubscribe at any time.",
      privacyLine: 'Your ideas are sent by email. Requesting them does not subscribe you to marketing emails.',
      privacyLineWithNewsletter: 'Your ideas are sent by email. Requesting them does not subscribe you to marketing emails; the newsletter is optional.',
      identificationLine: 'Magneto Web Consulting · 10-6295 Boyer Street, Montreal, QC H2S 2J2 · contact@magnetomarketing.co',
      privacyLinkText: 'Privacy policy',
      submit: 'Get my ideas',
      submitting: 'Sending…',
      successTitle: 'Got it, thanks!',
      successBody: 'Your ideas will reach {email} within 5 business days.',
      errors: {
        website: "Enter your website address (e.g. example.com), or tick “I don't have a website yet.”",
        email: 'Enter a valid email (e.g. you@example.com).',
        generic: 'Something went wrong. Try again, or email me at contact@magnetomarketing.co.',
        network: 'No connection. Check your network and try again.',
      },
    },
    vcard: {
      title: 'Founder',
      note: 'Websites for Montreal service businesses · FR · EN · ES',
    },
  },
};
