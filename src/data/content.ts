export interface Helpline {
  name: string;
  number: string;
  hours: string;
  note: string;
}

export const INDIAN_HELPLINES: Helpline[] = [
  {
    name: 'Tele-MANAS (Govt. of India)',
    number: '14416 or 1800-891-4416',
    hours: '24/7 • Toll-free',
    note: 'National tele-mental health service in 20+ languages.',
  },
  {
    name: 'Vandrevala Foundation',
    number: '9999 666 555',
    hours: '24/7 • Call & WhatsApp',
    note: 'Free confidential counselling across India.',
  },
  {
    name: 'AASRA',
    number: '+91 98204 66726',
    hours: '24/7',
    note: 'Crisis intervention and suicide prevention helpline.',
  },
  {
    name: 'iCALL (TISS Mumbai)',
    number: '9152987821',
    hours: 'Mon–Sat, 8 AM – 10 PM',
    note: 'Psychosocial helpline run by trained counsellors.',
  },
  {
    name: 'National Emergency',
    number: '112',
    hours: '24/7',
    note: 'Immediate medical, police, or campus emergency response.',
  },
];

export const MOOD_CHIPS = ['Stressed', 'Lonely', 'Anxious', 'Burnt out', 'Homesick', 'Overwhelmed'];

export const STARTER_PROMPTS = [
  'End-sem exams are coming up and I keep freezing whenever I try to study.',
  'I feel really homesick in my hostel tonight and miss my family.',
  'I am burnt out from classes and placement prep, but feel guilty resting.',
  'My roommate and I aren’t getting along and I feel tense in my own room.',
];

export interface ResourceGuide {
  id: string;
  category:
    | 'Anxiety'
    | 'Depression'
    | 'Mindfulness'
    | 'Sleep'
    | 'Burnout'
    | 'Homesickness'
    | 'Relationships'
    | 'Financial & Career';
  title: string;
  summary: string;
  readTime: string;
  keyTakeaway: string;
  intro: string;
  sections: { heading: string; body?: string; points: string[] }[];
  tryToday: string[];
  reflectionPrompts: string[];
  whenToSeekHelp: string;
  campusNote: string;
}

