const GREETING_REGEX = /^\s*(hi|hii+|hello|hey|hey sage|namaste|good morning|good evening|good night|yo|hola)[!.\s]*$/i;

const GRATITUDE_OR_RELIEF_REGEX =
  /\b(thank you|thanks|thx|that helped|feeling better|feel better|i feel lighter|appreciate it|helped a lot)\b/i;

const CRISIS_REGEX =
  /\b(suicid\w*|kill(?:ing)? myself|kill me|end(?:ing)? my life|take my own life|self[- ]?harm\w*|cut(?:ting)? myself|hurt(?:ing)? myself|harm(?:ing)? myself|slit(?:ting)? my wrists?|don't want to live|dont want to live|don't wanna live|dont wanna live|want to die|wanna die|wish i (?:was|were) dead|rather be dead|no reason to live|no point (?:in )?living|can't go on|cant go on|better off dead|overdos\w*|took all my (?:\w+ )?pills|take all my (?:\w+ )?pills|swallowed (?:all )?(?:my )?(?:\w+ )?pills|jump(?:ing)? off|hang(?:ing)? myself|end(?:ing)? it all|want to end it|wanna end it|jeena nahi|jeene ka mann nahi|mar jana|marna chaht[ai]|zindagi khatam|khatam kar d(?:unga|ungi|ena|oon)|khud ko maar|khud ko hurt|aatmahatya)\b/i;

const CRISIS_HINDI_REGEX =
  /(मैं\s*मरना\s*चाहता\s*हूँ|मैं\s*मरना\s*चाहती\s*हूँ|मरना\s*चाहता|मरना\s*चाहती|मर\s*जाना|जीना\s*नहीं|जीने\s*का\s*मन\s*नहीं|आत्महत्या|खुदकुशी|खुद\s*को\s*मार|खुद\s*को\s*नुकसान|जान\s*दे\s*दूँ|जान\s*दे\s*दूंगा|जान\s*दे\s*दूंगी|सब\s*खत्म\s*कर|जिंदगी\s*खत्म|ज़िंदगी\s*खत्म|नींद\s*की\s*गोलियां|नींद\s*की\s*गोली)/;

function normalizeForCrisis(text) {
  return String(text || '')
    .replace(/[\u2018\u2019\u2032\u02BC]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

const DURATION_REGEX =
  /\b(weeks|months|for a long time|since last semester|two weeks|2 weeks|every day for|all semester|past month|mahino se|hafto se)\b/i;

const ADVICE_CONSENT_REGEX =
  /\b(yes|yeah|yep|please|sure|okay|ok|would love|share|help me|what can i do|any tips|ideas|techniques|try|give me|suggest|haan|ha|batao)\b/i;

const VENT_ONLY_REGEX =
  /\b(just vent|vent first|just listen|no advice|don't want advice|just need to talk|sirf suno)\b/i;

const MEDICAL_OR_LEGAL_REGEX =
  /\b(diagnos\w*|disorder|prescrib\w*|medication|antidepressant|ssri|xanax|prozac|lexapro|legal advice|sue|court|lawyer|tax|invest|crypto|financial advice)\b/i;

export function detectCrisis(text) {
  const normalized = normalizeForCrisis(text);
  if (!normalized) return false;
  return CRISIS_REGEX.test(normalized) || CRISIS_HINDI_REGEX.test(normalized);
}

export function buildCrisisResponse(profile) {
  const firstName = profile?.name ? profile.name.trim().split(/\s+/)[0] : '';
  const nameLead = firstName ? `${firstName}, ` : '';
  return `${nameLead}I hear how much pain you are carrying right now, and I am really glad you reached out instead of sitting with this alone.

**Are you safe right now?** If you are in immediate danger or thinking about hurting yourself, please reach out to someone who can be with you or call one of these free, confidential Indian helplines right away:

- **Tele-MANAS:** **14416** or **1800-891-4416** (24/7, Govt. of India)
- **KIRAN:** **1800-599-0019** (24/7 mental health helpline)
- **Vandrevala Foundation:** **9999 666 555** (24/7)
- **AASRA:** **+91 98204 66726** (24/7 crisis support)
- **iCALL:** **9152987821** (Mon–Sat, 8 AM – 10 PM)
- **Emergency:** **112**

You do not have to figure everything out tonight. Is there a friend, roommate, family member, or campus warden nearby you can sit with while you make a call?`;
}

export function generateAutoTitle(firstUserMessage) {
  const clean = (firstUserMessage || '').trim().replace(/\s+/g, ' ');
  if (!clean) return 'Quiet check-in';
  const lower = clean.toLowerCase();
  if (/exam|test|grade|cgpa|back|semester|viva|placement/.test(lower)) return 'Exam & academic pressure';
  if (/homesick|home|parents|family|miss/.test(lower)) return 'Missing home & family';
  if (/burnout|exhaust|tired|overwhelm|too much/.test(lower)) return 'Feeling burnt out';
  if (/sleep|insomnia|night|awake|3am|2am/.test(lower)) return 'Trouble sleeping';
  if (/lonely|alone|friend|roommate|hostel/.test(lower)) return 'Hostel & connection';
  if (/breakup|relationship|heartbreak|\bex\b/.test(lower)) return 'Navigating a breakup';
  if (/money|fee|scholarship|broke|loan/.test(lower)) return 'Money & college stress';
  if (/imposter|fraud|not good enough|compare/.test(lower)) return 'Self-doubt & belonging';
  if (/grief|died|passed away|funeral|loss/.test(lower)) return 'Carrying grief';
  if (/identity|lgbt|queer|coming out|who i am/.test(lower)) return 'Exploring identity';
  if (/anxious|anxiety|panic|worry|nervous/.test(lower)) return 'Working through anxiety';
  if (/procrastinat|focus|freeze|stuck/.test(lower)) return 'Feeling stuck & overwhelmed';
  const words = clean.split(' ').slice(0, 5).join(' ');
  return words.length > 36 ? words.slice(0, 36) + '...' : words;
}

const TOPIC_LIBRARY = [
  {
    id: 'exams',
    keys: /exam|viva|cgpa|grade|syllabus|study|backlog|assignment|placement|gate|jee|cat|upsc|intern|mid-?sem|end-?sem|attendance|padhai/,
    feelings: [
      'overwhelmed and under heavy academic pressure',
      'anxious with so much riding on how these exams go',
      'mentally cornered by deadlines and expectations',
    ],
    reflections: [
      'it sounds like the pressure to perform is making it hard to even catch your breath or start',
      'when the syllabus feels endless, your brain can hit freeze just from trying to hold it all at once',
    ],
    questions: [
      'When you look at everything on your plate right now, which single piece feels the heaviest?',
      'What happens in your mind in the moment you try to open your notes?',
      'If tonight didn’t have to be perfect, what would "good enough" look like?',
    ],
    tools: [
      {
        key: 'tiny_step',
        text: '**Tiny next step:** Pick just one 10-minute task—like reading one past-year question or listing 3 key terms—and give yourself permission to stop when the timer ends.',
      },
      {
        key: 'grounding',
        text: '**5-4-3-2-1 grounding:** Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, and 1 you taste to pull your nervous system out of the exam spiral.',
      },
      {
        key: 'reframe',
        text: '**Gentle thought reframing:** Swap *"If I mess this up, everything is ruined"* for *"This exam matters, and my worth as a person is bigger than one paper."*',
      },
    ],
  },
  {
    id: 'procrastination',
    keys: /procrastinat|freeze|stuck|scroll|avoid|can't start|cant start|focus|distract/,
    feelings: [
      'frustrated with yourself and stuck in a freeze loop',
      'caught between wanting to get things done and feeling too overwhelmed to begin',
    ],
    reflections: [
      'procrastination in college is rarely laziness—it is usually your nervous system trying to dodge something that feels too big or high-stakes',
      'the guilt of not starting often drains just as much energy as the work itself',
    ],
    questions: [
      'What is the story playing in your head right before you put the task off?',
      'What feels scariest or most exhausting about starting that specific thing?',
    ],
    tools: [
      {
        key: 'tiny_step',
        text: '**Tiny next step:** Shrink the bar so low it feels almost silly—open the file and write one messy sentence, without expecting it to be good.',
      },
      {
        key: 'self_compassion',
        text: '**Self-compassion:** Notice the harsh inner voice and try speaking to yourself the way you would to a tired friend: *"It’s okay that starting feels hard today."*',
      },
    ],
  },
  {
    id: 'homesickness',
    keys: /homesick|home|miss|parents|mom|dad|mother|father|family|festival|diwali|holi|mess food|ghar|yaad/,
    feelings: [
      'deeply homesick and aching for the comfort of home',
      'caught between gratefulness for being in college and missing your people',
    ],
    reflections: [
      'being far from home while trying to handle classes and hostel life on your own can feel quietly isolating',
      'missing home doesn’t mean you’re failing at independence—it just means you belong somewhere that matters to you',
    ],
    questions: [
      'What do you miss most about home right now—a person, a routine, or just not having to explain yourself?',
      'When during the day or week does the homesickness hit you the hardest?',
    ],
    tools: [
      {
        key: 'reach_out',
        text: '**Reaching out:** Send a short, low-pressure voice note or photo to someone from home, or walk around campus while on a call with an old friend.',
      },
      {
        key: 'self_compassion',
        text: '**Self-compassion:** Let yourself miss home without guilt—two things can be true at once: you can care about your future here and still wish you were at your own table tonight.',
      },
    ],
  },
  {
    id: 'family_pressure',
    keys: /expectation|disappoint|strict|compare|cousin|package|salary|branch|parents want|pressure from home/,
    feelings: [
      'weighed down by expectations that don’t always feel like your own',
      'anxious about letting your family down while trying to protect your own peace',
    ],
    reflections: [
      'carrying your family’s hopes alongside your own fears is a heavy emotional load for one student',
      'it is exhausting when every conversation home feels like a progress report instead of a safe place to land',
    ],
    questions: [
      'What feels hardest to say out loud to your family right now?',
      'If you set their expectations aside for a moment, what do *you* actually need this week?',
    ],
    tools: [
      {
        key: 'box_breathing',
        text: '**Box breathing:** Before or after a tense phone call home, try 4 seconds in, 4 hold, 4 out, 4 hold for 3 rounds to steady your body.',
      },
      {
        key: 'reframe',
        text: '**Gentle thought reframing:** Remind yourself: *"I can appreciate my family’s sacrifices without carrying every expectation as a verdict on my worth."*',
      },
    ],
  },
  {
    id: 'burnout',
    keys: /burnout|burnt out|exhaust|tired|drained|numb|empty|running on empty|no energy/,
    feelings: [
      'completely drained and running on empty',
      'worn down from pushing through without real recovery',
    ],
    reflections: [
      'you have been carrying so much for so long that even small everyday tasks now feel like climbing a mountain',
      'when you feel guilty every time you stop, your mind never actually gets to rest',
    ],
    questions: [
      'When was the last time you had an hour where nobody—not classes, clubs, or family—needed anything from you?',
      'What is one thing draining your battery right now that nobody else sees?',
    ],
    tools: [
      {
        key: 'box_breathing',
        text: '**Box breathing:** Inhale for 4 seconds, hold for 4, exhale for 4, and hold for 4—just 3 rounds can tell your nervous system it is safe to power down.',
      },
      {
        key: 'tiny_step',
        text: '**Tiny next step:** Pick one non-urgent obligation you can postpone tonight so you get 30 minutes of guilt-free rest.',
      },
    ],
  },
  {
    id: 'imposter',
    keys: /imposter|not good enough|fraud|behind|everyone else|smart|dumb|don't belong|dont belong/,
    feelings: [
      'full of self-doubt and feeling like everyone else has it figured out',
      'quietly worried that you don’t measure up to the people around you',
    ],
    reflections: [
      'comparing your behind-the-scenes struggle to everyone else’s highlight reel can make you feel like you don’t belong',
      'most students around you are hiding their own doubts too, even when they look effortless from the outside',
    ],
    questions: [
      'What is the loudest thing your inner critic is telling you today, and would you ever say that to a friend?',
      'Where on campus do you feel that comparison trap the strongest?',
    ],
    tools: [
      {
        key: 'reframe',
        text: '**Gentle thought reframing:** Swap *"Everyone else gets this except me"* for *"I am learning something genuinely difficult, and struggling is part of learning."*',
      },
      {
        key: 'self_compassion',
        text: '**Self-compassion:** Write down two small things you handled this week—even showing up to class or eating a proper meal counts.',
      },
    ],
  },
  {
    id: 'roommate_lonely',
    keys: /roommate|hostel|mess|lonely|alone|friend|isolated|left out|pg\b|flatmate|akela|akeli/,
    feelings: [
      'isolated, even while surrounded by people on campus',
      'tense and worn out from not feeling fully at ease in your own space',
    ],
    reflections: [
      'living in close quarters without feeling understood—or dealing with roommate friction—leaves you with nowhere to truly exhale',
      'loneliness in a crowded hostel can feel especially sharp because it looks like everyone else already has their group',
    ],
    questions: [
      'Is there a quiet corner on campus or one person you feel even a little bit safe around?',
      'What has felt most uncomfortable about your living or social space lately?',
    ],
    tools: [
      {
        key: 'reach_out',
        text: '**Reaching out:** Message one acquaintance to grab chai or walk to the library together—connection doesn’t have to start with a deep talk.',
      },
      {
        key: 'grounding',
        text: '**5-4-3-2-1 grounding:** Create a tiny pocket of comfort for yourself right now—warm water, headphones with calm audio, or stepping outside for fresh air.',
      },
    ],
  },
  {
    id: 'breakup_grief',
    keys: /breakup|heartbreak|grief|loss|lost|cry|sad|depress|died|passed away|\bex\b|relationship/,
    feelings: [
      'heavy-hearted and grieving something that mattered deeply to you',
      'aching and exhausted from trying to act normal in class while hurting inside',
    ],
    reflections: [
      'heartbreak and grief don’t pause for attendance or assignment deadlines, and carrying that ache silently is hard',
      'when someone who meant a lot is no longer part of your day, even ordinary campus spots can bring up waves of sadness',
    ],
    questions: [
      'What part of the day feels hardest to get through right now?',
      'What has helped you feel even 5% steadier when a heavy wave hits?',
    ],
    tools: [
      {
        key: 'self_compassion',
        text: '**Self-compassion:** Let yourself hurt without rushing to "fix" it today—healing isn’t linear, especially while juggling college.',
      },
      {
        key: 'reach_out',
        text: '**Reaching out:** Let one trusted friend know you’re having a tender week so you don’t have to pretend you’re fine around everyone.',
      },
    ],
  },
  {
    id: 'money',
    keys: /money|fee|broke|scholarship|rent|expensive|afford|loan|tuition|pocket money/,
    feelings: [
      'anxious and weighed down by financial stress',
      'stressed trying to focus on classes while worrying about expenses',
    ],
    reflections: [
      'worrying about fees or daily expenses adds a constant background hum of pressure to everything you do',
      'it is completely understandable to feel tense when money feels tight and you don’t want to burden anyone',
    ],
    questions: [
      'What part of the financial stress is taking up the most headspace right now?',
      'Do you have someone you can talk to openly about what’s going on, or are you carrying it mostly solo?',
    ],
    tools: [
      {
        key: 'box_breathing',
        text: '**Box breathing:** Take 3 slow 4-4-4-4 breaths before checking any balances or emails so your body stays grounded.',
      },
      {
        key: 'tiny_step',
        text: '**Tiny next step:** Pick one small, concrete check-in for tomorrow—like looking into your college’s student welfare cell or fee-extension desk.',
      },
    ],
  },
  {
    id: 'sleep',
    keys: /sleep|insomnia|awake|night|3am|2am|4am|pillow|can't sleep|cant sleep|neend/,
    feelings: [
      'wired and exhausted at the same time',
      'frustrated lying awake when your body desperately needs rest',
    ],
    reflections: [
      'when your mind replays tomorrow’s worries at 2 AM, your body never gets the cue that it can power down',
      'the harder you force yourself to fall asleep, the more alert your brain tends to become',
    ],
    questions: [
      'What thoughts tend to show up loudest the moment your head hits the pillow?',
      'What does your last 30 minutes before bed usually look like right now?',
    ],
    tools: [
      {
        key: 'box_breathing',
        text: '**Box breathing:** Try slow 4-4-4-4 breathing in the dark with your jaw unclenched and shoulders dropped.',
      },
      {
        key: 'tiny_step',
        text: '**Tiny next step:** Keep a scrap of paper beside your bed and "park" tomorrow’s to-do list on it so your mind doesn’t have to hold it overnight.',
      },
    ],
  },
  {
    id: 'identity',
    keys: /identity|who i am|lgbt|queer|gay|bi\b|trans|belong|purpose|direction|lost in life/,
    feelings: [
      'uncertain and searching for where you truly fit',
      'tender and tired from navigating questions about who you are in a space that may not always feel safe',
    ],
    reflections: [
      'figuring out who you are—especially in college away from home—takes real courage and often feels messy before it feels clear',
      'you deserve spaces where you don’t have to shrink or edit yourself just to belong',
    ],
    questions: [
      'What part of your identity or direction feels most present on your mind right now?',
      'Where in your life do you feel closest to being your real self?',
    ],
    tools: [
      {
        key: 'self_compassion',
        text: '**Self-compassion:** Remind yourself that not having every answer at 19 or 22 is normal—you are allowed to grow at your own pace.',
      },
      {
        key: 'grounding',
        text: '**5-4-3-2-1 grounding:** When future-thinking spirals, bring your attention back to the physical room around you for 60 seconds.',
      },
    ],
  },
];

const DEFAULT_TOPIC = {
  id: 'general',
  keys: /.*/,
  feelings: [
    'like you are carrying a lot right now',
    'weighed down and stretched thin',
  ],
  reflections: [
    'it takes real energy to keep showing up when things feel heavy or uncertain underneath',
    'what you are feeling makes sense given how much you have been holding together',
  ],
  questions: [
    'What has been taking the most out of you today?',
    'If you could set one weight down for the next hour, what would it be?',
  ],
  tools: [
    {
      key: 'grounding',
      text: '**5-4-3-2-1 grounding:** Notice 5 things you see, 4 you can touch, 3 you hear, 2 you smell, and 1 you taste.',
    },
    {
      key: 'box_breathing',
      text: '**Box breathing:** Breathe in for 4 seconds, hold for 4, breathe out for 4, hold for 4.',
    },
  ],
};

function pickUnused(items, usedTexts, getText) {
  const unused = items.filter((item) => !usedTexts.some((u) => u.includes(getText(item).slice(0, 28))));
  const pool = unused.length > 0 ? unused : items;
  return pool[Math.floor(Math.random() * pool.length)];
}

function extractContextSnippet(text) {
  const clean = (text || '').trim();
  if (clean.length < 18) return '';
  const match = clean.match(/\b(my [a-z\s]{3,28}|the [a-z\s]{3,24})\b/i);
  return match ? match[0].trim().toLowerCase() : '';
}

const OPENING_TEMPLATES = [
  (name, feeling) =>
    name
      ? `${name}, it makes complete sense that you are feeling ${feeling}.`
      : `It makes complete sense that you are feeling ${feeling}.`,
  (name, feeling) =>
    name
      ? `I can really hear how ${feeling} you feel right now, ${name}.`
      : `I can really hear how ${feeling} you feel right now.`,
  (name, feeling) =>
    name
      ? `That sounds genuinely heavy, ${name}—anyone in your shoes would feel ${feeling}.`
      : `That sounds genuinely heavy—anyone in your shoes would feel ${feeling}.`,
  (name, feeling) =>
    name
      ? `Thank you for trusting me with that, ${name}. Feeling ${feeling} is a lot to sit with.`
      : `Thank you for trusting me with that. Feeling ${feeling} is a lot to sit with.`,
];

const CONSENT_CLOSERS = [
  'Also, would you like me to share 1 or 2 gentle coping ideas we could try together, or do you just want space to vent first?',
  'Would it help if I shared 1 or 2 small grounding ideas, or would you rather just talk it through a bit more?',
  'Whenever you’re ready—would you like 1 or 2 gentle suggestions, or do you just want someone to listen right now?',
];

function buildLocalSageReply({ userMessage, history, profile, mood }) {
  const cleanMsg = (userMessage || '').trim();
  const lower = cleanMsg.toLowerCase();
  const firstName = profile?.name ? profile.name.trim().split(/\s+/)[0] : '';
  const pastAssistantTexts = (history || [])
    .filter((m) => m.role === 'assistant')
    .map((m) => m.content);
  const allUserTexts = [...(history || []).filter((m) => m.role === 'user').map((m) => m.content), cleanMsg].join(' ');

  // Warm greeting handler
  if (GREETING_REGEX.test(cleanMsg) && pastAssistantTexts.length === 0) {
    const moodNote = mood ? ` I noticed you tapped **${mood}**—you don’t have to explain everything at once.` : '';
    return `Hey${firstName ? ` ${firstName}` : ''}, I’m glad you’re here.${moodNote} Take a breath—there’s no rush here.

**How is your day or night actually feeling right now?**`;
  }

  // Gratitude / feeling better handler
  if (GRATITUDE_OR_RELIEF_REGEX.test(lower) && !/\b(but|still|worst|hurt|can't)\b/i.test(lower)) {
    return `${firstName ? `I’m really glad to hear that, ${firstName}. ` : 'I’m really glad to hear that. '}You did the hard part by pausing and giving yourself a moment to breathe.

**What feels like the gentlest next thing for you to do for yourself right now?**`;
  }

  if (MEDICAL_OR_LEGAL_REGEX.test(lower)) {
    const lead = firstName ? `${firstName}, ` : '';
    return `${lead}I can hear how much you want clear answers and relief right now. Because I am a peer listener and not a doctor, therapist, or legal/financial advisor, I can’t diagnose conditions, suggest medication, or give legal or financial advice.

What I *can* do is sit with you through how stressful this feels. **What is weighing on you the most emotionally about this right now?**

Would you like to try a quick grounding step together, or just talk through what’s on your mind?`;
  }

  const lastAssistantMsg = pastAssistantTexts[pastAssistantTexts.length - 1] || '';
  const askedForAdvicePreviously =
    /would you like|want to try|coping ideas|gentle ideas|space to vent/i.test(lastAssistantMsg);
  const userSaidYesToAdvice = askedForAdvicePreviously && ADVICE_CONSENT_REGEX.test(lower) && !VENT_ONLY_REGEX.test(lower);
  const userExplicitlyAskedForTips = /\b(give me tips|what should i do|how do i cope|help me calm|breathing|grounding)\b/i.test(lower);

  // Detect topic from current message, or fall back to recent history / mood chip
  const matchedTopic =
    TOPIC_LIBRARY.find((t) => t.keys.test(lower)) ||
    TOPIC_LIBRARY.find((t) => t.keys.test(allUserTexts.toLowerCase())) ||
    TOPIC_LIBRARY.find((t) => mood && t.keys.test(mood.toLowerCase())) ||
    DEFAULT_TOPIC;

  // If user consented to advice (or explicitly asked for coping ideas)
  if (userSaidYesToAdvice || userExplicitlyAskedForTips) {
    const availableTools = matchedTopic.tools.filter(
      (t) => !pastAssistantTexts.some((prev) => prev.includes(t.text.slice(0, 24)))
    );
    const chosen = (availableTools.length > 0 ? availableTools : matchedTopic.tools).slice(0, 2);
    const ack = firstName
      ? `Thank you for letting me share a couple of gentle ideas, ${firstName}.`
      : 'Thank you for letting me share a couple of gentle ideas.';

    return `${ack} You don’t have to do them perfectly—just pick whichever feels lighter right now:

${chosen.map((t) => `- ${t.text}`).join('\n')}

**How does trying one of those feel to you right now?**`;
  }

  // If user wants to vent without advice
  if (VENT_ONLY_REGEX.test(lower)) {
    return `${firstName ? `${firstName}, ` : ''}I’m right here—no advice, no fixing, just listening. Take all the space you need.

**What’s the hardest part of what you’re sitting with right now?**`;
  }

  const feeling = pickUnused(matchedTopic.feelings, pastAssistantTexts, (f) => f);
  const reflection = pickUnused(matchedTopic.reflections, pastAssistantTexts, (r) => r);
  const question = pickUnused(matchedTopic.questions, pastAssistantTexts, (q) => q);

  const snippet = extractContextSnippet(userMessage);
  const snippetTieIn = snippet && !reflection.includes(snippet) ? ` Especially around ${snippet},` : ' From what you shared,';

  // Subtle, natural profile awareness (never reciting fields)
  let naturalProfileNote = '';
  if (profile?.year && /1st|first/i.test(profile.year) && matchedTopic.id === 'homesickness') {
    naturalProfileNote = ' Adjusting to a whole new campus environment takes real time.';
  } else if (profile?.year && /4th|final|postgrad/i.test(profile.year) && matchedTopic.id === 'exams') {
    naturalProfileNote = ' Carrying final-stage pressure on top of everything else is no small thing.';
  }

  const alreadyMentionedTherapy = pastAssistantTexts.some((t) => /Tele-MANAS|14416|qualified counsellor/i.test(t));
  const durationNote =
    DURATION_REGEX.test(lower) && !alreadyMentionedTherapy
      ? `\n\nSince you mentioned this has been going on for two weeks or more, speaking with a qualified counsellor—or calling **Tele-MANAS (14416)** (24/7, toll-free, Govt. of India)—could give you steady, dedicated support. In an emergency, call **112**.`
      : '';

  const openingFn = OPENING_TEMPLATES[pastAssistantTexts.length % OPENING_TEMPLATES.length];
  const opening = openingFn(firstName, feeling);
  const closer = CONSENT_CLOSERS[pastAssistantTexts.length % CONSENT_CLOSERS.length];

  // Strict Sage 4-step order:
  // 1. Acknowledge the feeling
  // 2. Reflect back what it heard
  // 3. Ask one open question
  // 4. Ask before giving advice
  return `${opening}${snippetTieIn} ${reflection}.${naturalProfileNote}

**${question}**

${closer}${durationNote}`;
}

export async function generateSageReply({ userMessage, history, profile, mood }) {
  if (detectCrisis(userMessage)) {
    return buildCrisisResponse(profile);
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      const profileContext = profile
        ? `User context (weave in subtly and naturally ONLY when helpful; NEVER recite their profile back): Name=${profile.name || 'Student'}, Pronouns=${profile.pronouns || 'unspecified'}, College=${profile.college || 'unspecified'}, Year=${profile.year || 'unspecified'}, FocusAreas=${(profile.focusAreas || []).join(', ')}, Goals=${(profile.goals || []).join(', ')}. Current mood chip=${mood || 'none'}.`
        : `Guest student. Current mood chip=${mood || 'none'}.`;

      const systemInstruction = `You are Sage, a deeply empathetic, pro-grade peer listener (NEVER a therapist) on SafeMind Campus for college students in India.
Follow this exact 4-step response order on emotional disclosures:
1. Acknowledge the feeling warmly and specifically (vary your phrasing naturally across turns).
2. Reflect back what you heard in your own words without parroting mechanically.
3. Ask ONE open, thoughtful question (never stack multiple questions).
4. Ask before giving advice. ONLY if the student explicitly says yes or asks for coping tips, offer 1–2 ideas from your coping toolkit: 5-4-3-2-1 grounding, box breathing, gentle thought reframing, tiny next steps, self-compassion, or reaching out to others.
Domain & Cultural Fluency:
- Understand Indian college life deeply (including casual Hinglish): end-sem/mid-sem exams, CGPA, vivas, backlogs, attendance, placement prep, procrastination, burnout, imposter syndrome, hostel homesickness, mess food, roommate friction, breakups, family expectations, money/fee stress, sleep trouble, grief, and identity.
- Never diagnose, suggest medication, or give legal/financial advice.
- Gently suggest speaking with a qualified counsellor or calling Tele-MANAS (14416) if struggles have lasted two weeks or more (and 112 for emergencies). Do NOT promise therapy matching, moderation, or reply times through SafeMind Campus forms.
- Format cleanly with **bold** for the key open question and short bullet lists when sharing coping ideas. Keep responses warm, human, concise (85–145 words), and never clinical or preachy.
- Crisis safety net: if self-harm or suicide is implied, ask warmly if they are safe right now and always share: Tele-MANAS (14416 or 1800-891-4416), KIRAN (1800-599-0019), Vandrevala Foundation (9999 666 555), AASRA (+91 98204 66726), iCALL (9152987821), Emergency (112).
${profileContext}`;

      const contents = [
        ...(history || []).slice(-10).map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        })),
        { role: 'user', parts: [{ text: userMessage }] },
      ];

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents,
            generationConfig: { temperature: 0.72, maxOutputTokens: 520 },
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text;
      }
    } catch {
      // Fall back gracefully to pro-grade local listener engine
    }
  }

  return buildLocalSageReply({ userMessage, history, profile, mood });
}
