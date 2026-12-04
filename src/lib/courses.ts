export type CourseDomain =
  | 'Cyber security'
  | 'Data & analytics'
  | 'Product & design'
  | 'Growth & marketing'

export type LessonType = 'Video' | 'Reading' | 'Exercise' | 'Studio'

export type CourseLesson = {
  id: string
  title: string
  type: LessonType
  duration: string
}

export type CourseChapter = {
  id: string
  index: string
  title: string
  summary: string
  lessons: CourseLesson[]
}

export type LiveClass = {
  id: string
  title: string
  host: string
  day: string
  time: string
  duration: string
  status: 'live' | 'upcoming'
  chapter: string
}

export type Recording = {
  id: string
  title: string
  duration: string
  date: string
  chapter: string
  poster: string
}

export type CourseNote = {
  id: string
  title: string
  summary: string
  updated: string
  body: string
}

export type Course = {
  id: string
  title: string
  shortTitle: string
  domain: CourseDomain
  eyebrow: string
  summary: string
  description: string
  level: string
  price: number
  originalPrice: number
  rating: string
  reviews: number
  learners: number
  hours: string
  format: string
  cover: string
  coverSmall: string
  coverAlt: string
  accent: string
  instructor: {
    name: string
    role: string
    initials: string
  }
  outcomes: string[]
  chapters: CourseChapter[]
  liveClasses: LiveClass[]
  recordings: Recording[]
  notes: CourseNote[]
}

type ChapterSeed = {
  title: string
  summary: string
  lessons: [title: string, type: LessonType, duration: string][]
}

type LiveSeed = [title: string, day: string, time: string, duration: string]

type CourseSeed = Omit<
  Course,
  'chapters' | 'liveClasses' | 'recordings' | 'notes'
> & {
  chapters: ChapterSeed[]
  live: LiveSeed[]
  recordings: [title: string, duration: string, date: string, chapter: number][]
  framework: {
    title: string
    summary: string
    body: string
  }
}

function pad(value: number) {
  return String(value).padStart(2, '0')
}

function makeCourse(seed: CourseSeed): Course {
  const chapters: CourseChapter[] = seed.chapters.map((chapter, chapterIndex) => ({
    id: `${seed.id}-chapter-${chapterIndex + 1}`,
    index: pad(chapterIndex + 1),
    title: chapter.title,
    summary: chapter.summary,
    lessons: chapter.lessons.map((lesson, lessonIndex) => ({
      id: `${seed.id}-lesson-${chapterIndex + 1}-${lessonIndex + 1}`,
      title: lesson[0],
      type: lesson[1],
      duration: lesson[2],
    })),
  }))

  const liveClasses: LiveClass[] = seed.live.map((session, index) => ({
    id: `${seed.id}-live-${index + 1}`,
    title: session[0],
    host: seed.instructor.name,
    day: session[1],
    time: session[2],
    duration: session[3],
    status: index === 0 ? 'live' : 'upcoming',
    chapter: chapters[Math.min(index + 2, chapters.length - 1)].title,
  }))

  const recordings: Recording[] = seed.recordings.map((recording, index) => ({
    id: `${seed.id}-recording-${index + 1}`,
    title: recording[0],
    duration: recording[1],
    date: recording[2],
    chapter: chapters[Math.min(recording[3] - 1, chapters.length - 1)].title,
    poster: seed.cover,
  }))

  const workbookBody = chapters
    .map(
      (chapter) =>
        `CHAPTER ${chapter.index} — ${chapter.title}\n${chapter.summary}\n\n${chapter.lessons
          .map((lesson) => `• ${lesson.title} (${lesson.type}, ${lesson.duration})`)
          .join('\n')}`,
    )
    .join('\n\n')

  const notes: CourseNote[] = [
    {
      id: `${seed.id}-workbook`,
      title: 'Course workbook',
      summary: 'Every chapter, the key ideas and the questions to carry into the work.',
      updated: 'Updated this week',
      body: workbookBody,
    },
    {
      id: `${seed.id}-framework`,
      title: seed.framework.title,
      summary: seed.framework.summary,
      updated: 'Updated 28 Nov',
      body: seed.framework.body,
    },
  ]

  return {
    ...seed,
    chapters,
    liveClasses,
    recordings,
    notes,
  }
}