export const RESOURCE_GUIDES: ResourceGuide[] = [
  {
    id: 'guide-anxiety',
    category: 'Anxiety',
    title: 'Calming Exam & Performance Anxiety',
    summary: 'Practical ways to settle a racing heart before vivas, labs, and semester exams.',
    readTime: '6 min read',
    keyTakeaway:
      'Exam freeze is a normal stress response, not a sign that you forgot everything. Calming your body first restores your ability to recall and focus.',
    intro:
      'Semester exams, lab vivas, and placement tests carry intense pressure—especially when CGPA, family expectations, and hostel corridor comparisons collide. This guide walks through why your mind blanks under pressure and gives you calm, repeatable tools to use before and during an exam.',
    sections: [
      {
        heading: 'Why your brain freezes under pressure',
        body: 'When an exam feels high-stakes, your sympathetic nervous system treats it like a physical threat and releases adrenaline and cortisol.',
        points: [
          'Blood flow shifts toward quick fight-or-flight reactions, temporarily reducing access to calm working memory.',
          'Physical symptoms—racing pulse, sweaty palms, tight chest, shallow breathing—are harmless adrenaline signals.',
          'Naming the sensation ("My body is having an adrenaline surge, not a catastrophe") helps lower the alarm.',
        ],
      },
      {
        heading: 'A 3-minute reset before opening your notes',
        body: 'Instead of forcing yourself to study while tense, settle your nervous system first so studying actually sticks.',
        points: [
          'Extended exhale breathing: inhale gently through your nose for 4 seconds, exhale slowly for 6 seconds, repeat 5 times.',
          'Drop your shoulders away from your ears, unclench your jaw, and press both feet firmly into the floor.',
          'Drink a few sips of water and put your phone in another bag or on Do Not Disturb for 25 minutes.',
        ],
      },
      {
        heading: 'Breaking the "whole syllabus" spiral',
        points: [
          'Never stare at the entire syllabus at once—pick one sub-topic or one past-year question.',
          'Set a 10-minute starter timer; tell yourself you are allowed to stop when it rings (most times, starting is the hardest hurdle).',
          'Mute corridor and WhatsApp chatter about "how many revisions" others have completed.',
        ],
      },
      {
        heading: 'If you blank out inside the exam hall',
        points: [
          'Close your eyes for 15 seconds, take two slow long exhales, and release your pen.',
          'Skip the stuck question and answer one short question you know well to rebuild momentum.',
          'Write down related keywords or formulas in the margin—partial cues often unlock full recall.',
        ],
      },
    ],
    tryToday: [
      'Practice 5 rounds of 4-in / 6-out breathing once during a calm moment so your body learns the cue.',
      'Choose a single 10-minute task for tonight instead of a 10-hour study plan.',
      'Write your night-before checklist on paper so your mind does not loop on it in bed.',
    ],
    reflectionPrompts: [
      'What exact thought shows up right before I feel my chest tighten about exams?',
      'If a close friend told me they were panicking about this paper, what would I remind them?',
    ],
    whenToSeekHelp:
      'If anxiety makes it hard to sleep, eat, or attend classes for two weeks or more—or causes frequent panic attacks—consider speaking with a licensed counsellor or your college wellness cell.',
    campusNote:
      'Most Indian colleges allow you to speak with the Student Wellness Cell or Faculty Advisor privately before exams if stress or health issues affect your preparation.',
  },
  {
    id: 'guide-depression',
    category: 'Depression',
    title: 'When Heavy Days Keep Lingering',
    summary: 'Understanding low mood in college and taking tiny, non-judgmental steps forward.',
    readTime: '7 min read',
    keyTakeaway:
      'Low mood drains energy first, then twists your thoughts into self-blame. Small acts of basic care—not willpower lectures—help you move through heavy days.',
    intro:
      'Everyone has an off day, but when numbness, exhaustion, or sadness quietly stretches into weeks, even showering or walking to the mess can feel monumental. You are not lazy or broken—this guide offers a gentle, practical way to understand what is happening and stay supported.',
    sections: [
      {
        heading: 'Noticing the quieter signs of low mood',
        body: 'Depression in college rarely looks like crying all day; it often hides behind ordinary student routines.',
        points: [
          'Feeling emotionally flat, numb, or disconnected even around friends.',
          'Losing interest in clubs, music, sports, or hobbies you normally enjoy.',
          'Sleeping far too much or lying awake for hours, alongside appetite changes.',
          'Harsh inner self-talk ("Everyone handles college except me", "I am wasting my parents’ money").',
        ],
      },
      {
        heading: 'Minimum viable care for low-energy days',
        body: 'On heavy days, shrink the definition of a "good day" down to gentle survival basics.',
        points: [
          'Drink one full glass of water and eat something simple and warm.',
          'Open the hostel curtains or step onto a balcony/corridor for 5 minutes of natural daylight.',
          'Wash your face, brush your teeth, or change into fresh clothes—small physical resets matter.',
        ],
      },
      {
        heading: 'Staying gently tethered to people',
        points: [
          'You do not have to explain everything—send a low-pressure text: "Having a quiet week, just wanted to say hi."',
          'Sit in a library or common area instead of isolating completely in your room all day.',
          'Give yourself permission to skip non-essential social events without inventing elaborate excuses.',
        ],
      },
      {
        heading: 'Separating mood from identity',
        points: [
          'Notice harsh thoughts as symptoms of fatigue ("My mind is telling me nothing matters right now"), not objective facts.',
          'Avoid making major academic or life decisions while exhausted—wait for a steadier window or talk it through with someone trusted.',
        ],
      },
    ],
    tryToday: [
      'Pick just one minimum-care anchor: water, daylight, a warm meal, or a 5-minute walk.',
      'Text one person you feel safe around, even just a meme or a short check-in.',
      'Write down one small thing you carried today without judging how small it is.',
    ],
    reflectionPrompts: [
      'What feels heaviest right now—my body’s energy, my thoughts, or feeling alone with them?',
      'Who is one person I could sit beside in silence without having to pretend I am okay?',
    ],
    whenToSeekHelp:
      'If low mood, hopelessness, or loss of interest lasts two weeks or longer, please consider speaking with a qualified professional. Free, confidential support is available 24/7 via Tele-MANAS (14416).',
    campusNote:
      'If missed attendance or assignments are piling up because of low mood, a brief doctor’s or counsellor’s note through your campus wellness centre can help you request academic accommodations discreetly.',
  },
  {
    id: 'guide-mindfulness',
    category: 'Mindfulness',
    title: 'Everyday Grounding for Busy Hostels',
    summary: 'Micro-mindfulness habits that fit between lectures, mess queues, and late-night study.',
    readTime: '5 min read',
    keyTakeaway:
      'You do not need a silent room or a 30-minute meditation app to practice mindfulness. Sixty seconds of sensory awareness can interrupt an overthinking spiral.',
    intro:
      'Hostels and PGs are loud, crowded, and rarely peaceful. Traditional meditation advice often feels impossible when a roommate is on a call or construction noise starts at 7 AM. This guide focuses on practical, eyes-open grounding techniques built for real Indian campus life.',
    sections: [
      {
        heading: 'What mindfulness actually is (and is not)',
        points: [
          'It is NOT clearing your mind completely or forcing yourself to feel happy.',
          'It IS gently noticing where your attention wandered—and bringing it back to the present moment without scolding yourself.',
          'Every time you notice your mind spiraling and come back, that IS the practice.',
        ],
      },
      {
        heading: 'The 5-4-3-2-1 sensory reset',
        body: 'Useful anywhere—in a crowded lecture hall, bus, mess queue, or lying awake at night.',
        points: [
          '5 things you can SEE right now (colors, shadows, textures).',
          '4 things you can physically TOUCH (fabric, cold wall, desk edge, floor under your feet).',
          '3 things you can HEAR (fan hum, distant footsteps, birds, your own breath).',
          '2 things you can SMELL (chai, soap, fresh air, notebook paper).',
          '1 thing you can TASTE (water, mint, or simply the neutral taste in your mouth).',
        ],
      },
      {
        heading: 'Micro-habits between lectures',
        points: [
          'Walking anchor: leave your phone in your pocket for one 3-minute walk between classes and feel each footstep.',
          'First-sip pause: before checking notifications in the morning, feel the warmth of your water or chai cup.',
          'Box breathing (4-4-4-4): trace a square silently with your thumb against your palm during tense conversations.',
        ],
      },
    ],
    tryToday: [
      'Try the 5-4-3-2-1 check-in once today—even when you are not stressed—so it becomes familiar.',
      'Take one short walk across campus without earphones and notice three details you usually miss.',
    ],
    reflectionPrompts: [
      'Where on campus does my body automatically feel even slightly calmer?',
      'Which moment of my daily routine is easiest to turn into a 60-second pause?',
    ],
    whenToSeekHelp:
      'Grounding techniques help calm acute overwhelm, though they are not a cure for persistent trauma, panic disorder, or depression. If flashbacks or dissociation happen often, a licensed therapist can guide safer approaches.',
    campusNote:
      'Many students find a quiet "third space"—a library mezzanine, garden bench, or temple/quiet hall corner—for 10 minutes of daily reset away from their hostel bed.',
  },
  {
    id: 'guide-sleep',
    category: 'Sleep',
    title: 'Reclaiming Rest in Hostel & PG Life',
    summary: 'Wind-down routines when your mind races at 2 AM or roommates keep different hours.',
    readTime: '6 min read',
    keyTakeaway:
      'Sleep cannot be forced—it arrives when your mind stops trying to solve tomorrow in the dark and your body receives gentle cues that the day is over.',
    intro:
      'Late-night assignments, bright tube lights, roommate gaming calls, and 2 AM overthinking make quality sleep one of the hardest challenges in college. This guide offers realistic sleep habits that work even when you do not control the room lights or corridor noise.',
    sections: [
      {
        heading: 'Quieting the late-night thought loop',
        points: [
          'Brain-dump pad: keep a scrap of paper beside your bed and write tomorrow’s worries or to-dos down so your brain stops rehearsing them.',
          'The 25-minute rule: if you are wide awake and frustrated after ~25 minutes, sit up in dim light and read something gentle until you feel sleepy again.',
          'Drop the clock-watching math ("If I sleep now I get 4 hours 12 minutes")—it spikes alertness and makes sleep harder.',
        ],
      },
      {
        heading: 'Adapting to shared hostel rooms',
        points: [
          'A simple soft eye mask and foam earplugs can transform sleep when roommates stay up late.',
          'Use steady brown noise or gentle rain audio on low volume to mask sudden corridor doors or laughter.',
          'Agree calmly during daytime hours on a shared "dim lights / headphones after midnight" compromise.',
        ],
      },
      {
        heading: 'Daytime cues that improve night sleep',
        points: [
          'Get 10 minutes of natural morning daylight—it anchors your internal sleep clock far better than any supplement.',
          'Try pausing chai, coffee, or energy drinks 6–8 hours before bedtime.',
          'Keep your bed primarily for resting rather than all-day studying, when possible.',
        ],
      },
    ],
    tryToday: [
      'Write tomorrow’s top 3 tasks on paper 30 minutes before sleeping.',
      'Turn on warm night-shift mode and lower screen brightness after 10 PM.',
    ],
    reflectionPrompts: [
      'What usually keeps me awake later than I intended—stress, revenge procrastination, noise, or habit?',
      'What is one tiny 15-minute wind-down cue that actually feels comforting to me?',
    ],
    whenToSeekHelp:
      'If insomnia persists for most nights across several weeks, or leaves you unable to function in daytime lectures, speak with a doctor or campus counsellor. Avoid taking sleeping pills without a prescription.',
    campusNote:
      'All-nighters before exams often hurt memory recall more than they help. Even 4–5 hours of steady rest consolidates concepts better than pushing straight through to dawn.',
  },
  {
    id: 'guide-burnout',
    category: 'Burnout',
    title: 'Recovering from Semester & Placement Burnout',
    summary: 'How to spot emotional exhaustion early and rest without feeling guilty.',
    readTime: '6 min read',
    keyTakeaway:
      'Rest is not a prize you earn after finishing an endless list—it is the maintenance your brain needs to keep caring, thinking, and learning.',
    intro:
      'Between back-to-back assignments, DSA/placement prep, society deadlines, and attendance rules, college can feel like a treadmill with no off switch. Burnout builds quietly until you feel hollowed out, cynical, and exhausted even after sleeping.',
    sections: [
      {
        heading: 'Burnout vs. ordinary tiredness',
        points: [
          'Tiredness improves after one good weekend of sleep; burnout lingers even after rest.',
          'Key signs: brain fog, irritability, dreading simple emails/lectures, and feeling detached from goals you used to care about.',
          'You cannot out-hustle nervous system depletion—pushing harder usually extends recovery time.',
        ],
      },
      {
        heading: 'Stepping off the guilt cycle',
        points: [
          'Notice "productivity guilt"—the belief that resting means you are falling behind.',
          'Separate "urgent today" from "important eventually"; pause one non-essential club or side task for two weeks.',
          'Communicate early and briefly ("I am stretched thin this week and need to hand off this task")—most peers understand far more than you fear.',
        ],
      },
      {
        heading: 'Real recovery (not doomscrolling)',
        points: [
          'Scrolling for 2 hours looks like rest but keeps your brain overstimulated and comparing itself to others.',
          'Try active low-pressure rest: slow walk, stretching, warm shower, music without multitasking, or talking with a friend about non-college life.',
        ],
      },
    ],
    tryToday: [
      'Schedule one 45-minute block today with zero productivity goals and zero guilt.',
      'Move one non-urgent task to next week so tonight has breathing room.',
    ],
    reflectionPrompts: [
      'Which responsibility is draining the most energy relative to how much it genuinely matters to me?',
      'What did I do for fun before college got so busy?',
    ],
    whenToSeekHelp:
      'If burnout turns into persistent numbness, dread of waking up, or physical symptoms like frequent headaches and stomach trouble, talking with a counsellor can help you rebuild sustainable boundaries.',
    campusNote:
      'Placement season feels all-or-nothing, but careers span decades—not one campus drive. Protect your health so you are still standing strong when opportunities come.',
  },
  {
    id: 'guide-homesickness',
    category: 'Homesickness',
    title: 'Handling Homesickness & Sunday Evening Blues',
    summary: 'Staying rooted when you are hundreds of kilometres away from family and familiar food.',
    readTime: '5 min read',
    keyTakeaway:
      'Missing home does not mean you chose the wrong college—it means you are human and you have people who matter to you.',
    intro:
      'Moving across states for college brings new freedom—and a quiet ache that often hits hardest on Sunday evenings, festivals, or after hanging up a call with your parents. This guide helps you honour your roots while slowly building comfort where you are.',
    sections: [
      {
        heading: 'Why it hits hardest on weekends & festivals',
        points: [
          'Weekday lectures, labs, and corridors keep your mind occupied; quiet Sunday evenings leave room for longing.',
          'Comparing yourself to classmates who seem "already settled" makes normal homesickness feel shameful.',
          'Two truths can coexist: you are proud to be here AND you miss the comfort of being known effortlessly at home.',
        ],
      },
      {
        heading: 'Building small bridges between home and campus',
        points: [
          'Bring familiar anchors to your desk: a photo, a favourite mug, music from home, or a familiar snack.',
          'Create a predictable Sunday ritual—walk around campus while calling an old friend or family member.',
          'If phone calls home trigger tears every time, try shorter voice notes during the week so it feels less overwhelming.',
        ],
      },
      {
        heading: 'Slowly making campus feel less foreign',
        points: [
          'Friendship in college often grows through tiny repeats: sitting beside the same classmate, grabbing chai after lab, joining one casual hobby group.',
          'Explore one new corner of the city or campus every couple of weeks so you begin forming your own positive memories.',
        ],
      },
    ],
    tryToday: [
      'Send a quick voice note or photo from your day to someone you miss.',
      'Plan one comforting, low-pressure ritual for this coming Sunday evening.',
    ],
    reflectionPrompts: [
      'What specific thing do I miss most—a person, familiar food, language, or simply not having to "perform"?',
      'What small piece of home can I recreate in my hostel room this week?',
    ],
    whenToSeekHelp:
      'Homesickness usually softens in waves over a few weeks or months. If it continues keeping you isolated, crying daily, or unable to attend classes, reach out to a counsellor or trusted faculty mentor.',
    campusNote:
      'Regional student clubs and cultural committees often host festival dinners—going even once can instantly make a huge campus feel smaller and warmer.',
  },
  {
    id: 'guide-relationships',
    category: 'Relationships',
    title: 'Roommate Boundaries & Campus Relationships',
    summary: 'Navigating shared rooms, friend-group shifts, and breakups while keeping your peace.',
    readTime: '6 min read',
    keyTakeaway:
      'Healthy boundaries are not aggressive—they are calm, clear requests that help both people live together with less resentment.',
    intro:
      'In college, you live, eat, and study inches away from peers. Whether it is roommate friction, shifting friend circles, or running into an ex in the mess, relationship stress hurts extra sharply when you cannot simply go home at 5 PM.',
    sections: [
      {
        heading: 'Having calm roommate conversations',
        body: 'Bring up small frustrations early during a calm daytime moment—not at 2 AM when you are furious.',
        points: [
          'Use "I" statements instead of accusations: "I struggle to sleep with lights on after 12:30—could we use a desk lamp or find a compromise?"',
          'Focus on specific habits (noise, chores, guests) rather than judging their character.',
          'Keep a backup "third place" on campus (library, study room, garden) so your room is not your only refuge.',
        ],
      },
      {
        heading: 'When friend groups shift',
        points: [
          'First-year friend groups often change as people discover different interests and schedules—this is painful, yet very common.',
          'Quality matters far more than being inside the loudest group in the canteen.',
        ],
      },
      {
        heading: 'Navigating a breakup on campus',
        points: [
          'Mute social updates temporarily—repeated reminders reopen healing wounds.',
          'Seeing an ex in lectures or the mess is hard; sit with one supportive friend and give yourself an easy exit plan.',
          'Let yourself grieve without rushing to "win" the breakup or prove you are fine.',
        ],
      },
    ],
    tryToday: [
      'Write down one small boundary you have been postponing and practice saying it calmly in one sentence.',
      'Check in with a friend who makes you feel safe to be your ordinary self.',
    ],
    reflectionPrompts: [
      'Am I hoping someone will guess what I need instead of stating it kindly and clearly?',
      'Which relationship in my life right now feels genuinely mutual and steady?',
    ],
    whenToSeekHelp:
      'If a living situation involves bullying, harassment, threats, or emotional abuse, do not handle it silently. Speak with your hostel warden, Anti-Ragging / Internal Complaints Committee, or a trusted counsellor.',
    campusNote:
      'Most hostels allow formal room-change requests at the start of a semester or mid-term through the Chief Warden’s office if mediation does not resolve serious conflict.',
  },
  {
    id: 'guide-financial',
    category: 'Financial & Career',
    title: 'Easing Money & Family Expectation Pressure',
    summary: 'Steadying yourself when tuition, PG expenses, or career comparisons feel overwhelming.',
    readTime: '6 min read',
    keyTakeaway:
      'Financial stress and family expectations carry quiet shame that does not belong to you. Your worth as a person is not measured by a salary package.',
    intro:
      'Many students carry immense unspoken pressure: tuition fees, PG rent, education loans, supporting siblings, or feeling like one "wrong" career choice will disappoint an entire family. This guide offers both emotional grounding and practical Indian campus pointers.',
    sections: [
      {
        heading: 'Unpacking silent financial shame',
        points: [
          'Talking about money feels taboo on many campuses, which tricks students into thinking everyone else has unlimited backing.',
          'Stress over fees creates a constant background drain on attention and sleep—you are not imagining how heavy it feels.',
        ],
      },
      {
        heading: 'Practical campus & scholarship steps',
        points: [
          'Check the National Scholarship Portal (scholarships.gov.in) and UGC/AICTE merit-cum-means or state schemes.',
          'Ask your Dean of Student Affairs or Student Welfare Cell quietly about fee-instalment plans or emergency student aid funds.',
          'Keep a simple weekly spending view on paper—clarity reduces vague dread even when budgets are tight.',
        ],
      },
      {
        heading: 'Steadying yourself under family & peer comparison',
        points: [
          'Cousin and hostel "package" talk highlights outliers and skips the years of growth that follow a first job.',
          'Focus on one controllable skill, project, or application per day instead of trying to predict the next five years.',
          'Remind yourself: "I can deeply respect my family’s sacrifices without turning every expectation into a verdict on my worth."',
        ],
      },
    ],
    tryToday: [
      'Bookmark your college Student Welfare Cell page or scholarship office hours for one concrete check-in.',
      'Write down three things about your character or growth that have nothing to do with money or grades.',
    ],
    reflectionPrompts: [
      'Which pressure is genuinely mine, and which pressure am I carrying to keep someone else happy?',
      'What is one realistic, manageable step I can take this week around finances or career prep?',
    ],
    whenToSeekHelp:
      'If financial worry or fear of disappointing family is causing panic, sleeplessness, or thoughts of giving up, reach out immediately to a counsellor or Tele-MANAS (14416, 24/7, free).',
    campusNote:
      'Alumni associations and campus student-aid funds often have confidential hardship grants that students never hear about simply because they are hesitant to ask.',
  },
];

