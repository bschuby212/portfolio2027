/* The three case studies. One source for the tornado on the home page and for the pages in /work:
     /work/<id>        the summary (cover, the four `shots`, `intro`, `facts`, `outcomes`)
     /work/<id>/full   the full case study (`sections`, in order)
   Order here is the order in the tornado, and four `shots` per project is what makes the copy change every four images.
   A section is stacked text and images by default. `row: true` scrolls its images sideways; `wall: [...]` is a fixed image wall.
   Images are [path in public/img, description, optional label]. Don't use an image twice on one page: the build stops if you do.
   Copy comes from blakeschubert.com; the Altrion pages also use the Fable Creative copy. */

export const projects = [
  {
    id: 'altrion-connect',
    name: 'Altrion Connect',
    summary: 'A clearer way for healthcare teams to manage data acquisitions, monitor scheduled transfers and resolve exceptions across hundreds of facilities.',
    title: 'Modernizing how hundreds of healthcare facilities manage data acquisitions',
    intro: 'Altrion Connect is an enterprise platform that collects and transfers clinical, operational, and financial data across hundreds of healthcare facilities. I led the modernization of the platform, giving teams a clearer way to manage data acquisitions, monitor data health, track scheduled transfers, and resolve data exceptions.',
    facts: [['Role', 'Lead Product Designer'], ['Timeline', '9/26 – 11/26'], ['Industry', 'Healthcare technology']],
    shots: [
      ['altrion-calendar', 'Altrion Connect acquisition calendar'],
      ['altrion-lineage', 'Altrion Connect data lineage diagram'],
      ['altrion-coverage', 'Altrion Connect data coverage by facility'],
      ['altrion-exception-detail', 'Altrion Connect exception details panel'],
    ],
    outcomes: {
      title: 'What the redesign makes easier',
      list: [
        ['Knowing where to start', 'Completed and failed transfers, upcoming activity and items requiring attention sit together in one overview.'],
        ['Seeing what runs when', 'The calendar places transfers at their scheduled times, with status shown in text and color.'],
        ['Following the data', 'A lineage diagram connects each schedule to its servers, queries and destination tables.'],
        ['Resolving exceptions', 'Issues are organized by status, and opening one keeps the wider queue in view.'],
      ],
    },
    sections: [
      { h: 'Make the important work visible first', p: ['The original dashboard presented a long list of collapsed facility records. The redesigned overview brings completed and failed transfers, upcoming activity and items requiring attention into a more focused starting point.'] },
      { h: 'Give scheduled activity a sense of time', p: ['The calendar places transfers at their scheduled times and identifies each status with text and color. A structured history then shows each run, its facility, start time, duration and status together.'], imgs: [['tornado/altrion-calendar', 'Acquisition calendar'], ['cases/altrion-schedule-history', 'Schedule history table']] },
      { row: true, h: 'From the facility to the table', imgs: [['tornado/altrion-coverage', 'Data coverage, grouped by facility'], ['cases/altrion-integrations', 'Connected sources and their latest sync'], ['tornado/altrion-lineage', 'Lineage, from schedule to destination table']] },
      { h: 'Resolve an issue without losing the bigger picture', p: ['Exceptions are organized by status on a board. Selecting an issue opens its cause, ownership and timeline while keeping the wider queue in view.'], imgs: [['cases/altrion-exceptions', 'Data exceptions board'], ['tornado/altrion-exception-detail', 'Exception details']] },
    ],
  },
  {
    id: 'vendor-bridge',
    name: 'Vendor Bridge',
    summary: 'A full course correction for a contract and invoicing platform, rebuilt around customer feedback to save a multimillion-dollar contract.',
    title: 'Saving a multimillion-dollar contract with an invoicing platform redesign',
    intro: 'VendorBridge was built to manage service contracts and invoicing, but after a year of dev led design it was confusing, incomplete, and losing trust. I stepped in to lead a course correction. Partnering with business stakeholders, developers, and end users, I rebuilt workflows, simplified invoicing, and set up a clear design system driven by voice of customer feedback.',
    facts: [['Role', 'UX/UI Designer'], ['Timeline', '8/25 – 10/25'], ['Team', '1 Designer, 1 Product Manager, 10 Developers, 2 QA']],
    shots: [
      ['vendor-invoice', 'Vendor Bridge invoice details'],
      ['vendor-create-contract', 'Vendor Bridge contract creation'],
      ['vendor-queue', 'Vendor Bridge invoice queue'],
      ['vendor-contract', 'Vendor Bridge contract details'],
    ],
    outcomes: {
      title: 'What changed and why it mattered',
      list: [
        ['A better experience', 'Acted on voice of customer feedback and validated changes through ongoing user research.'],
        ['Stakeholder confidence', 'Regained through a clear product direction, regular collaboration, and consistent progress throughout the project.'],
        ['Closer work with developers', 'Designed with implementation in mind and worked closely with them throughout the build.'],
        ['A stronger foundation', 'Made future features easier to design, build, and expand.'],
      ],
    },
    sections: [
      { h: 'The situation', p: ['After a failed release, the client set up a two-day on-site to review the product. Two years of development had produced something they couldn’t actually use. The workflows were broken and the invoicing was a mess.', 'It was clear a total redesign was needed, so I stepped in to lead a course correction and rebuilt VendorBridge from the ground up using customer feedback.'] },
      { h: 'Our plan for rebuilding', p: ['Before redesigning the core screens, we needed a solid foundation. I worked with product stakeholders to map each role, identify pain points, and make sure we didn’t repeat the same mistakes. Instead of forcing everything into three screens, we redesigned the product around three roles.'], list: [['Procurement', 'Creates and manages service contracts, defining scope, terms, and approval rules.'], ['Supplier', 'Submits invoices tied to approved contracts, and responds to disputes with documentation or corrections.'], ['Reviewer', 'Approves, denies, or disputes invoices, and works with the supplier to resolve them.']] },
      { h: 'Constraints and solutions', p: ['An outsourced development team, a tight timeline and a complete rebuild shaped the project from start to finish.'], list: [['Staying close to the build', 'I attended all agile ceremonies, held sprint reviews, and spoke with developers to learn constraints before designing.'], ['Reusable page patterns', 'We had to redesign the product screen by screen, so I made patterns that repeated and aligned them with technical constraints early.']] },
      { h: 'What wasn’t working?', p: ['The feedback from the on-site could be summarized into four items.'], list: [['No clear next step', 'The interface lacked guidance and enough context to help people complete common tasks.'], ['It felt like internal software', 'Many users weren’t technical, and didn’t recognize the invoices and contracts they worked with.'], ['Missing features', 'There was no way to dispute an invoice, which forced manual workarounds.'], ['Spreadsheets everywhere', 'Uploading an invoice meant downloading and re-uploading an Excel file.']] },
      { h: 'An invoice that looks like an invoice', p: ['Our first pass cleaned up the interface, but it still didn’t look or feel like a real invoice. Because many users weren’t technical, we kept refining the layout through multiple rounds of feedback until it felt familiar and easy to understand.'], imgs: [['cases/vendor-invoice-before', 'The original invoice screen', 'Before'], ['cases/vendor-invoice-first', 'The first redesign of the invoice screen', 'First pass'], ['tornado/vendor-invoice', 'The final invoice screen', 'Final']] },
      { h: 'Built-in disputes', p: ['The original product had no way to dispute an invoice. I introduced a dedicated dispute flow that let suppliers, reviewers, and procurement resolve issues without leaving the product.'], imgs: [['cases/vendor-dispute-flow', 'Dispute resolution flow diagram'], ['cases/vendor-dispute', 'Dispute window over an invoice']] },
      { h: 'Faster invoice submission', p: ['Submitting an invoice no longer required an Excel file. Users completed a dedicated screen that looked and felt like a real invoice.', 'They could also upload one, where OCR extracted the key information, then quickly review and correct the results before submitting.'], imgs: [['cases/vendor-create-invoice', 'Create a new invoice screen'], ['cases/vendor-ocr', 'Invoice upload with OCR review']] },
      { h: 'Contracts, split into two clear tasks', p: ['The original page combined contract creation and contract management into one screen, making both harder to use. Splitting them gave each screen a clear purpose, and the details page reused the invoice layout to keep the product consistent.'], imgs: [['cases/vendor-contract-before', 'The original contract screen', 'Before'], ['tornado/vendor-create-contract', 'The redesigned contract creation screen', 'Creating a contract'], ['tornado/vendor-contract', 'The redesigned contract details screen', 'Contract details']] },
      { h: 'Refining the contract flow', p: ['The first version worked, but usability testing revealed that users weren’t always sure what had been completed or what came next. I added a progress tracker and subtle completion indicators to guide them through the flow.'], imgs: [['cases/vendor-steps', 'Contract submission steps, one of six complete'], ['cases/vendor-complete', 'Section indicator changing from in progress to complete']] },
      { h: 'The original dashboard', p: ['Confusing navigation and unclear hierarchy made it difficult to know what to do next. The layout didn’t support the different needs of each role, and limited search made contracts hard to find.'], imgs: [['cases/vendor-dashboard-before', 'The original dashboard', 'Before']] },
      { row: true, h: 'One dashboard, designed for every role', imgs: [['cases/vendor-dash-procurement', 'Work queue'], ['cases/vendor-dash-supplier', 'Contracts and their invoices'], ['cases/vendor-dash-reviewer', 'All invoices']] },
      { h: 'Feedback and reception', p: ['After reaching feature parity, we validated the redesign through voice of customer sessions, then presented the updated flows to the client’s leadership for feedback and alignment.', 'From there we expanded the platform with supplier management, notifications, user profiles, and other features.'], quote: ['Your dedication to enhancing the UI and UX has not gone unnoticed. I truly appreciate your thoughtfulness and hard work you bring to improving our users’ experience, and I value your partnership every step of the way.', 'Waseem H.', 'Director of Product, Vizient Inc.'] },
    ],
  },
  {
    id: 'healthy-mind-map',
    name: 'Healthy Mind Map',
    summary: 'A mental wellness app reimagined as a road trip, where everyday progress earns stickers, upgrades and new stops along the way.',
    title: 'Reimagining Healthy Mind Map as a gamified mental health journey',
    intro: 'Healthy Mind Map helps people understand, track, and improve their mental health through assessments, activities, and personalized resources. I was brought on to work alongside the Design Director at Cooper Carlo on a complete redesign of the app, from the visual foundation to onboarding and a new gamification system.',
    facts: [['Role', 'Lead UX/UI Designer'], ['Timeline', '8/25 – Current'], ['Partner', 'Cooper Carlo']],
    shots: [
      ['hmm-easier', 'Healthy Mind Map onboarding, camper van on an open road'],
      ['hmm-map', 'Healthy Mind Map journey map'],
      ['hmm-customise', 'Healthy Mind Map van customization screens'],
      ['hmm-sasquatch', 'Healthy Mind Map Sasquatch Sighting event and sticker'],
    ],
    outcomes: {
      title: 'Redesign progress',
      p: 'With onboarding complete and the core gamification system in place, the project is ready for its upcoming MVP release, with more updates already underway.',
      list: [
        ['Long term engagement', 'A more engaging experience, with personalization, rewards, and progression throughout the product.'],
        ['Built to scale', 'A gamification system that supports future features and content.'],
        ['Shared design language', 'One visual language across onboarding, events, stickers, and customization.'],
        ['Personal journey', 'Mental wellness as a journey people can personalize and build over time.'],
      ],
    },
    sections: [
      { h: 'The starting point', p: ['The app had expanded over time, but without a unified experience or meaningful encouragement. Many competing apps offered clearer navigation, stronger visual consistency, and more engaging experiences.'], imgs: [['cases/hmm-old-onboarding', 'The original onboarding and assessment screens'], ['cases/hmm-before', 'The original activity and home screens']] },
      { h: 'Laying the foundation', p: ['Before redesigning individual screens, we replaced dated gradients with a simpler, calmer system centered around purple.', 'I then created a UI kit in Figma. Buttons, inputs, cards, and navigation became reusable building blocks, and developers had a clear starting point for the MVP.'], imgs: [['cases/hmm-colors', 'The new color system'], ['cases/hmm-ui-kit', 'Buttons and form fields from the UI kit']] },
      { h: 'Redesigning onboarding', p: ['The old onboarding introduced features one by one but did little to explain how they would support people. The new one sets up a road trip, and users begin by choosing the color of their camper van.', 'I focused on the UX and UI details: interaction states, spacing, layouts, and component behavior.'], imgs: [['cases/hmm-onboarding', 'New onboarding screens'], ['tornado/hmm-easier', 'Onboarding with the camper van on an open road']] },
      { h: 'A calmer way to choose', p: ['The original focus area screen relied on bright accents, multiple icon styles, and longer descriptions. The redesign uses muted icons, shorter copy, and a refined palette, so choosing several feels clean and intuitive.', 'Picking a first activity got the same treatment, with larger visuals and less to read.'], imgs: [['cases/hmm-focus-areas', 'Three versions of the focus area screen', 'Focus areas, oldest to newest'], ['cases/hmm-activity', 'Two versions of the starting activity screen', 'Starting activity, before and after']] },
      { h: 'Bringing the journey to life', p: ['A road trip naturally reflects mental wellness, where growth happens gradually rather than all at once. Rewards and upgrades make that progress something people can see.', 'I helped shape the map concept and designed collectible stickers, license plates, van customization, and journey events.'], imgs: [['tornado/hmm-map', 'Journey map'], ['tornado/hmm-customise', 'Van customization']] },
      { wall: [
        [['stickers/explore', 'Explore, dream, discover sticker'], ['stickers/growth', 'Growth happens beyond your comfort zone sticker'], ['stickers/take-your-time', 'It’s okay to take your time sticker'], ['stickers/so-far', 'You’ve come so far sticker']],
        [['stickers/find-joy', 'Find joy in the journey sticker'], ['stickers/adventures', 'Life was meant for good adventures sticker'], ['stickers/you-matter', 'You matter, always have, always will sticker'], ['stickers/happy', 'Choose happy every day sticker']],
      ], label: 'Collectible stickers', color: '#5b3cc4' },
      { row: true, h: 'Events along the road', imgs: [['tornado/hmm-sasquatch', 'Sasquatch Sighting'], ['cases/hmm-lost', 'Dead End'], ['cases/hmm-mud-slide', 'Mud Slide'], ['cases/hmm-flat-tire', 'Flat Tire'], ['cases/hmm-radio', 'Missing Radio']] },
      { h: 'Therapy prep', p: ['Our first feature beyond the journey helps people prepare for therapy. It brings the past few weeks of check-ins, assessments, and journey events into one summary, making it easier to reflect and find topics to discuss.', 'The first screens were created by the PM using AI-assisted coding. I refined them, and replaced a random word cloud with specific events people could bring up.'], imgs: [['cases/hmm-therapy', 'Therapy preparation summary']] },
      { h: 'What comes next', p: ['The redesign remains an ongoing effort, with several major areas still planned.'], list: [['Personalization', 'The user profile, camper van, and sticker collection.'], ['Activities', 'A larger activity library and supporting wellness features.'], ['Analytics', 'A redesigned way to follow progress.'], ['Web', 'A companion web application and dashboard.']] },
    ],
  },
];