const security = makeCourse({
  id: 'security-operations',
  title: 'Security Operations, End to End',
  shortTitle: 'Security operations',
  domain: 'Cyber security',
  eyebrow: 'Cohort course / Cyber security',
  summary:
    'A working sprint through the analyst’s day: read the signal, build the timeline, write the note and defend the call.',
  description:
    'Built with practising SOC leads, this course follows the work rather than the syllabus. You will move from network literacy to live investigation, then turn each project into evidence you can talk about in an interview.',
  level: 'Beginner to job-ready',
  price: 18000,
  originalPrice: 24000,
  rating: '4.9',
  reviews: 186,
  learners: 1840,
  hours: '22 hours',
  format: 'Self-paced + live studio',
  cover: '/assets/courses/course-security.webp',
  coverSmall: '/assets/courses/course-security-sm.webp',
  coverAlt: 'An analyst reviewing security alerts on a laptop and phone',
  accent: '#3f6b63',
  instructor: {
    name: 'Rhea Menon',
    role: 'Staff Security Engineer',
    initials: 'RM',
  },
  outcomes: [
    'Triage alerts with a repeatable, defensible method',
    'Investigate across SIEM, endpoint and identity logs',
    'Write decision-ready notes a response lead can act on',
    'Walk into a SOC interview with project evidence',
  ],
  chapters: [
    {
      title: 'Network & systems foundations',
      summary:
        'The shared language of the job: how traffic moves, where it is logged and what normal actually looks like.',
      lessons: [
        ['Packets, ports and protocols', 'Video', '18 min'],
        ['Reading a network diagram', 'Exercise', '24 min'],
        ['Where logs come from', 'Reading', '16 min'],
      ],
    },
    {
      title: 'Linux & log literacy',
      summary:
        'Get comfortable in the terminal, follow a trail through system logs and spot the details that change the story.',
      lessons: [
        ['The command line, practically', 'Video', '22 min'],
        ['Processes, users and permissions', 'Exercise', '28 min'],
        ['Reading auth and system logs', 'Studio', '34 min'],
      ],
    },
    {
      title: 'SIEM investigation',
      summary:
        'Use a SIEM the way an analyst does: start with a signal, build a timeline and separate noise from evidence.',
      lessons: [
        ['Searching with intent', 'Video', '21 min'],
        ['Building an investigation timeline', 'Exercise', '31 min'],
        ['Correlating alerts across sources', 'Studio', '38 min'],
      ],
    },
    {
      title: 'Alert triage',
      summary:
        'Make fast, defensible decisions about what needs attention now, what can wait and what needs escalation.',
      lessons: [
        ['Severity and impact', 'Reading', '15 min'],
        ['Phishing triage in practice', 'Exercise', '27 min'],
        ['Escalation notes', 'Studio', '24 min'],
      ],
    },
    {
      title: 'Incident response',
      summary:
        'Work through a simulated incident from first signal to containment, with the communication that holds it together.',
      lessons: [
        ['Contain, eradicate, recover', 'Video', '26 min'],
        ['Communicating under pressure', 'Studio', '32 min'],
        ['Incident review', 'Exercise', '29 min'],
      ],
    },
  ],
  live: [
    ['Live investigation: follow the signal', 'Today', '16:30', '45 min'],
    ['Triage clinic: bring a messy alert', 'Sat 05 Dec', '11:00', '60 min'],
    ['Interview studio: tell the story', 'Fri 11 Dec', '16:30', '45 min'],
  ],
  recordings: [
    ['Reading the signal: a full SIEM walkthrough', '42 min', '28 Nov', 3],
    ['From alert to timeline', '36 min', '26 Nov', 3],
    ['Writing the note that gets read', '28 min', '22 Nov', 4],
  ],
  framework: {
    title: 'Investigation note template',
    summary: 'The one-page structure Rhea uses for every investigation handover.',
    body: `THE ONE-PAGE INCIDENT NOTE\n\n1. Decision\nLead with the call: true positive, benign, or needs escalation. One sentence.\n\n2. What happened\nA short timeline of the signal, the evidence and the pivot points. Keep it factual.\n\n3. Evidence\nThree pieces of evidence that make the decision safe. Link to the query, the log line or the screenshot.\n\n4. Blast radius\nWho or what is affected. What you have ruled out. What you still cannot see.\n\n5. Next move\nThe smallest next action that reduces uncertainty, with an owner and a time.\n\nA good note lets someone else pick up the investigation without asking you a question.`,
  },
})

