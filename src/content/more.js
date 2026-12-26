/* Everything else from blakeschubert.com: web and brand work, experiments, live tools and the About page.
   scripts/build-work.mjs turns this into /work/<id>, /live/<id>, /about and /why-im-looking.
   Shots are [path in public/img, description, 'half' to sit two in a row]. A path ending in .mp4 is a looping video in public/video. */

export const more = [
  {
    id: 'all-campus', name: 'All Campus', kind: 'Web and brand design',
    title: 'Redesigning All Campus’s website to drive growth',
    summary: 'A modern, credible website for a growing university partner network.',
    text: ['All Campus needed a website overhaul as its university partner network grew. I replaced a dated site with a modern, credible experience built for a higher education audience.', 'We extended the design into a targeted email system to socialize new benefits. This unified approach transformed the browsing experience into a high-conversion gateway.'],
    facts: [['Timeline', '10/25'], ['Responsibilities', 'Web design, brand design']],
    shots: [
      ['more/allcampus-home', 'All Campus home page'], ['more/allcampus-hr', 'Benefits section for HR teams'], ['more/allcampus-benefits', 'Education benefits section'],
      ['more/allcampus-phones', 'Three mobile screens', 'half'], ['more/allcampus-employee', 'Employee benefits section', 'half'],
      ['more/allcampus-hand', 'The mobile site held in a hand'], ['more/allcampus-quotes', 'Customer quotes section'],
      ['more/allcampus-phone', 'Mobile home page', 'half'], ['more/allcampus-photo', 'Brand photography', 'half'],
      ['more/allcampus-news', 'News section'], ['more/allcampus-email-1', 'Benefits email', 'half'], ['more/allcampus-email-2', 'Career email', 'half'], ['more/allcampus-email', 'Benefits email in full'],
    ],
    sections: [{ h: 'Before and after the redesign', imgs: [['more/allcampus-before', 'The original All Campus home page', 'Before'], ['more/allcampus-after', 'The redesigned All Campus home page', 'After']] }],
  },
  {
    id: 'iridium', name: 'Iridium Outcomes', kind: 'Brand design',
    title: 'Creating a new brand for a different kind of healthcare consulting firm',
    summary: 'A visual identity from scratch for a new healthcare consulting firm.',
    text: ['Iridium Outcomes was launching a new healthcare consulting firm focused on working directly with health systems to turn strategy into lasting change.', 'I helped create the visual identity from scratch, including the logo, color, typography, imagery, and brand guidelines. The guidelines shown here are just a small selection from the full brand system I helped create.'],
    facts: [['Timeline', '8/25'], ['Role', 'Brand Designer']],
    shots: ['Brand identity cover', 'Logomark', 'Visual identity', 'Logo usage', 'Type system', 'Color palette', 'Messaging', 'Messaging pillars', 'Tone and voice'].map((alt, i) => [`more/iridium-${i + 1}`, alt]),
  },
  {
    id: 'american-first', name: 'American First Finance', kind: 'Brand design',
    title: 'Helping American First Finance build a more consistent brand across web and marketing',
    summary: 'A full rebrand carried across guidelines, web and marketing.',
    text: ['American First Finance went through a full rebrand to modernize its identity and create a more consistent look across the company.', 'I helped bring the new direction to life across brand guidelines, responsive web design, and marketing work. The guidelines shown here are just a small selection from the full brand system I helped create.'],
    facts: [['Timeline', '8/25'], ['Role', 'Brand Designer']],
    shots: ['Brand overview cover', 'Core values', 'Brand promise', 'Brand personality', 'Message cheat sheet', 'Say this, not this', 'Why “I Can” matters', 'Campaign image', 'Iconography', 'Printed materials'].map((alt, i) => [`more/american-first-${i + 1}`, alt]),
  },
  {
    id: 'blossom', name: 'Blossom', kind: 'Web and product concept',
    title: 'Blossom, a landing page and product concept',
    summary: 'A healthcare product concept, from AI wireframes to working code.',
    text: ['Built to explore a workflow that started with AI-generated wireframes, moved into Figma for refinement, and finished in Cursor using Figma MCP for front-end implementation. Images and video were generated with Kling AI.', 'The exercise provided a practical way to explore new tools, refine my workflow, and deepen my understanding of how design translates into code.'],
    facts: [['Tools', 'Magic Path, Figma, ChatGPT, Cursor, Mobbin']],
    live: 'blossom',
    shots: [['more/blossom-home', 'Blossom landing page'], ['more/blossom-logo', 'Blossom logo', 'half'], ['more/blossom-dock', 'The Blossom app icon beside other apps', 'half']],
    sections: [
      { h: 'My workflow', list: [['Magic Path', 'Initial concept and design ideation.'], ['Figma and Figma MCP', 'Design refinement, components and tokens.'], ['ChatGPT', 'Product requirements.'], ['Cursor', 'Code generation, with Mobbin MCP for design ideation.'], ['GitHub', 'Publishing the code base for use.']] },
      { h: 'Reimagining a healthcare management platform', p: ['Earlier in my career, I worked on a healthcare product that always felt like it had more potential than the final experience delivered. Blossom was an opportunity to revisit those ideas and explore a more modern approach.', 'The concept focuses on helping care teams manage patient information, track progress over time, and quickly access the details needed to support day-to-day decision making.'] },
      { h: 'Balancing trust and warmth', p: ['A real patient and doctor interaction was featured in the hero to bring a more human feel to the platform and connect the product back to the people using it.', 'Muted greens and warm gray tones create a calm visual foundation. The result feels modern and professional without leaning into the sterile look often found in healthcare products.'] },
      { h: 'Takeaways and learnings', list: [['Refined process', 'Created a structured workflow that connected AI tools, Figma, and development.'], ['Tool exploration', 'Learned where AI accelerates work and where design expertise is still essential.'], ['Future alignment', 'Reinforced the kind of design work I want to pursue in future roles.']] },
    ],
  },
  {
    id: 'saturday-design-system', name: 'Saturday Design System', cover: 'saturday', kind: 'Design system',
    title: 'Creating the Saturday Design System',
    summary: 'A design system built with AI-assisted workflows, started over a single Saturday.',
    text: ['Using Figma, MCP tools, and AI-assisted workflows, I built a design system to explore AI-assisted design system creation. The initial system was created over the course of a single Saturday.', 'The project deepened my understanding of design-to-development workflows, and it continues to evolve as I expand the component library.'],
    facts: [], live: 'saturday-design-system',
    shots: [['more/saturday-home', 'Saturday Design System home page']],
    sections: [{ h: 'Takeaways and learnings', list: [['Faster system creation', 'Tested how AI-assisted workflows could reduce time spent creating and organizing design system assets.'], ['Better design-to-code understanding', 'Gained a deeper understanding of how components, tokens, and patterns are implemented in code.'], ['More connected workflow', 'Linked planning, design, systems, and implementation more closely together.']] }],
  },
  { name: 'Pro Mentor', cover: 'pro-mentor', kind: 'Web design', href: '/live/pro-mentor' },
  {
    id: 'buddy', name: 'Buddy the Brave', kind: 'Interactive trading card',
    title: 'Designing a 3D interactive trading card',
    summary: 'A fantasy trading card starring my cat.',
    text: ['Inspired by my cat Buddy, I created an interactive fantasy trading card as a fun way to explore AI-assisted illustration, animation, and front-end interactions.', 'The project reimagines him as a legendary RPG-style character inspired by games like Magic: The Gathering or Yu-Gi-Oh!'],
    facts: [],
    card: ['more/buddy-card', 'Buddy the Brave trading card. HP 500, attack 80, defense 40, speed 90. Veil of Night: evade the next attack. If successful, deal 25 shadow damage to the attacker.'],
    shots: [['more/buddy-cat', 'Buddy, a black cat, lying on a patterned rug']],
  },
  {
    id: 'robots', name: 'Animated robots', kind: 'Character animation',
    title: 'Designing an animated character library',
    summary: 'A collection of animated robot avatars.',
    text: ['Using Mascot.dev and ChatGPT, I created and animated a collection of robot avatars as an exploration of AI-assisted character design.', 'Inspired by products like Duolingo, the project explored how characters can add personality and make digital experiences more memorable.'],
    facts: [],
    shots: [['robots/waving.mp4', 'Robot waving hello', 'half'], ['robots/cheering.mp4', 'Robot cheering', 'half'], ['robots/thinking.mp4', 'Robot thinking', 'half'], ['robots/overheating.mp4', 'Robot overheating', 'half'], ['robots/dizzy.mp4', 'Robot feeling dizzy', 'half'], ['robots/sad.mp4', 'Robot feeling sad', 'half']],
  },
  { name: 'Career Quest', cover: 'arcade', kind: 'Why I’m looking, as a game', href: '/why-im-looking' },
];

