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
    name: 'KIRAN (Ministry of Social Justice)',
    number: '1800-599-0019',
    hours: '24/7 • Toll-free',
    note: 'Early screening, first-aid, and crisis psychological support.',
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
  sections: { heading: string; points: string[] }[];
}

export const RESOURCE_GUIDES: ResourceGuide[] = [
  {
    id: 'guide-anxiety',
    category: 'Anxiety',
    title: 'Calming Exam & Performance Anxiety',
    summary: 'Practical ways to settle a racing heart before vivas, labs, and semester exams.',
    readTime: '4 min read',
    sections: [
      {
        heading: 'Why your brain freezes',
        points: [
          'High-stakes exams can trigger your nervous system’s threat response, making recall temporarily harder.',
          'Naming what is happening ("My body is having an adrenaline surge, not a catastrophe") lowers the alarm.',
        ],
      },
      {
        heading: 'Gentle resets you can do at your desk',
        points: [
          'Exhale longer than you inhale (in for 4, out for 6) for 5 rounds.',
          'Shrink the next step to 10 minutes on a single sub-topic instead of staring at the whole syllabus.',
          'Keep water nearby and avoid comparing your preparation speed with hostel corridor chatter.',
        ],
      },
    ],
  },
  {
    id: 'guide-depression',
    category: 'Depression',
    title: 'When Heavy Days Keep Lingering',
    summary: 'Understanding low mood in college and taking tiny, non-judgmental steps forward.',
    readTime: '5 min read',
    sections: [
      {
        heading: 'Noticing the signs',
        points: [
          'Persistent emptiness, losing interest in clubs or friends, sleeping too much or too little, and harsh self-criticism.',
          'Struggling for two weeks or more is a gentle signal that talking to a professional can really help.',
        ],
      },
      {
        heading: 'Low-energy anchors',
        points: [
          'Aim for "minimum viable care": a glass of water, opening the curtains, or sitting outside for 5 minutes.',
          'Send a single text to someone safe—"Having a low-energy day, just wanted to say hi."',
          'Skip guilt-tripping yourself for missed lectures; focus on one gentle step today.',
        ],
      },
    ],
  },
  {
    id: 'guide-mindfulness',
    category: 'Mindfulness',
    title: 'Everyday Grounding for Busy Hostels',
    summary: 'Micro-mindfulness habits that fit between lectures, mess queues, and late-night study.',
    readTime: '3 min read',
    sections: [
      {
        heading: 'No silent room required',
        points: [
          'Mindfulness is simply noticing where your attention is without judging yourself for wandering.',
          'Try sensory anchoring while walking across campus: feel your feet on the path and the breeze on your face.',
        ],
      },
      {
        heading: 'The 5-4-3-2-1 check-in',
        points: [
          '5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste.',
          'Takes 60 seconds and brings you back from future-worrying into the present.',
        ],
      },
    ],
  },
  {
    id: 'guide-sleep',
    category: 'Sleep',
    title: 'Reclaiming Rest in Hostel & PG Life',
    summary: 'Wind-down routines when your mind races at 2 AM or roommates keep different hours.',
    readTime: '4 min read',
    sections: [
      {
        heading: 'Quieting the late-night loop',
        points: [
          'Keep a small notepad beside your bed to "brain-dump" tomorrow’s tasks so you don’t have to mentally hold them.',
          'If you can’t sleep after 25 minutes, sit up in dim light and read something gentle until your eyelids feel heavy.',
        ],
      },
      {
        heading: 'Protecting your sleep cue',
        points: [
          'Dim screens 30 minutes before bed or switch on warm night-light mode.',
          'Earplugs or soft brown noise can help buffer noisy hostel corridors.',
        ],
      },
    ],
  },
  {
    id: 'guide-burnout',
    category: 'Burnout',
    title: 'Recovering from Semester & Placement Burnout',
    summary: 'How to spot emotional exhaustion early and rest without feeling guilty.',
    readTime: '4 min read',
    sections: [
      {
        heading: 'Burnout vs. ordinary tiredness',
        points: [
          'Burnout feels like cynicism, brain fog, and dread—even after sleeping 8 hours.',
          'You cannot out-hustle nervous system depletion; rest is fuel, not a reward.',
        ],
      },
      {
        heading: 'Practical recovery steps',
        points: [
          'Pause one non-essential society/club task for two weeks and communicate clearly.',
          'Schedule one 45-minute screen-free block daily with zero productivity goals.',
        ],
      },
    ],
  },
  {
    id: 'guide-homesickness',
    category: 'Homesickness',
    title: 'Handling Homesickness & Sunday Evening Blues',
    summary: 'Staying rooted when you are hundreds of kilometres away from family and familiar food.',
    readTime: '4 min read',
    sections: [
      {
        heading: 'Why it hits hardest on weekends',
        points: [
          'Weekday lectures keep your mind occupied; quiet Sunday evenings leave space for missing home.',
          'Missing home does not mean you chose the wrong college—it means you have people you love.',
        ],
      },
      {
        heading: 'Small comfort rituals',
        points: [
          'Create a predictable Sunday ritual: a comfort snack, a walk, or a call with a school friend.',
          'Bring small familiar touches to your hostel desk—a photo, music from home, or a favourite mug.',
        ],
      },
    ],
  },
  {
    id: 'guide-relationships',
    category: 'Relationships',
    title: 'Roommate Boundaries & Campus Relationships',
    summary: 'Navigating shared rooms, friend-group shifts, and breakups while keeping your peace.',
    readTime: '5 min read',
    sections: [
      {
        heading: 'Gentle roommate conversations',
        points: [
          'Use "I" statements during calm daytime hours ("I struggle to sleep with lights on after 1 AM—can we find a compromise?").',
          'Find a secondary "third place" on campus (library corner, garden bench) so your room isn’t your only refuge.',
        ],
      },
      {
        heading: 'After a breakup on campus',
        points: [
          'Seeing an ex in the mess or classes is uniquely painful; mute social updates temporarily to give yourself breathing room.',
          'Lean on one trusted friend who lets you talk without rushing you to "move on".',
        ],
      },
    ],
  },
  {
    id: 'guide-financial',
    category: 'Financial & Career',
    title: 'Easing Money & Family Expectation Pressure',
    summary: 'Steadying yourself when tuition, PG expenses, or career comparisons feel overwhelming.',
    readTime: '4 min read',
    sections: [
      {
        heading: 'Separating your worth from your wallet',
        points: [
          'Financial stress in college carries quiet shame that shouldn’t be yours to hold.',
          'Check your college’s Student Welfare Cell or Dean’s office for fee-instalment plans and emergency student aid.',
        ],
      },
      {
        heading: 'Handling comparison & family pressure',
        points: [
          'Remember that cousin/peer "package" talk rarely reflects full reality or long-term happiness.',
          'Focus on one controllable skill or application per day instead of trying to predict the next five years.',
        ],
      },
    ],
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