const data = makeCourse({
  id: 'data-analyst',
  title: 'Data Analyst Accelerator',
  shortTitle: 'Data analyst',
  domain: 'Data & analytics',
  eyebrow: 'Cohort course / Data & analytics',
  summary:
    'Turn messy questions into clean analysis, then into a decision someone can actually make.',
  description:
    'A practical path through SQL, modelling and visual storytelling. Every chapter ends with a small piece of analysis, and the final studio turns those pieces into a portfolio you can defend.',
  level: 'Beginner to job-ready',
  price: 16000,
  originalPrice: 21000,
  rating: '4.8',
  reviews: 142,
  learners: 1260,
  hours: '19 hours',
  format: 'Self-paced + live studio',
  cover: '/assets/courses/course-data.webp',
  coverSmall: '/assets/courses/course-data-sm.webp',
  coverAlt: 'A laptop showing a product analytics dashboard',
  accent: '#476b8a',
  instructor: {
    name: 'Kabir Shah',
    role: 'Lead Data Analyst',
    initials: 'KS',
  },
  outcomes: [
    'Write SQL that answers a real business question',
    'Clean and model data without losing the story',
    'Build a dashboard that survives a critique',
    'Present one analysis with confidence',
  ],
  chapters: [
    {
      title: 'Spreadsheets to SQL',
      summary:
        'Move from familiar rows and columns into queries that can answer questions at scale.',
      lessons: [
        ['SELECT and the shape of a question', 'Video', '20 min'],
        ['Joins without fear', 'Exercise', '30 min'],
        ['Aggregation that answers something', 'Studio', '26 min'],
      ],
    },
    {
      title: 'Data cleaning & modelling',
      summary:
        'Find the grain, handle the mess and build a small model that makes the next question easier.',
      lessons: [
        ['Finding the grain', 'Reading', '17 min'],
        ['Cleaning without losing the story', 'Exercise', '32 min'],
        ['A small dimensional model', 'Video', '24 min'],
      ],
    },
    {
      title: 'Visual storytelling',
      summary:
        'Choose the chart, add the annotation and build the one-slide readout that makes the point land.',
      lessons: [
        ['Choosing the chart', 'Video', '18 min'],
        ['Annotation and hierarchy', 'Studio', '29 min'],
        ['The one-slide readout', 'Exercise', '25 min'],
      ],
    },
    {
      title: 'Experiment analysis',
      summary:
        'Pick metrics, read a test honestly and know when a flat result is still a useful result.',
      lessons: [
        ['Metrics and guardrails', 'Reading', '16 min'],
        ['Reading a test honestly', 'Exercise', '28 min'],
        ['When the result is flat', 'Studio', '23 min'],
      ],
    },
    {
      title: 'Portfolio studio',
      summary:
        'Turn the chapter work into a portfolio piece with a clear question, method and recommendation.',
      lessons: [
        ['A question worth asking', 'Studio', '20 min'],
        ['Build the analysis', 'Exercise', '45 min'],
        ['Present and defend', 'Studio', '35 min'],
      ],
    },
  ],
  live: [
    ['SQL clinic: bring a query', 'Today', '18:00', '45 min'],
    ['Dashboard critique', 'Sun 06 Dec', '11:00', '60 min'],
    ['Portfolio review', 'Sat 12 Dec', '10:30', '60 min'],
  ],
  recordings: [
    ['A first analysis, end to end', '44 min', '27 Nov', 1],
    ['Joins in the wild', '31 min', '24 Nov', 1],
    ['The readout that changed the decision', '38 min', '20 Nov', 3],
  ],
  framework: {
    title: 'Metric definition worksheet',
    summary: 'A short worksheet for making a metric mean the same thing to everyone.',
    body: `METRIC DEFINITION WORKSHEET\n\nMetric name:\n\nPlain-language definition:\nWhat is counted, for whom, and when?\n\nFormula:\nNumerator / denominator, with every filter written down.\n\nGrain:\nOne row per what? One user per day, or one order per hour?\n\nGuardrails:\nWhat could improve this metric while making the product worse?\n\nDecision:\nWhat would we do differently if this moved by 5%?\n\n\nIf the team cannot agree on the decision, the metric is not ready yet.`,
  },
})