export const DAILY_WELLNESS_TIPS = [
  'Drink a full glass of water before your first cup of chai or coffee today.',
  'Unclench your jaw, drop your shoulders away from your ears, and take one slow exhale.',
  'You do not have to earn rest by finishing every single item on your to-do list.',
  'Step outside for 5 minutes of natural daylight between classes—it helps reset your sleep clock.',
  'Mute one noisy group chat for the evening if your brain feels overstimulated.',
  'Eat something warm and nourishing tonight—skipping meals quietly worsens anxiety.',
  'Shrink tomorrow’s scariest task down to a 10-minute starting step.',
  'Send a quick "thinking of you" text to one friend who makes you feel like yourself.',
];

export const THERAPY_FAQS = [
  {
    q: 'Is anyone reviewing therapy intake forms right now?',
    a: 'Not yet. SafeMind Campus does not currently have a team reviewing submissions or matching students with therapists, so we cannot promise a reply.',
  },
  {
    q: 'Where can I get free, confidential counselling right now?',
    a: 'Call Tele-MANAS at 14416 or 1800-891-4416 (24/7, toll-free, Govt. of India) or iCALL at 9152987821 (Mon–Sat, 8 AM – 10 PM). In an immediate emergency, call 112.',
  },
  {
    q: 'Is my form shared with my college or parents?',
    a: 'No. If you choose to save an interest form, it is never shared with your college administration, professors, or parents.',
  },
];

