export type PracticeTopic = 'Quantitative' | 'Logical' | 'Verbal' | 'Domain'

export type PracticeQuestion = {
  id: string
  topic: PracticeTopic
  difficulty: 'Warm-up' | 'Core' | 'Stretch'
  prompt: string
  options: string[]
  answer: number
  explanation: string
}

export const PRACTICE_TOPICS: PracticeTopic[] = [
  'Quantitative',
  'Logical',
  'Verbal',
  'Domain',
]

export const PRACTICE_QUESTIONS: PracticeQuestion[] = [
  {
    id: 'quant-1',
    topic: 'Quantitative',
    difficulty: 'Warm-up',
    prompt: 'A team ships 240 tickets in 6 days. At the same rate, how many tickets will it ship in 10 days?',
    options: ['360', '400', '420', '480'],
    answer: 1,
    explanation:
      'The team ships 240 ÷ 6 = 40 tickets per day. Over 10 days that is 40 × 10 = 400 tickets.',
  },
  {
    id: 'quant-2',
    topic: 'Quantitative',
    difficulty: 'Core',
    prompt: 'A laptop costs ₹48,000 after a 20% discount. What was its original price?',
    options: ['₹56,000', '₹58,000', '₹60,000', '₹64,000'],
    answer: 2,
    explanation:
      'If ₹48,000 is 80% of the original price, the original is 48,000 ÷ 0.8 = ₹60,000. Check: 20% of 60,000 is 12,000, and 60,000 − 12,000 = 48,000.',
  },
  {
    id: 'quant-3',
    topic: 'Quantitative',
    difficulty: 'Core',
    prompt: 'Two amounts are in the ratio 3 : 5 and together total 64. What is the larger amount?',
    options: ['24', '32', '40', '44'],
    answer: 2,
    explanation:
      'The ratio has 3 + 5 = 8 parts, so one part is 64 ÷ 8 = 8. The larger amount is 5 × 8 = 40.',
  },
  {
    id: 'quant-4',
    topic: 'Quantitative',
    difficulty: 'Stretch',
    prompt: 'The average of five numbers is 18. Four of them are 12, 15, 20 and 22. What is the fifth number?',
    options: ['19', '20', '21', '23'],
    answer: 2,
    explanation:
      'The five numbers add up to 5 × 18 = 90. The four known numbers add up to 69, so the fifth is 90 − 69 = 21.',
  },
  {
    id: 'logic-1',
    topic: 'Logical',
    difficulty: 'Warm-up',
    prompt: 'What comes next in the sequence? 2, 6, 12, 20, 30, __',
    options: ['36', '40', '42', '44'],
    answer: 2,
    explanation:
      'The differences are 4, 6, 8 and 10. The next difference is 12, so 30 + 12 = 42. The sequence is n × (n + 1).',
  },
  {
    id: 'logic-2',
    topic: 'Logical',
    difficulty: 'Warm-up',
    prompt: 'All mentors give feedback. Rhea is a mentor. Which conclusion must be true?',
    options: [
      'Rhea gives feedback.',
      'Everyone who gives feedback is a mentor.',
      'Rhea is the best mentor.',
      'Some mentors do not give feedback.',
    ],
    answer: 0,
    explanation:
      'If every mentor gives feedback and Rhea is a mentor, Rhea must give feedback. The other options add claims the premises do not support.',
  },
  {
    id: 'logic-3',
    topic: 'Logical',
    difficulty: 'Core',
    prompt: 'If NOTE is written as 14-15-20-5, how would CODE be written using the same rule?',
    options: ['3-14-4-5', '3-15-4-5', '3-15-5-4', '4-15-3-5'],
    answer: 1,
    explanation:
      'Each letter is replaced by its position in the alphabet: C = 3, O = 15, D = 4, E = 5. So CODE becomes 3-15-4-5.',
  },
  {
    id: 'logic-4',
    topic: 'Logical',
    difficulty: 'Core',
    prompt: 'A is taller than B. C is shorter than B. D is taller than A. Who is the tallest?',
    options: ['A', 'B', 'C', 'D'],
    answer: 3,
    explanation:
      'The order from tallest to shortest must include D above A, A above B and B above C. D is therefore the tallest.',
  },
  {
    id: 'verbal-1',
    topic: 'Verbal',
    difficulty: 'Warm-up',
    prompt: 'Choose the word closest in meaning to “meticulous”.',
    options: ['Careless', 'Careful', 'Impatient', 'Generous'],
    answer: 1,
    explanation:
      'Meticulous means showing great attention to detail. Careful is the closest match; careless is the opposite.',
  },
  {
    id: 'verbal-2',
    topic: 'Verbal',
    difficulty: 'Warm-up',
    prompt: 'Choose the word most opposite in meaning to “ambiguous”.',
    options: ['Unclear', 'Temporary', 'Clear', 'Flexible'],
    answer: 2,
    explanation:
      'Ambiguous means open to more than one interpretation. Clear is the most direct opposite.',
  },
  {
    id: 'verbal-3',
    topic: 'Verbal',
    difficulty: 'Core',
    prompt: 'Complete the sentence: “The report was concise ___ thorough.”',
    options: ['and', 'yet', 'so', 'because'],
    answer: 1,
    explanation:
      '“Yet” signals the contrast between being concise and still being thorough. The other connectors do not express that tension.',
  },
  {
    id: 'verbal-4',
    topic: 'Verbal',
    difficulty: 'Stretch',
    prompt: 'Which sentence is grammatically correct?',
    options: [
      'Neither the analyst nor the mentor were available.',
      'Neither the analyst nor the mentor was available.',
      'Neither the analyst or the mentor was available.',
      'Neither the analyst nor mentor were available.',
    ],
    answer: 1,
    explanation:
      '“Neither … nor” takes the verb form that agrees with the nearer subject. “Mentor” is singular, so “was” is correct. The pair is “neither … nor”, not “neither … or”.',
  },
  {
    id: 'domain-1',
    topic: 'Domain',
    difficulty: 'Core',
    prompt: 'In SQL, which clause filters rows after aggregation?',
    options: ['WHERE', 'HAVING', 'GROUP BY', 'ORDER BY'],
    answer: 1,
    explanation:
      'WHERE filters rows before grouping. HAVING filters groups after aggregation, for example: HAVING COUNT(*) > 5.',
  },
  {
    id: 'domain-2',
    topic: 'Domain',
    difficulty: 'Warm-up',
    prompt: 'An email asks you to reset your work password through an unfamiliar link. What is the best first step?',
    options: [
      'Click the link and check whether the page looks real.',
      'Reply to the email asking whether it is genuine.',
      'Report it, then open the official portal directly to check your account.',
      'Forward it to a colleague and ask them to click it.',
    ],
    answer: 2,
    explanation:
      'Do not use the link. Report the message through your organisation’s process, then navigate to the official portal yourself. That breaks the attacker’s path without risking credentials.',
  },
  {
    id: 'domain-3',
    topic: 'Domain',
    difficulty: 'Core',
    prompt: 'A product team sees users dropping off at checkout. What is the best first research move?',
    options: [
      'Redesign the checkout page immediately.',
      'Run a survey asking if users liked the checkout.',
      'Observe and interview recent drop-offs to understand the moment.',
      'Add a discount and see whether conversion improves.',
    ],
    answer: 2,
    explanation:
      'Start with the behaviour and the people closest to it. Observing and interviewing recent drop-offs gives you the context to form a hypothesis before you commit to a redesign or a discount.',
  },
  {
    id: 'domain-4',
    topic: 'Domain',
    difficulty: 'Stretch',
    prompt: 'In incident response, what does “containment” mean?',
    options: [
      'Deleting every log that mentions the incident.',
      'Limiting the spread and impact of the incident.',
      'Writing the final incident report.',
      'Restoring the affected systems to normal operation.',
    ],
    answer: 1,
    explanation:
      'Containment limits the blast radius: isolating hosts, revoking credentials and stopping lateral movement. Recovery and the final review come later.',
  },
]
