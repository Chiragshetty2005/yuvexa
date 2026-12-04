export type SupportLink = {
  label: string
  href: string
}

export type SupportTopic = {
  question: string
  answer: string
  keywords: string[]
  links?: SupportLink[]
}

// The first seven entries are the visible FAQ. The extra topics only power the
// bottom-right guide, so the FAQ layout and its "07 questions" count stay put.
export const faqs: SupportTopic[] = [
  {
    question: 'Who is Yuvexa for?',
    answer:
      'Students in their pre-final or final year, and recent graduates, who want to build practical evidence before their first role. You do not need a polished CV to start.',
    keywords: [
      'who is it for',
      'who is this for',
      'who',
      'eligible',
      'eligibility',
      'who can join',
      'who can apply',
      'who is eligible',
      'am i eligible',
      'can i join',
      'students',
      'graduates',
      'recent graduate',
      'pre-final',
      'final year',
      'college',
    ],
  },
  {
    question: 'Is Yuvexa a course platform?',
    answer:
      'No. A Yuvexa pathway is organised around a real role, not a catalogue of videos. You learn the foundations, practise the work and leave with assessed projects.',
    keywords: [
      'course platform',
      'course',
      'platform',
      'video',
      'syllabus',
      'catalogue',
      'catalog',
      'bootcamp',
    ],
  },
  {
    question: 'Do I need prior experience?',
    answer:
      'No. Pathways start with the foundations you need. What matters more is your curiosity, consistency and willingness to show your working.',
    keywords: [
      'prior experience',
      'no experience',
      'experience',
      'beginner',
      'prior',
      'background',
      'prerequisite',
    ],
  },
  {
    question: 'How much time does it take?',
    answer:
      'Most pathways are designed around six to eight weeks of part-time study, with weekly studio sessions and briefs you can fit around college.',
    keywords: [
      'how much time',
      'how long',
      'time',
      'long',
      'weeks',
      'duration',
      'part time',
      'schedule',
      'hours',
      'commitment',
      'alongside college',
    ],
  },
  {
    question: 'What do I leave with?',
    answer:
      'A portfolio of practical work, mentor feedback and stories you can use in interviews. You will also meet peers and practitioners who are further along the same path.',
    keywords: [
      'leave with',
      'portfolio',
      'certificate',
      'qualification',
      'outcome',
      'evidence',
      'projects',
    ],
  },
  {
    question: 'Does Yuvexa guarantee a job?',
    answer:
      'No. Yuvexa helps you build evidence and get in front of opportunities. The final hiring decision always belongs to the employer.',
    keywords: [
      'guarantee a job',
      'job guarantee',
      'guarantee',
      'job',
      'jobs',
      'placement',
      'placements',
      'hiring',
      'employment',
      'salary',
      'career',
      'careers',
    ],
  },
  {
    question: 'How do I get into the student portal?',
    answer:
      'Sign in with the email you joined with. If you have not requested access yet, use the form below and we will set up your workspace.',
    keywords: [
      'student portal',
      'portal',
      'login',
      'log in',
      'sign in',
      'workspace',
      'account',
      'access',
    ],
    links: [{ label: 'Open student portal', href: '/students/auth/' }],
  },
]