export const VOLUNTEER_ROLES = [
  {
    id: 'Peer Listener',
    title: 'Peer Listener',
    commitment: 'Planned role • 4–6 hours / week • Remote',
    summary: 'Offer warm, non-judgmental active listening to fellow students once volunteer onboarding launches.',
    requirements: ['Current college student or recent graduate in India', 'Compassionate, non-judgmental communication', 'Commitment to strict confidentiality'],
  },
  {
    id: 'Crisis Support',
    title: 'Crisis Support',
    commitment: 'Planned role • 6–8 hours / week • Trained Shift',
    summary: 'Help share Indian crisis helplines like Tele-MANAS (14416) and 112 once trained supervision is in place.',
    requirements: ['Psychology/Social Work background or prior helpline training', 'Calm presence under pressure', 'Completion of crisis-response training'],
  },
  {
    id: 'Wellness Workshop',
    title: 'Wellness Workshop',
    commitment: 'Planned role • 2–4 hours / week • Campus / Online',
    summary: 'Co-host gentle campus circles on exam stress, mindfulness, and healthy boundaries.',
    requirements: ['Comfort facilitating small student groups', 'Interest in mental health literacy', 'Collaborative spirit'],
  },
];

export const JOURNAL_PROMPTS = [
  'What is one thing I am carrying right now that I wish someone understood?',
  'If my best friend were having the week I am having, what would I say to them?',
  'What felt heavy today, and what felt even slightly comforting?',
  'What is one small boundary I want to protect this week?',
  'What does my body need right now—rest, water, movement, or quiet?',
];

