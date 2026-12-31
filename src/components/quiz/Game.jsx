import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { RotateCcw, Trophy } from 'lucide-react'
import StateMessage from '../common/StateMessage.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { buildQuiz } from '../../services/quiz.js'
import { imageUrl } from '../../services/tmdb.js'
import { readStorage, writeStorage } from '../../utils/storage.js'
import { formatNumber } from '../../utils/format.js'

const SECONDS = 20
const BEST_KEY = 'filmix:quiz'

function Clue({ mode, clue, revealed }) {
  if (mode === 'poster') {
    return (
      <div className="quiz-poster">
        <img
          src={imageUrl(clue)}
          alt="پوستر فیلم مورد سؤال"
          className={revealed ? '' : 'is-blurred'}
        />
      </div>
    )
  }
  if (mode === 'cast') {
    return (
      <p className="quiz-clue">
        <bdi>{clue.join(' • ')}</bdi>
      </p>
    )
  }
  return (
    <p className="quiz-clue">
      {mode === 'year' ? `کدام فیلم محصول سال ${clue} است؟` : clue}
    </p>
  )
}

function Round({ mode, questions, onRestart, onExit }) {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState(null)
  const [time, setTime] = useState(SECONDS)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (picked !== null || done) return undefined

    const timer = setTimeout(() => {
      setTime(time - 1)
      if (time <= 1) setPicked(0) // 0 means time is up
    }, 1000)
    return () => clearTimeout(timer)
  }, [time, picked, done])

  const question = questions[index]
  const answered = picked !== null

  const choose = (id) => {
    setPicked(id)
    if (id === question.id) setScore((s) => s + 1)
  }

  const next = () => {
    if (index + 1 === questions.length) {
      const best = readStorage(BEST_KEY, {})
      writeStorage(BEST_KEY, { ...best, [mode]: Math.max(score, best[mode] ?? 0) })
      setDone(true)
      return
    }
    setIndex(index + 1)
    setPicked(null)
    setTime(SECONDS)
  }

  if (done) {
    return (
      <motion.div
        className="quiz-card quiz-final"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <Trophy size={56} aria-hidden="true" />
        <h2>
          {formatNumber(score)} از {formatNumber(questions.length)}
        </h2>
        <p className="text-muted">
          بهترین امتیاز تو: {formatNumber(readStorage(BEST_KEY, {})[mode] ?? score)}
        </p>
        <button type="button" className="btn btn-primary" onClick={onRestart}>
          <RotateCcw size={18} aria-hidden="true" />
          بازی دوباره
        </button>
        <button type="button" className="btn btn-ghost" onClick={onExit}>
          تغییر حالت
        </button>
      </motion.div>
    )
  }

  const correctTitle = question.options.find((o) => o.id === question.id).title

  return (
    <div className="quiz-card">
      <div className="quiz-status">
        <span>
          سؤال {formatNumber(index + 1)} از {formatNumber(questions.length)}
        </span>
        <span>امتیاز: {formatNumber(score)}</span>
        <span className={time <= 5 ? 'is-urgent' : ''}>{formatNumber(time)} ثانیه</span>
      </div>
      <progress className="quiz-progress" value={index + 1} max={questions.length} />

      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
        >
          <Clue mode={mode} clue={question.clue} revealed={answered} />
          <div className="quiz-options">
            {question.options.map((option) => {
              const correct = answered && option.id === question.id
              const wrong = picked === option.id && !correct
              return (
                <motion.button
                  key={option.id}
                  type="button"
                  className={`quiz-option ${correct ? 'is-correct' : ''} ${wrong ? 'is-wrong' : ''}`}
                  disabled={answered}
                  animate={wrong ? { x: [0, -8, 8, -4, 0] } : { x: 0 }}
                  onClick={() => choose(option.id)}
                >
                  <bdi>{option.title}</bdi>
                </motion.button>
              )
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      <p className="quiz-feedback" role="status">
        {answered &&
          (picked === question.id
            ? 'آفرین، درست بود!'
            : `${picked === 0 ? 'وقت تمام شد' : 'اشتباه بود'}. جواب: ${correctTitle}`)}
      </p>
      {answered && (
        <button type="button" className="btn btn-primary" onClick={next}>
          {index + 1 === questions.length ? 'دیدن نتیجه' : 'سؤال بعدی'}
        </button>
      )}
    </div>
  )
}

function Game({ mode, onRestart, onExit }) {
  const fetcher = useCallback((signal) => buildQuiz(mode, signal), [mode])
  const { data, error, isLoading, retry } = useFetch(fetcher)

  if (isLoading) return <div className="skeleton quiz-card" style={{ height: '28rem' }} />
  if (error) return <StateMessage message={error.message} onRetry={retry} />
  if (!data.length) return <StateMessage message="سؤالی ساخته نشد." onRetry={retry} />

  return (
    <Round mode={mode} questions={data} onRestart={onRestart} onExit={onExit} />
  )
}

export default Game