const guideTopics: SupportTopic[] = [
  {
    question: 'What is Yuvexa?',
    answer:
      'Yuvexa is a student pathway built around the work a junior role actually does. You choose a direction, build with mentors and leave with assessed projects you can show.',
    keywords: [
      'what is yuvexa',
      'about yuvexa',
      'about',
      'mission',
      'what do you do',
      'yuvexa',
    ],
    links: [{ label: 'See the pathway', href: '#pathway' }],
  },
  {
    question: 'Which pathways can I choose?',
    answer:
      'Current cohorts run in cyber security and data. The Junior SOC analyst pathway shows how a security pathway maps to a real role. We share the full pathway list and next cohort dates when you enquire.',
    keywords: [
      'which pathways',
      'pathway',
      'pathways',
      'which course',
      'which courses',
      'domain',
      'domains',
      'cyber security',
      'cyber',
      'security',
      'data',
      'soc',
      'analyst',
      'product',
      'growth',
    ],
    links: [
      { label: 'Explore the pathway', href: '#pathway' },
      { label: 'Request cohort details', href: '#apply' },
    ],
  },
  {
    question: 'What does it cost?',
    answer:
      'Costs and cohort dates are confirmed directly by the team so you get the current details. Use the enquiry form and we will send the full breakdown before you commit.',
    keywords: [
      'how much does it cost',
      'cost',
      'costs',
      'fee',
      'fees',
      'price',
      'pricing',
      'pay',
      'payment',
      'scholarship',
      'financial',
      'afford',
      'free',
    ],
    links: [{ label: 'Request details', href: '#apply' }],
  },
  {
    question: 'When does the next cohort start?',
    answer:
      'Cohort dates are confirmed by the team as each intake is scheduled. Send an enquiry and we will share the next start date and session times before you commit.',
    keywords: [
      'when does the next cohort start',
      'when does it start',
      'next cohort',
      'start date',
      'starting date',
      'cohort',
      'intake',
      'batch',
      'dates',
    ],
    links: [{ label: 'Request cohort dates', href: '#apply' }],
  },
  {
    question: 'How do I apply?',
    answer:
      'Use the enquiry form at the bottom of this page. Tell us the direction you are curious about and we will send next steps, cohort dates and portal access.',
    keywords: [
      'how do i apply',
      'apply',
      'application',
      'join',
      'enrol',
      'enroll',
      'sign up',
      'signup',
      'register',
      'admission',
      'get started',
    ],
    links: [{ label: 'Start an application', href: '#apply' }],
  },
  {
    question: 'Can I speak to someone?',
    answer:
      'Yes. The enquiry form reaches the team directly. If you already have portal access, sign in and use the mentor studio for pathway questions.',
    keywords: [
      'speak to someone',
      'speak to a person',
      'human',
      'person',
      'someone',
      'contact',
      'team',
      'talk',
      'speak',
      'email',
      'call',
      'support',
      'help',
    ],
    links: [
      { label: 'Talk to the team', href: '#apply' },
      { label: 'Open student portal', href: '/students/auth/' },
    ],
  },
  {
    question: 'How does the programme run?',
    answer:
      'It is part-time and studio-led: weekly briefs, mentor feedback and peer reviews. Most pathways are designed around six to eight weeks, with work you can fit around college. The team can confirm the exact session format for your cohort.',
    keywords: [
      'how does the programme run',
      'format',
      'online',
      'remote',
      'in person',
      'campus',
      'studio',
      'classes',
      'weekly',
      'programme',
      'program',
      'how does it work',
    ],
    links: [{ label: 'See how it works', href: '#approach' }],
  },
  {
    question: 'Do I get a certificate?',
    answer:
      'The outcome is a body of assessed work and interview-ready stories, not another certificate. You leave with portfolio pieces and mentor feedback.',
    keywords: [
      'do i get a certificate',
      'certificate',
      'degree',
      'diploma',
      'qualification',
      'accredited',
      'certification',
    ],
    links: [{ label: 'What you leave with', href: '#approach' }],
  },
  {
    question: 'Can I preview the student portal?',
    answer:
      'Yes. The demo workspace shows the overview, pathway, practice, to-do and opportunities views without signing in.',
    keywords: [
      'preview the portal',
      'demo',
      'preview',
      'see the portal',
      'try the portal',
      'workspace preview',
    ],
    links: [{ label: 'Preview the demo workspace', href: '/students/' }],
  },
  {
    question: 'How do I reset my password?',
    answer:
      'On the sign-in screen, choose Forgot password? and enter your email. If the email is on the list, a reset link is sent.',
    keywords: [
      'reset my password',
      'password',
      'reset',
      'forgot',
      'forgotten',
      'sign in problem',
      'login problem',
    ],
    links: [{ label: 'Go to sign in', href: '/students/auth/' }],
  },
  {
    question: 'Who are the mentors?',
    answer:
      'Mentors are practitioners who meet you in weekly studio time and give feedback on your briefs. The student portal also includes a mentor studio for pathway questions.',
    keywords: [
      'who are the mentors',
      'mentor',
      'mentors',
      'feedback',
      'studio',
      'practitioner',
      'coach',
    ],
    links: [{ label: 'See how it works', href: '#approach' }],
  },
  {
    question: 'What opportunities are available?',
    answer:
      'The student portal includes an opportunities board with internships, graduate roles and live briefs. The demo workspace shows the kinds of roles and briefs the pathway is built around.',
    keywords: [
      'what opportunities',
      'opportunity',
      'opportunities',
      'internship',
      'internships',
      'jobs',
      'roles',
    ],
    links: [{ label: 'Preview the workspace', href: '/students/' }],
  },
]

export const supportTopics: SupportTopic[] = [...faqs, ...guideTopics]