export const EXTRA_RESOURCES_DIRECTORY = {
  apps: [
    { name: 'Wysa', desc: 'Evidence-based CBT & mindfulness companion co-built in India.' },
    { name: 'Insight Timer', desc: 'Thousands of free guided meditations, sleep tracks, and breathing timers.' },
    { name: 'MindPeers', desc: 'India-based mental fitness & affordable student counselling platform.' },
    { name: 'Amaha (formerly InnerHour)', desc: 'Self-care tools, mood tracking, and licensed Indian therapists.' },
    { name: 'Headspace (Student Plan)', desc: 'Discounted guided meditation and sleepcasts for university students.' },
  ],
  books: [
    { name: 'Maybe You Should Talk to Someone — Lori Gottlieb', desc: 'A warm, honest look at therapy and being human.' },
    { name: 'Self-Compassion — Kristin Neff', desc: 'Practical tools to quiet harsh inner criticism.' },
    { name: 'Why Has Nobody Told Me This Before? — Dr. Julie Smith', desc: 'Bite-sized, actionable mental health toolkit for everyday stress.' },
    { name: 'The Comfort Book — Matt Haig', desc: 'Short, gentle reflections for heavy nights and anxious days.' },
    { name: 'Atomic Habits — James Clear', desc: 'Helpful for breaking procrastination into tiny, sustainable routines.' },
  ],
  communities: [
    { name: 'TISS iCALL Psychosocial Network', desc: 'Free telephone & email counselling by trained professionals in India.' },
    { name: 'The Live Love Laugh Foundation', desc: 'Mental health awareness, resources, and therapist directory across India.' },
    { name: 'Mariwala Health Initiative', desc: 'Queer-affirmative and marginalized-community-friendly mental health directory.' },
    { name: 'Sangath India', desc: 'Non-profit offering youth mental health research and community support.' },
    { name: 'Your Campus Student Wellness Cell', desc: 'Most IITs, NITs, central & private universities offer free on-campus counsellors.' },
  ],
  podcasts: [
    { name: 'The Happiness Lab — Dr. Laurie Santos', desc: 'Science-backed insights on stress, connection, and college pressure.' },
    { name: 'Sleep With Me', desc: 'Rambling, soothing bedtime stories designed to quiet a racing 2 AM mind.' },
    { name: 'Therapy for Black Girls / South Asian Mental Health Podcasts', desc: 'Honest conversations about family expectations and identity.' },
  ],
  financialAid: [
    { name: 'National Scholarship Portal (scholarships.gov.in)', desc: 'Central & state scholarships for UG/PG students across India.' },
    { name: 'College Student Welfare / Fee Concession Cell', desc: 'Ask your Dean of Student Affairs about emergency aid or fee-instalment plans.' },
    { name: 'UGC & AICTE Student Schemes', desc: 'Merit-cum-means and single-girl-child / special-category fellowships.' },
  ],
};
