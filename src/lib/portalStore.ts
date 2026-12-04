import {
  COURSE_BY_DOMAIN,
  getCourse,
  getCourseLessons,
  getSeedCompletedLessonIds,
  type CourseDomain,
} from './courses'

export type Enrollment = {
  courseId: string
  enrolledAt: string
  source: 'cohort' | 'purchase'
  completedLessonIds: string[]
}

export type TodoGroup = 'Today' | 'This week' | 'Later'

export type StudentTask = {
  id: string
  title: string
  meta: string
  group: TodoGroup
  done: boolean
}

export type PracticeRecord = {
  answers: Record<string, number>
}

export const SAMPLE_EMAIL = 'ananya@college.edu'
export const SAMPLE_NAME = 'Ananya Rao'

const enrollmentKey = (email: string) => `yuvexa-enrollments:${email}`
const todoKey = (email: string) => `yuvexa-todos:${email}`
const practiceKey = (email: string) => `yuvexa-practice:${email}`
const notesKey = (email: string) => `yuvexa-notes:${email}`

function parseJson<T>(raw: string | null): T | null {
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

function read<T>(key: string) {
  if (typeof window === 'undefined') return null
  try {
    return parseJson<T>(window.localStorage.getItem(key))
  } catch {
    return null
  }
}

function write(key: string, value: unknown) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Progress still works for this session when storage is unavailable.
  }
}

export function readEnrollments(email: string, domain?: string): Enrollment[] {
  const stored = read<Enrollment[]>(enrollmentKey(email))
  if (Array.isArray(stored) && stored.length > 0) return stored

  const fallbackCourseId =
    (domain && COURSE_BY_DOMAIN[domain as CourseDomain]) || 'security-operations'
  const course = getCourse(fallbackCourseId) ?? getCourse('security-operations')
  if (!course) return []

  const seeded: Enrollment[] = [
    {
      courseId: course.id,
      enrolledAt: new Date().toISOString(),
      source: 'cohort',
      completedLessonIds: getSeedCompletedLessonIds(course),
    },
  ]
  write(enrollmentKey(email), seeded)
  return seeded
}

export function saveEnrollments(email: string, enrollments: Enrollment[]) {
  write(enrollmentKey(email), enrollments)
}

export function enrollInCourse(
  email: string,
  courseId: string,
  source: Enrollment['source'],
  existing: Enrollment[],
): Enrollment[] {
  if (existing.some((enrollment) => enrollment.courseId === courseId)) {
    return existing
  }

  const course = getCourse(courseId)
  if (!course) return existing

  const next: Enrollment[] = [
    ...existing,
    {
      courseId,
      enrolledAt: new Date().toISOString(),
      source,
      completedLessonIds: source === 'cohort' ? getSeedCompletedLessonIds(course) : [],
    },
  ]
  saveEnrollments(email, next)
  return next
}

export function toggleLessonComplete(
  email: string,
  enrollments: Enrollment[],
  courseId: string,
  lessonId: string,
): Enrollment[] {
  const next = enrollments.map((enrollment) => {
    if (enrollment.courseId !== courseId) return enrollment
    const completed = enrollment.completedLessonIds.includes(lessonId)
      ? enrollment.completedLessonIds.filter((id) => id !== lessonId)
      : [...enrollment.completedLessonIds, lessonId]
    return { ...enrollment, completedLessonIds: completed }
  })
  saveEnrollments(email, next)
  return next
}

export function enrollmentProgress(
  courseId: string,
  enrollments: Enrollment[],
) {
  const course = getCourse(courseId)
  const enrollment = enrollments.find((item) => item.courseId === courseId)
  if (!course || !enrollment) {
    return { completed: 0, total: course ? getCourseLessons(course).length : 0, percent: 0 }
  }

  const total = getCourseLessons(course).length
  const completed = enrollment.completedLessonIds.length
  return {
    completed,
    total,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
  }
}

const seedTasks: StudentTask[] = [
  {
    id: 'siem',
    title: 'Complete the SIEM correlation exercise',
    meta: 'My course / 20 min',
    group: 'Today',
    done: true,
  },
  {
    id: 'phishing',
    title: 'Submit the phishing triage brief',
    meta: 'Live brief / due Thu',
    group: 'Today',
    done: false,
  },
  {
    id: 'practice',
    title: 'Practise 5 placement questions',
    meta: 'Practice room / 15 min',
    group: 'Today',
    done: false,
  },
  {
    id: 'recording',
    title: 'Watch “From alert to timeline”',
    meta: 'Recordings / 36 min',
    group: 'This week',
    done: false,
  },
  {
    id: 'mentor',
    title: 'Book your mentor check-in',
    meta: 'Mentor studio / 15 min',
    group: 'This week',
    done: false,
  },
  {
    id: 'notes',
    title: 'Add your own notes to the investigation template',
    meta: 'Course notes / 10 min',
    group: 'Later',
    done: false,
  },
]

export function readTasks(email: string): StudentTask[] {
  const stored = read<StudentTask[]>(todoKey(email))
  if (Array.isArray(stored)) return stored
  write(todoKey(email), seedTasks)
  return seedTasks
}

export function saveTasks(email: string, tasks: StudentTask[]) {
  write(todoKey(email), tasks)
}

export function createTask(
  title: string,
  group: TodoGroup,
  meta = 'Added by you',
): StudentTask {
  return {
    id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    meta,
    group,
    done: false,
  }
}

export function readPractice(email: string): PracticeRecord {
  return read<PracticeRecord>(practiceKey(email)) ?? { answers: {} }
}

export function savePractice(email: string, record: PracticeRecord) {
  write(practiceKey(email), record)
}

export function readPersonalNotes(email: string): Record<string, string> {
  return read<Record<string, string>>(notesKey(email)) ?? {}
}

export function savePersonalNote(email: string, courseId: string, text: string) {
  const notes = readPersonalNotes(email)
  write(notesKey(email), { ...notes, [courseId]: text })
}