const product = makeCourse({
  id: 'product-discovery',
  title: 'Product Discovery Lab',
  shortTitle: 'Product discovery',
  domain: 'Product & design',
  eyebrow: 'Cohort course / Product & design',
  summary:
    'Find the real problem, talk to the people living it, and make something small enough to learn from.',
  description:
    'A studio course in research, synthesis and prototyping. You will run interviews, turn notes into insight and test a prototype without defending it. The output is a product brief with evidence behind it.',
  level: 'Beginner to job-ready',
  price: 14500,
  originalPrice: 19000,
  rating: '4.9',
  reviews: 98,
  learners: 920,
  hours: '18 hours',
  format: 'Self-paced + live studio',
  cover: '/assets/courses/course-product.webp',
  coverSmall: '/assets/courses/course-product-sm.webp',
  coverAlt: 'A designer sketching a user journey by hand',
  accent: '#8b5d45',
  instructor: {
    name: 'Meera Iyer',
    role: 'Product Lead',
    initials: 'MI',
  },
  outcomes: [
    'Write a discussion guide that does not lead the witness',
    'Turn raw notes into a sharp insight statement',
    'Prototype the smallest version worth testing',
    'Present a product bet with evidence behind it',
  ],
  chapters: [
    {
      title: 'Research foundations',
      summary:
        'Start with the decision. Then decide who to talk to and what a useful conversation looks like.',
      lessons: [
        ['The decision behind the research', 'Video', '19 min'],
        ['Who to talk to', 'Exercise', '22 min'],
        ['A discussion guide that listens', 'Reading', '16 min'],
      ],
    },
    {
      title: 'Interview craft',
      summary:
        'Open without leading, follow the story and capture evidence while the conversation is live.',
      lessons: [
        ['Opening without leading', 'Studio', '27 min'],
        ['The five whys, gently', 'Exercise', '25 min'],
        ['Capturing evidence', 'Video', '18 min'],
      ],
    },
    {
      title: 'Synthesis & insight',
      summary:
        'Move from a wall of notes to the three themes that actually change the next decision.',
      lessons: [
        ['From notes to themes', 'Exercise', '30 min'],
        ['The insight statement', 'Reading', '15 min'],
        ['Opportunity mapping', 'Studio', '28 min'],
      ],
    },
    {
      title: 'Prototyping',
      summary:
        'Make the smallest useful prototype, put it in front of someone and learn without defending it.',
      lessons: [
        ['The smallest useful prototype', 'Video', '20 min'],
        ['Testing without defending', 'Studio', '26 min'],
        ['What changed and why', 'Exercise', '24 min'],
      ],
    },
    {
      title: 'Product storytelling',
      summary:
        'Turn the work into a one-page brief and a point of view someone can make a decision with.',
      lessons: [
        ['The one-page brief', 'Exercise', '25 min'],
        ['Presenting the bet', 'Studio', '32 min'],
        ['A portfolio that shows how you think', 'Reading', '18 min'],
      ],
    },
  ],
  live: [
    ['Interview role-play', 'Today', '17:00', '45 min'],
    ['Synthesis studio', 'Sun 06 Dec', '15:00', '60 min'],
    ['Portfolio crit', 'Sat 12 Dec', '12:00', '60 min'],
  ],
  recordings: [
    ['A customer interview, annotated', '39 min', '29 Nov', 2],
    ['From 40 notes to 3 themes', '34 min', '25 Nov', 3],
    ['Prototype test, live', '41 min', '21 Nov', 4],
  ],
  framework: {
    title: 'Insight statement formula',
    summary: 'A compact formula for turning an observation into a decision-ready insight.',
    body: `INSIGHT STATEMENT FORMULA\n\nWe observed [behaviour] when [context].\nThis suggests [underlying need or belief].\nIf we [change], we expect [outcome] because [reason].\nWe will know we are wrong if [signal].\n\n\nExample:\nWe observed students abandoning the brief when the rubric appeared before the task. This suggests the rubric reads as judgement rather than guidance. If we show the success criteria after the first small step, we expect more students to submit because the ask feels concrete. We will know we are wrong if starts rise but submissions do not.\n\nAn insight is not a theme. It is a claim about why something happens, with a way to test it.`,
  },
})