/** Blake's own apps, shown full screen. */
export const live = [
  { id: 'blossom', name: 'Blossom', url: 'https://illustrious-selkie-2f799e.netlify.app/', back: '/work/blossom' },
  { id: 'saturday-design-system', name: 'Saturday Design System', url: 'https://zesty-crepe-2e2ce6.netlify.app/', back: '/work/saturday-design-system' },
  { id: 'pro-mentor', name: 'Pro Mentor', url: 'https://beautiful-tapioca-2340ce.netlify.app/', back: '/#more' },
  { id: 'commands', name: 'Command Library', url: 'https://spiffy-paletas-595ba4.netlify.app/' },
  { id: 'invoice-generator', name: 'Invoice Generator', url: 'https://strong-entremet-ee1d40.netlify.app/' },
  { id: 'inspiration', name: 'Inspiration Library', url: 'https://unrivaled-dasik-b4b620.netlify.app/' },
  { id: 'ui-feedback', name: 'UI Design Feedback Tool', url: 'https://ui-radar.netlify.app/' },
  { id: 'glyph', name: 'Glyph', url: 'https://glpyh.netlify.app/' },
  { id: 'retro-tv', name: 'Retro TV', url: 'https://delightful-salmiakki-86413e.netlify.app/' },
  { id: 'bookshelf', name: 'Digital Bookshelf', url: 'https://prototype-cursor-course-1.vercel.app/prototypes/my-bookshelf' },
];

