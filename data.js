// ============================================================
// KWOVOTH SITE DATA — Edit your content right here!
// ============================================================

const SITE_DATA = {
  profile: {
    handle: "KWOVOTH",
    realName: "TJ",
    location: "San Francisco, CA",
    tagline: "3D Maker · Blender Animator · GameLit Reader · Chess Player · Writer",
    bio: "Welcome to my digital workshop and calling card. This is where I collect the things I build, study, and obsess over—from multi-color 3D prints and Blender animations to a 24-week deep dive testing The Master Key System against Scripture, a 12-stat GameLit reading log, and over-the-board chess around SF.",
    tabletopNote: "When I'm offline, you'll probably find me at a tabletop—playing Commander (MTG), rolling dice in D&D, or tinkering with custom RPG rulesets. Always down to pull up a chair for a game night.",
    tags: ["Bambu Lab P1S & A1", "Blender 3D", "GameLit / LitRPG", "Chess960", "MTG Commander", "D&D", "San Francisco"]
  },

  // ----------------------------------------------------------
  // SPOKE 1: 3D STUDIO (Prints & Animations)
  // ----------------------------------------------------------
  studio3d: [
    {
      title: "A Place Across the Sky (3D Music Video)",
      type: "animation",
      software: "Blender 3D · CapCut",
      description: "Hybrid live-action and 3D-animated music video project blending custom environments with live guitar footage.",
      image: "", // Add a path like "images/apats.webp" when ready
      linkLabel: "Watch Reel",
      linkUrl: "#"
    },
    {
      title: "Multi-Color Tabletop Dice Vault",
      type: "print",
      software: "Bambu Studio · PLA (AMS)",
      description: "Custom multi-color print tuned for crisp overhangs and clean filament swaps on the Bambu Lab P1S.",
      image: "",
      linkLabel: "View Model",
      linkUrl: "#"
    },
    {
      title: "Topographical Relief Print",
      type: "print",
      software: "Blender · Bambu Lab A1",
      description: "High-detail terrain print inspired by California hikes—great test of layer height and matte filament shading.",
      image: "",
      linkLabel: "View Model",
      linkUrl: "#"
    }
  ],

  // ----------------------------------------------------------
  // SPOKE 2: MASTER KEY 24-WEEK STUDY
  // ----------------------------------------------------------
  masterKey: {
    currentWeek: 0,
    totalWeeks: 24,
    startDate: "January 4, 2027",
    runningThesis: "The Bible teaches [working draft] about thought and desire; Haanel gets [working draft] right and [working draft] wrong.",
    sourceUrl: "https://archive.org/stream/masterkeysystem1919haan/masterkeysystem1919haan_djvu.txt",
    entries: [
      {
        week: 0,
        title: "Ground Rules: Reading Like a Sparring Partner, Not a Disciple",
        date: "Pre-Launch · Dec 2026",
        claim: "Charles Haanel's 1919 public-domain text, The Master Key System, is a 24-part course on thought, desire, and mental attraction.",
        scripture: "Every proof-text will be read in its full paragraph context—both passages that seem to agree and passages that push back.",
        verdict: "Starting January 4, 2027, I'm testing one part per week for 24 weeks and updating the Running Thesis above as the evidence stacks up."
      },
      {
        week: 1,
        title: "Part I: Seed Thoughts & The Law of Mental Attraction (Preview)",
        date: "Week of Jan 4, 2027",
        claim: "Thought comes before action, and every thought tends to become a material thing. Desires are 'seed thoughts' that sprout, creating our character and environment.",
        scripture: "Philippians 4:8 & Romans 12:2 agree that what we entertain shapes us (though transformation is received, not self-generated). James 1:14–15 flips the seed metaphor in the opposite direction, and Matthew 6:25–34 answers provision with seeking the kingdom first.",
        verdict: "Drafting full Week 1 verdict—exploring whether the real divide is the object of the thought, the agent behind it, or how prayer differs from 'attraction.'"
      }
    ]
  },

  // ----------------------------------------------------------
  // SPOKE 3: GAMELIT READING LOG (12 Stats, F to SSS)
  // ----------------------------------------------------------
  gamelitStatsList: [
    { key: "hook", label: "Hook & Momentum" },
    { key: "magic", label: "Magic Immersion" },
    { key: "originality", label: "Originality" },
    { key: "party", label: "Party Depth" },
    { key: "intrigue", label: "Faction & Intrigue" },
    { key: "loreDepth", label: "Lore Depth" },
    { key: "loreDelivery", label: "Lore Delivery" },
    { key: "logic", label: "Internal Logic" },
    { key: "humor", label: "Humor & Wit" },
    { key: "crunch", label: "System Crunch" },
    { key: "replay", label: "Replayability" },
    { key: "mc", label: "Protagonist Factor" }
  ],

  gamelitBooks: [
    {
      title: "Cradle",
      author: "Will Wight",
      subgenre: "Progression Fantasy",
      status: "Finished",
      overall: "SSS",
      blurb: "Relentless pacing, razor-sharp magic progression, and a cast that earns every single power spike.",
      stats: {
        hook: "SSS", magic: "SS", originality: "S", party: "SS",
        intrigue: "A", loreDepth: "SS", loreDelivery: "SS", logic: "S",
        humor: "S", crunch: "A", replay: "SSS", mc: "SS"
      }
    },
    {
      title: "Arcane Ascension",
      author: "Andrew Rowe",
      subgenre: "Progression Fantasy / LitRPG",
      status: "Reading",
      overall: "SS",
      blurb: "Deep, puzzle-box magic system with an analytical protagonist who treats enchantment like engineering.",
      stats: {
        hook: "S", magic: "SSS", originality: "SS", party: "S",
        intrigue: "SS", loreDepth: "SS", loreDelivery: "S", logic: "SS",
        humor: "A", crunch: "SS", replay: "S", mc: "S"
      }
    }
  ],

  // ----------------------------------------------------------
  // SPOKE 4: CHESS
  // ----------------------------------------------------------
  chess: {
    currentGoal: "Road to 1000",
    progressPercent: 72, // Adjust as your rating climbs!
    profiles: [
      { label: "Lichess Profile", url: "https://lichess.org" },
      { label: "Chess.com Profile", url: "https://www.chess.com" }
    ],
    localPlay: [
      {
        name: "UN Plaza — Chess in the Park & SK8 SF",
        schedule: "Tuesdays around Noon",
        note: "Casual outdoor over-the-board games right in the heart of San Francisco. Drop by and say hi if you see a board set up."
      },
      {
        name: "Mechanics' Institute Chess Room",
        schedule: "San Francisco",
        note: "Historic SF chess hub for tournaments, study, and serious over-the-board play."
      }
    ],
    chess960Note: "Big fan of Freestyle Chess (Chess960)—shuffling the back rank cuts out 15 moves of memorized opening theory and forces pure tactics and calculation from Move 1.",
    historicGames: [
      {
        title: "The Opera Game (Morphy, 1858)",
        takeaway: "The ultimate lesson in rapid piece development and sacrificing material to keep the opponent's king trapped in the center."
      },
      {
        title: "Kasparov's Immortal (1999)",
        takeaway: "A wild rook sacrifice that drags the enemy king all the way across the board into a forced checkmate."
      }
    ]
  }
};