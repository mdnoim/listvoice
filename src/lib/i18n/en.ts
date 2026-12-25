export const en = {
  meta: {
    title: "Listvoice: list your home by talking",
    description:
      "A concept for a flat-fee real estate platform. Tell an AI representative about your home and watch the listing write itself.",
  },
  nav: {
    skip: "Skip to content",
    main: "Main",
    how: "How it works",
    fee: "Flat fee",
    reps: "Representatives",
    languages: "Español",
    faq: "Questions",
    login: "Log in",
    menu: "Menu",
    close: "Close",
    language: "Language",
  },
  cta: { voice: "Start with voice", type: "Type instead" },
  hero: {
    title: "List your home by talking.",
    lead: "Tell an AI representative about your place. Your answers become a listing while you speak, for one flat fee.",
    you: "You",
    pause: "Pause",
    play: "Play",
    replay: "Replay",
    sample: "Sample conversation",
    summary:
      "Sample conversation: Maya asks a homeowner about the address, rooms, size and price, and the listing fills in as they answer.",
    fields: {
      address: "Address",
      type: "Type",
      beds: "Beds",
      baths: "Baths",
      sqft: "Sq ft",
      price: "Price",
    },
    values: {
      address: "418 Alder Lane",
      type: "House",
      beds: "3",
      baths: "2.5",
      sqft: "1,850",
      price: "$525,000",
    },
    script: [
      { who: "rep", parts: [{ text: "Hi, I'm Maya. Where's the home?" }] },
      {
        who: "you",
        parts: [
          { text: "418 Alder Lane.", fills: "address" },
          { text: "It's a single-family house.", fills: "type" },
        ],
      },
      { who: "rep", parts: [{ text: "Lovely. How many beds and baths?" }] },
      {
        who: "you",
        parts: [
          { text: "Three beds,", fills: "beds" },
          { text: "two and a half baths,", fills: "baths" },
          { text: "about 1,850 square feet.", fills: "sqft" },
        ],
      },
      { who: "rep", parts: [{ text: "And your asking price?" }] },
      { who: "you", parts: [{ text: "Five twenty-five.", fills: "price" }] },
      { who: "rep", parts: [{ text: "Got it. That's a good start on your listing." }] },
    ],
  },
  how: {
    title: "Talk, review, publish.",
    talk: {
      title: "Talk",
      body: "Your representative covers these 13 things in whatever order they come up. Skip one, circle back, or answer four at once.",
      listLabel: "What the representative asks about",
      items: [
        "Address",
        "Property type",
        "Bedrooms",
        "Bathrooms",
        "Square feet",
        "Lot size",
        "Year built",
        "Upgrades",
        "Parking",
        "HOA",
        "Neighborhood highlights",
        "Asking price",
        "Photos",
      ],
    },
    review: {
      title: "Review",
      body: "Every answer lands in a field you can edit. The description is written for you. Change the tone, rewrite a line, or start it over.",
      toneLabel: "Description tone",
      tones: {
        warm: {
          label: "Warm",
          text: "Morning light fills the kitchen at 418 Alder Lane, and the covered back porch is made for slow evenings. Three bedrooms, two and a half baths and a fenced yard, a short walk from the library and the Saturday market.",
        },
        luxury: {
          label: "Luxury",
          text: "Set on a quiet lane, 418 Alder pairs original woodwork with a fully renovated kitchen. Three bedrooms and two and a half baths across 1,850 square feet, opening to a covered porch and private garden.",
        },
        concise: {
          label: "Concise",
          text: "3 bed, 2.5 bath, 1,850 sq ft. Renovated kitchen, covered porch, fenced yard. Two blocks to the library. $525,000.",
        },
      },
    },
    publish: {
      title: "Publish",
      body: "Mark it ready when you're happy with it. A licensed broker checks the listing before it goes live, so nothing is published by accident.",
      steps: [
        { label: "Draft", note: "Only you can see it" },
        { label: "Ready for broker review", note: "You've signed off" },
        { label: "Live", note: "Buyers can find it" },
      ],
    },
  },
  fee: {
    title: "The same fee at any sale price.",
    lead: "You pay for the listing, not a share of your home. Slide to your price and compare.",
    price: "Your sale price",
    percent: "Compare with a listing fee of",
    flat: "Listvoice flat fee",
    percentFee: "{p}% listing fee",
    difference: "You'd keep {amount} more.",
    fine: "Sample prices, shown with Maya's fee. Leo is $999 and Grace is $2,999. Commissions are negotiable, so your own quote may differ.",
    included: "What the fee covers",
    includedItems: [
      "The full intake conversation, by voice or text",
      "A written description in English and Spanish",
      "Unlimited edits before you publish",
      "One broker review",
    ],
    excluded: "What it doesn't",
    excludedItems: [
      "Any compensation you offer a buyer's agent",
      "Photography and staging",
      "Closing costs, title and escrow",
    ],
  },
  reps: {
    title: "Choose who you talk to.",
    lead: "Five AI representatives. They all ask for the same details, each in their own way.",
    tabs: "Representatives",
    hear: "Hear {name}",
    stop: "Stop",
    talk: "Talk to {name}",
    fee: "sample flat fee",
    note: "Samples use your browser's built-in voice.",
    unavailable: "This browser has no voice for samples, so here's the line to read.",
  },
  languages: {
    title: "Speak Spanish. Publish in both.",
    lead: "Talk in the language you think in. Listvoice writes the description in English and Spanish, and you can edit each one separately.",
    said: "What you say",
    get: "What gets written",
    quote:
      "“La cocina la renovamos el año pasado, y atrás hay un porche techado donde cenamos casi todas las noches.”",
    enLabel: "English",
    esLabel: "Español",
    enText:
      "The kitchen was renovated last year, and the covered back porch is ready for dinner outside on almost any night.",
    esText:
      "Cocina renovada el año pasado y un porche trasero techado, listo para cenar al aire libre casi cualquier noche.",
    switch: "Ver esta página en español",
    switchLang: "es",
  },
  faq: {
    title: "Fair questions.",
    items: [
      {
        q: "Is Listvoice a real service?",
        a: "Not yet. It's a concept project, built to show how voice intake for a flat-fee listing could work. The homes, prices and representatives are sample data, and nothing you enter is published or sent to a broker.",
      },
      {
        q: "Do I have to use my voice?",
        a: "No. Typing gets you the same representative, the same questions and the same listing. You can also mute, or hold a button to talk if the room is noisy.",
      },
      {
        q: "What if I don't know an answer?",
        a: "Say so and move on. The item stays open on your checklist until you come back to it.",
      },
      {
        q: "Can I stop halfway?",
        a: "Yes. The design saves your draft as you go, and the conversation picks up at the question where you left it.",
      },
      {
        q: "Are the representatives licensed agents?",
        a: "No. They're AI. They collect details and write descriptions. They don't give legal or pricing advice, which is why the plan has a licensed broker review every listing.",
      },
      {
        q: "What won't the AI write?",
        a: "It describes the property and what's nearby, never the kind of people who live there or who should buy it. That keeps descriptions in line with fair housing rules.",
      },
    ],
  },
  footer: {
    title: "So, tell us about the house.",
    concept: "Concept project · sample data",
    disclaimer:
      "Listvoice is a portfolio concept. It isn't a brokerage and doesn't offer real estate services.",
    listings: "My listings",
  },
  missing: {
    title: "This room isn't built yet.",
    body: "The landing page comes first. This page is next on the plan, or the address might have a typo.",
    back: "Back to the landing page",
  },
};