const growth = makeCourse({
  id: 'growth-experiments',
  title: 'Growth Experiments',
  shortTitle: 'Growth experiments',
  domain: 'Growth & marketing',
  eyebrow: 'Cohort course / Growth & marketing',
  summary:
    'Run small bets, read the signal honestly and build a growth loop that compounds instead of a funnel that leaks.',
  description:
    'A hands-on course for people who like testing ideas. You will map a growth loop, build a landing page, write lifecycle messages and learn when to stop an experiment that is not working.',
  level: 'Beginner to job-ready',
  price: 12000,
  originalPrice: 16000,
  rating: '4.7',
  reviews: 76,
  learners: 740,
  hours: '16 hours',
  format: 'Self-paced + live studio',
  cover: '/assets/courses/course-growth.webp',
  coverSmall: '/assets/courses/course-growth-sm.webp',
  coverAlt: 'A product team sketching a growth strategy together',
  accent: '#8a6a3f',
  instructor: {
    name: 'Arjun Bose',
    role: 'Growth Lead',
    initials: 'AB',
  },
  outcomes: [
    'Map a growth loop and find the real constraint',
    'Run a small experiment with a clear read',
    'Write lifecycle messages people do not ignore',
    'Know when to double down and when to stop',
  ],
  chapters: [
    {
      title: 'Growth map',
      summary:
        'See the loop, not just the funnel. Find the constraint that is actually holding the system back.',
      lessons: [
        ['The loop, not the funnel', 'Video', '18 min'],
        ['Finding the constraint', 'Exercise', '26 min'],
        ['A test worth running', 'Reading', '14 min'],
      ],
    },
    {
      title: 'Channel experiments',
      summary:
        'Make small bets, write copy that earns attention and build a landing page that answers the question.',
      lessons: [
        ['Small bets, fast reads', 'Studio', '28 min'],
        ['Copy that earns attention', 'Exercise', '24 min'],
        ['Landing pages that answer', 'Video', '21 min'],
      ],
    },
    {
      title: 'Lifecycle & CRM',
      summary:
        'Design the first seven days, segment without creeping and treat email like a product.',
      lessons: [
        ['The first seven days', 'Video', '19 min'],
        ['Segmenting without creeping', 'Reading', '16 min'],
        ['Email as a product', 'Studio', '27 min'],
      ],
    },
    {
      title: 'Measurement',
      summary:
        'Pick one metric, read the result without flinching and know the difference between noise and a signal.',
      lessons: [
        ['Pick one metric', 'Exercise', '22 min'],
        ['Reading the result', 'Studio', '29 min'],
        ['When to stop', 'Reading', '15 min'],
      ],
    },
    {
      title: 'Launch story',
      summary:
        'Turn the experiment into a narrative, then launch in a way that compounds the next test.',
      lessons: [
        ['The narrative of the test', 'Exercise', '24 min'],
        ['A launch that compounds', 'Studio', '31 min'],
        ['The growth portfolio', 'Reading', '17 min'],
      ],
    },
  ],
  live: [
    ['Experiment review', 'Today', '18:30', '45 min'],
    ['Landing page teardown', 'Sun 06 Dec', '17:00', '60 min'],
    ['Lifecycle clinic', 'Sat 12 Dec', '14:00', '60 min'],
  ],
  recordings: [
    ['A growth loop, mapped', '37 min', '28 Nov', 1],
    ['The landing page teardown', '33 min', '24 Nov', 2],
    ['Reading a flat test', '29 min', '19 Nov', 4],
  ],
  framework: {
    title: 'Experiment brief',
    summary: 'A one-page brief that makes a growth bet testable before anyone builds it.',
    body: `EXPERIMENT BRIEF\n\nBelief:\nWhat do we believe about the customer or the loop?\n\nChange:\nThe smallest change that tests the belief.\n\nAudience:\nWho sees it, and who does not?\n\nMetric:\nThe one number that tells us whether this worked.\n\nGuardrail:\nThe number we must not make worse.\n\nRead:\nWhat result would make us continue, change or stop?\n\nCost:\nTime, money and attention. What are we not doing instead?\n\n\nWrite the read before you run the test. It is the only way to avoid moving the goalposts later.`,
  },
})

export const COURSES: Course[] = [security, data, product, growth]

export const COURSE_DOMAINS: CourseDomain[] = [
  'Cyber security',
  'Data & analytics',
  'Product & design',
  'Growth & marketing',
]

export const COURSE_BY_DOMAIN: Record<CourseDomain, string> = {
  'Cyber security': security.id,
  'Data & analytics': data.id,
  'Product & design': product.id,
  'Growth & marketing': growth.id,
}

export function getCourse(courseId: string): Course | undefined {
  return COURSES.find((course) => course.id === courseId)
}

export function getCourseLessons(course: Course): CourseLesson[] {
  return course.chapters.flatMap((chapter) => chapter.lessons)
}

export function getCourseProgress(course: Course, completedLessonIds: string[]) {
  const lessons = getCourseLessons(course)
  const completed = lessons.filter((lesson) => completedLessonIds.includes(lesson.id)).length
  return {
    completed,
    total: lessons.length,
    percent: lessons.length === 0 ? 0 : Math.round((completed / lessons.length) * 100),
  }
}

export function getNextLesson(course: Course, completedLessonIds: string[]) {
  return getCourseLessons(course).find((lesson) => !completedLessonIds.includes(lesson.id))
}

export function getSeedCompletedLessonIds(course: Course, count = 10) {
  return getCourseLessons(course)
    .slice(0, count)
    .map((lesson) => lesson.id)
}
