/** All visible copy lives here. */
export const site = {
  name: "Sterling",
  fullName: "Sterling Applications",
  /** Where the site will live. Sharing images and search engines need the full address. */
  url: "https://sterlingapplications.co.uk",
  email: "contact@sterlingapplications.co.uk",
  location: "London · International",

  /** Shown in browser tabs, search results and shared links, not on the page. */
  meta: {
    title: "Sterling Applications | Commercial Strategy & Project Delivery",
    /** Matches the words on the sharing image. */
    shareTitle: "Sterling Applications | Commercial strategy, put to work",
    description:
      "Sterling helps new ventures and established businesses shape opportunities, set a clear commercial strategy and deliver projects, in London and internationally.",
  },

  menu: [
    { label: "Overview", href: "#overview" },
    { label: "Commercial Strategy", href: "#strategy" },
    { label: "Project Delivery", href: "#delivery" },
    { label: "Contact", href: "#contact" },
  ],

  hero: {
    headlineTop: ["Commercial", "strategy."],
    headlineBottom: "Put to work.",
    action: "Explore us",
    scrollCue: "Scroll to shape what’s next.",
    gauge: "Distance to Growth",
  },

  overview: {
    tag: "Who We Are",
    title:
      "Sterling combines strategic advisory with its own holdings in private businesses, with activities across its international hubs.",
    text: "We work with new ventures and established businesses to shape opportunities, make clear commercial decisions and carry them through to delivery.",
    launch: "Ready to launch ?",
  },

  strategy: {
    tag: "Strategic Focus",
    title: "Commercial strategy",
    text: "Understanding what’s worth pursuing, shaping the offering and establishing how it works commercially. Clear priorities, sound business models and\u00a0a\u00a0practical direction.",
    action: "Discuss an opportunity",
  },

  /** `short` labels are used on phones. `level` is how full the bar rests, from 0 to 1. */
  diagram: {
    title: "Commercial Direction",
    sourcesCaption: "Core Capabilities",
    outcomesCaption: "Business Outcomes",
    sources: [["New Ventures"], ["Established", "Businesses"], ["Opportunities"]],
    outcomes: [
      { label: "Clear Priorities", short: "Priorities", level: 0.43 },
      { label: "Business Models", short: "Model", level: 0.58 },
      { label: "Commercial Clarity", short: "Clarity", level: 0.87 },
      { label: "Practical Direction", short: "Direction", level: 0.52 },
      { label: "Defined Strategy", short: "Strategy", level: 0.35 },
    ],
  },

  delivery: {
    tag: "Project Delivery",
    title:
      "Turning strategic decisions into action. Defining the work, bringing together the right expertise and carrying projects through to completion.",
    steps: [
      {
        icon: "document",
        title: "Define the Work",
        text: "Establishing the scope, priorities and direction of each project.",
      },
      {
        icon: "team",
        title: "Bring Expertise",
        text: "Connecting the right people and capabilities to the work.",
      },
      {
        icon: "merge",
        title: "Coordinate Delivery",
        text: "Aligning activities and moving the project forward.",
      },
      {
        icon: "complete",
        title: "Complete the Work",
        text: "Carrying decisions through to practical outcomes.",
      },
    ],
  },

  contact: {
    title: "Cross the horizon.",
    text: [
      "Have an opportunity worth pursuing?",
      "Let’s make the right decisions and put your next move into action.",
    ],
    field: "Enter your email address",
    action: "Start a conversation",
    /** Fills in the email that the button opens. The visitor's address follows `body`. */
    mail: { subject: "Start a conversation", body: "My email address:" },
  },

  footer: {
    text: "We shape commercial opportunities into clear strategies and purposeful action. From defining what’s worth pursuing to delivering what matters.",
    links: [
      { label: "About", href: "#overview" },
      { label: "Commercial Strategy", href: "#strategy" },
      { label: "Project Delivery", href: "#delivery" },
    ],
    details: ["Company number: 09553489", "Registered office: 124 City Road, London, EC1V 2NX."],
    company: "Sterling Applications Ltd.",
  },

  notFound: {
    metaTitle: "Page not found",
    title: "This page is past the horizon.",
    text: "The address may have changed, or it was never here.",
    action: "Back to Sterling",
  },
} as const;
