import { useState } from 'react'
import { motion } from 'motion/react'
import { Calendar, FileText, Image, Users } from 'lucide-react'
import Game from '../../components/quiz/Game.jsx'
import { QUIZ_MODES } from '../../services/quiz.js'
import '../../styles/library.css'
import '../../styles/quiz.css'

const ICONS = { poster: Image, overview: FileText, cast: Users, year: Calendar }

function Quiz() {
  const [mode, setMode] = useState(null)
  const [run, setRun] = useState(0)

  return (
    <section className="container">
      <h1 className="library-title">کوییز سینمایی</h1>

      {mode ? (
        <>
          <button type="button" className="btn btn-ghost" onClick={() => setMode(null)}>
            بازگشت به حالت‌ها
          </button>
          <Game
            key={`${mode}-${run}`}
            mode={mode}
            onRestart={() => setRun((r) => r + 1)}
            onExit={() => setMode(null)}
          />
        </>
      ) : (
        <div className="quiz-modes">
          {Object.entries(QUIZ_MODES).map(([key, label]) => {
            const Icon = ICONS[key]
            return (
              <motion.button
                key={key}
                type="button"
                className="quiz-mode"
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setMode(key)}
              >
                <Icon size={32} aria-hidden="true" />
                {label}
              </motion.button>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default Quiz