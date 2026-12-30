export const site = {
  name: "AlekhyaStudio",
  displayName: "Alekhya Studio",
  tagline: "One eye. Every frame of your art.",
  positioning: "One eye. Three outputs.",
  mission:
    "We see artists the way artists see their art — and we build everything around that: the photograph, the film, the portfolio.",
  description:
    "Alekhya Studio captures dance through photography and videography, and builds portfolio websites for dancers, choreographers, and artists in Bangalore.",
  email: "saishashiby@gmail.com",
  phone: "+91 9986563999",
  whatsapp: "https://wa.me/9986563999",
  instagram: "https://www.instagram.com/alekhyadancephotography",
  location: "Bangalore, India",
  calendly: "https://calendly.com/",
} as const;

export const heroContent = {
  eyebrow: "Dance Photography  ·  Bangalore",
  headline: "We capture dance the way artists live it.",
  subheadline: "Let's make your next performance last.",
  lineOne: "We capture dance the way artists live it.",
  lineTwo: "Let's make your next performance last.",
  primaryCta: { label: "Book your event", href: "/contact" },
  secondaryCta: { label: "See the work", href: "/work" },
} as const;

export const whyAlekhya = {
  eyebrow: "Why Alekhya",
  title: "Why Alekhya is different",
  description: "Because your art deserves to be understood before it is captured.",
  points: [
    {
      title: "Beyond the lens",
      text: "We recognize the rhythm, emotion, and storytelling hidden within every movement.",
    },
    {
      title: "A unified visual journey",
      text: "Your memories, celebrations, and digital presence are crafted with one thoughtful creative direction.",
    },
    {
      title: "Rooted in the art form",
      text: "Led by a dancer and choreographer, Alekhya brings an insider's perspective to every frame.",
    },
  ],
} as const;

export const threeCrafts = {
  eyebrow: "Services",
  title: "One creative studio. Every piece your art deserves.",
  intro:
    "Dance photography, videography, social media, and portfolio websites—all crafted by artists who understand the stage, not just the software.",
  closing:
    "Created by artists, for artists—because great art deserves people who already speak its language",
  cards: [
    {
      title: "Dance Photography",
      tagline: "We don't capture dancers. We capture the art they leave behind.",
      description:
        "Dance photography that captures expression, movement, emotion, and every moment worth reliving—from rehearsals to standing ovations.",
      cta: { label: "See Photography", href: "/photography" },
    },
    {
      title: "Videography",
      tagline: "Every performance deserves an encore.",
      description:
        "Cinematic dance videography, performance films, highlight reels, and event coverage that keep your art moving long after the curtain falls.",
      cta: { label: "Watch Our Films", href: "/videography" },
    },
    {
      title: "Portfolio Websites",
      tagline: "Your talent deserves more than a Link in Bio.",
      description:
        "Beautiful portfolio websites for dancers, choreographers, teachers, and artists—designed to showcase your journey and help people discover your work.",
      cta: { label: "Explore Websites", href: "/websites" },
    },
    {
      title: "Social Media",
      tagline: "Turn every scroll into a front-row seat.",
      description:
        "Reels, posters, event promotions, and branded social media content that keeps your audience engaged before and after every performance.",
      cta: { label: "Explore Social Media", href: "/social-media" },
    },
  ],
} as const;

export const serviceNavLinks = [
  { href: "/photography", label: "Dance Photography" },
  { href: "/websites", label: "Portfolio Websites" },
  { href: "/videography", label: "Videography" },
  { href: "/social-media", label: "Social Media" },
] as const;

export const navLinks = [
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

export const footerLinks = [
  {
    title: "Services",
    links: [
      { href: "/photography", label: "Dance Photography" },
      { href: "/websites", label: "Portfolio Websites" },
      { href: "/videography", label: "Videography" },
      { href: "/social-media", label: "Social Media" },
    ],
  },
  {
    title: "Studio",
    links: [
      { href: "/about", label: "About the Studio" },
      { href: "/work", label: "Our Work" },
      { href: "/contact", label: "Contact" },
      { href: site.instagram, label: "Instagram", external: true },
      { href: site.whatsapp, label: "WhatsApp", external: true },
    ],
  },
] as const;