export const careerQuest = 'https://gorgeous-concha-51ddca.netlify.app/';

export const about = {
  facts: [
    ['I’m based in Cleveland', 'I’m open to hybrid roles here, as well as relocating to Michigan or working remotely.'],
    ['Designing for 6 years now', 'I’ve worked across companies of all sizes in logistics, healthcare, finance, manufacturing, and agency work.'],
    ['I’m looking for something new', 'I’m looking for a team that cares about good design, values thoughtful input, and doesn’t settle for doing the bare minimum.'],
  ],
  jobs: [
    ['cooper-carlo', 'Cooper Carlo', 'Freelance Designer', '2025 – Current', 'Work with a small, fast-paced agency to deliver branding, UI design, mobile app design and print materials across a variety of client industries.'],
    ['vizient', 'Vizient', 'Product Designer', '2022 – Current', 'Redesign enterprise healthcare platforms, partnering with product and engineering to deliver workflows and feature improvements used by thousands of clinicians.'],
    ['tql', 'Total Quality Logistics', 'Product Designer', '2021 – 2022', 'Led UX for 4+ enterprise products, prototyped solutions, streamlined workflows, and aligned closely with developers to ensure scalable, high quality releases.'],
    ['first-solar', 'First Solar', 'Digital Designer', '2020 – 2021', 'Delivered graphic design, UI design, and UX research in a fast-paced manufacturing environment, and shaped digital tools that supported critical industrial operations.'],
  ],
  certs: [['Interaction Design', 'Nielsen Norman Group', 'https://www.nngroup.com/'], ['Prototyping with Cursor', 'Design is a Party (Elizabeth Lin)', 'https://www.designisaparty.com/prototyping']],
  songs: ['3Y4rUyw7XBCK6hGHCOt6rp', '4SqWKzw0CbA05TGszDgMlc', '1DWZUa5Mzf2BwzpHtgbHPY', '32h65LacMUd5hTol2JgQOU', '75IQVo8hqI1iwVZyvkN2VT', '2enPRFda84VE2wtI8c86Uf', '5VdaMUzoQetwxQwtWAd022', '7sIx70dGj3VBiHWr0KZXfD'],
  books: [['creative-act', 'The Creative Act'], ['principles-of-ux', 'Universal Principles of UX'], ['app-icon-book', 'The iOS App Icon Book'], ['jony-ive', 'Jony Ive: The Genius Behind Apple’s Greatest Products'], ['kinfolk', 'The Kinfolk Entrepreneur'], ['grid-systems', 'Grid Systems']],
  games: [['assassins-creed-3', 'Assassin’s Creed III'], ['gta-4', 'Grand Theft Auto IV'], ['cod-4', 'Call of Duty 4: Modern Warfare'], ['burst-limit', 'Dragon Ball Z: Burst Limit'], ['forza-3', 'Forza Motorsport 3'], ['kung-fu-panda', 'Kung Fu Panda']],
  truths: [
    ['Animal person', 'I’m a big animal person and I have a black cat named Buddy.', 'True'],
    ['Serial mover', 'I’m 27 and currently in my seventh apartment. I’ve moved every year since graduating college.', 'True'],
    ['Portfolio build', 'This portfolio was built with Figma and Figma Sites.', 'The lie'],
  ],
};
