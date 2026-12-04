import { useEffect, useMemo, useState } from 'react'
import { ArrowUpRight, CheckIcon, CloseIcon } from '../components/Icons'
import {
  PRACTICE_QUESTIONS,
  PRACTICE_TOPICS,
  type PracticeTopic,
} from '../lib/practiceQuestions'
import {
  readPractice,
  savePractice,
  type PracticeRecord,
} from '../lib/portalStore'

type PracticeViewProps = {
  email: string
  onToast: (message: string) => void
}

type PracticeFilter = 'All' | PracticeTopic

function questionTopics() {
  return ['All', ...PRACTICE_TOPICS] as PracticeFilter[]
}

export default function PracticeView({ email, onToast }: PracticeViewProps) {
  const [record, setRecord] = useState<PracticeRecord>(() => readPractice(email))
  const [filter, setFilter] = useState<PracticeFilter>('All')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)

  const questions = useMemo(
    () =>
      filter === 'All'
        ? PRACTICE_QUESTIONS
        : PRACTICE_QUESTIONS.filter((question) => question.topic === filter),
    [filter],
  )
  const question = questions[currentIndex]
  const answeredCount = Object.keys(record.answers).length
  const correctCount = PRACTICE_QUESTIONS.filter(
    (item) => record.answers[item.id] === item.answer,
  ).length
  const accuracy = answeredCount === 0 ? 0 : Math.round((correctCount / answeredCount) * 100)
  const answered = question ? record.answers[question.id] : undefined
  const isAnswered = answered !== undefined
  const shownAnswer = isAnswered ? answered : selected
  const isCorrect = isAnswered && answered === question?.answer

  useEffect(() => {
    setCurrentIndex(0)
    setSelected(null)
  }, [filter])

  useEffect(() => {
    setSelected(null)
  }, [question?.id])

  useEffect(() => {
    setRecord(readPractice(email))
  }, [email])

  const commitAnswer = () => {
    if (!question || selected === null) return
    const next: PracticeRecord = {
      answers: { ...record.answers, [question.id]: selected },
    }
    setRecord(next)
    savePractice(email, next)
  }

  const goToQuestion = (index: number) => {
    setCurrentIndex(index)
    setSelected(null)
  }

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((value) => value + 1)
      setSelected(null)
      return
    }
    const firstUnanswered = questions.findIndex(
      (item) => record.answers[item.id] === undefined,
    )
    if (firstUnanswered >= 0) {
      setCurrentIndex(firstUnanswered)
      setSelected(null)
      return
    }
    onToast('You have answered every question in this set. Reset to run it again.')
  }

  const resetPractice = () => {
    const empty: PracticeRecord = { answers: {} }
    setRecord(empty)
    savePractice(email, empty)
    setCurrentIndex(0)
    setSelected(null)
    onToast('Practice reset. A clean run.')
  }

  const topicStats = PRACTICE_TOPICS.map((topic) => {
    const topicQuestions = PRACTICE_QUESTIONS.filter((item) => item.topic === topic)
    const answeredInTopic = topicQuestions.filter(
      (item) => record.answers[item.id] !== undefined,
    )
    const correctInTopic = topicQuestions.filter(
      (item) => record.answers[item.id] === item.answer,
    )
    return {
      topic,
      answered: answeredInTopic.length,
      total: topicQuestions.length,
      correct: correctInTopic.length,
    }
  })

  if (!question) return null

  return (
    <div className="pv-practice">
      <header className="pv-practice-head">
        <div>
          <span className="ps-kicker">Placement practice / 16 questions</span>
          <h1>Practise the room<br />you want to enter.</h1>
        </div>
        <div className="pv-practice-aside">
          <p>
            A working set for placement season: quantitative, logical, verbal and the
            domain judgement that interviews actually test. No timer, no tricks. Just the
            next question and a clear explanation.
          </p>
          <div className="ps-stat-row">
            <span><strong>{answeredCount}</strong>answered</span>
            <span><strong>{accuracy}%</strong>accuracy</span>
            <span><strong>{correctCount}</strong>correct</span>
          </div>
        </div>
      </header>

      <div className="pv-practice-layout">
        <section className="pv-practice-main">
          <div className="pv-practice-topics" role="group" aria-label="Filter practice by topic">
            {questionTopics().map((topic) => (
              <button
                key={topic}
                type="button"
                className={filter === topic ? 'is-active' : ''}
                aria-pressed={filter === topic}
                onClick={() => setFilter(topic)}
              >
                {topic}
              </button>
            ))}
          </div>

          <div className="pv-question">
            <div className="pv-question-head">
              <span className="pv-question-index">
                {String(currentIndex + 1).padStart(2, '0')} / {String(questions.length).padStart(2, '0')}
              </span>
              <span className="pv-question-meta">
                {question.topic} / {question.difficulty}
              </span>
            </div>

            <h2>{question.prompt}</h2>

            <div className="pv-options">
              {question.options.map((option, index) => {
                const letter = String.fromCharCode(65 + index)
                const selectedClass = shownAnswer === index ? ' is-selected' : ''
                const correctClass = isAnswered && question.answer === index ? ' is-correct' : ''
                const wrongClass =
                  isAnswered && shownAnswer === index && question.answer !== index
                    ? ' is-wrong'
                    : ''
                return (
                  <button
                    key={option}
                    type="button"
                    className={`pv-option${selectedClass}${correctClass}${wrongClass}`}
                    aria-pressed={shownAnswer === index}
                    disabled={isAnswered}
                    onClick={() => setSelected(index)}
                  >
                    <span className="pv-option-letter">{letter}</span>
                    <span>{option}</span>
                    {isAnswered && question.answer === index ? <CheckIcon /> : null}
                    {isAnswered && shownAnswer === index && question.answer !== index ? (
                      <CloseIcon />
                    ) : null}
                  </button>
                )
              })}
            </div>

            {!isAnswered ? (
              <div className="pv-question-actions">
                <button
                  type="button"
                  className="ps-button ps-button--dark"
                  disabled={selected === null}
                  onClick={commitAnswer}
                >
                  Check answer
                  <ArrowUpRight />
                </button>
                <span>Choose one option to check your reasoning.</span>
              </div>
            ) : (
              <div className={`pv-feedback${isCorrect ? ' is-correct' : ' is-wrong'}`}>
                <div className="pv-feedback-head">
                  <span>{isCorrect ? 'Correct.' : 'Not quite.'}</span>
                  <span>{question.topic} / {question.difficulty}</span>
                </div>
                <p>{question.explanation}</p>
                <button type="button" className="ps-button ps-button--dark" onClick={nextQuestion}>
                  Next question
                  <ArrowUpRight />
                </button>
              </div>
            )}
          </div>

          <div className="pv-question-nav" aria-label="Question navigator">
            {questions.map((item, index) => {
              const done = record.answers[item.id] !== undefined
              const right = record.answers[item.id] === item.answer
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`${index === currentIndex ? 'is-current' : ''}${done ? ' is-done' : ''}${right ? ' is-right' : ''}`}
                  aria-label={`Question ${index + 1}${done ? right ? ', correct' : ', answered' : ', not answered'}`}
                  aria-current={index === currentIndex ? 'true' : undefined}
                  onClick={() => goToQuestion(index)}
                >
                  {String(index + 1).padStart(2, '0')}
                </button>
              )
            })}
          </div>
        </section>

        <aside className="pv-practice-side">
          <section className="pv-score-card">
            <span className="ps-kicker">Your practice signal</span>
            <p className="pv-score-value">
              {accuracy}
              <span>%</span>
            </p>
            <span className="pv-score-track">
              <span style={{ width: `${accuracy}%` }} />
            </span>
            <div className="pv-score-meta">
              <span>{correctCount} correct</span>
              <span>{answeredCount} of {PRACTICE_QUESTIONS.length}</span>
            </div>
            <p>
              Accuracy is a mirror, not a verdict. Review the explanation for every miss,
              then run the set again.
            </p>
            <button type="button" className="ps-text-link" onClick={resetPractice}>
              Reset practice
              <ArrowUpRight />
            </button>
          </section>

          <section className="pv-topic-card">
            <span className="ps-kicker">By topic</span>
            <ul>
              {topicStats.map((item) => (
                <li key={item.topic}>
                  <div>
                    <span>{item.topic}</span>
                    <span>{item.correct} / {item.total}</span>
                  </div>
                  <span className="pv-topic-track">
                    <span style={{ width: `${(item.correct / item.total) * 100}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="pv-practice-note">
            <span className="ps-kicker">A note on practice</span>
            <p>
              Placement tests reward clean reasoning more than speed. Say the rule out loud,
              check the edge case, then choose.
            </p>
          </section>
        </aside>
      </div>
    </div>
  )
}
