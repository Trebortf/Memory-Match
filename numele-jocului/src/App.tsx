import { useEffect, useMemo, useState } from 'react'
import './App.css'

type Difficulty = 'easy' | 'medium' | 'hard' | 'extreme'
type Theme = 'light' | 'dark'

type Card = {
  id: string
  emoji: string
  isFlipped: boolean
  isMatched: boolean
}

const allEmojis = ['🪐', '🦋', '🎸', '🍉', '🚀', '🌿', '🧩', '🪄', '🎭', '🎨', '⚡', '🔥', '💎', '🌈', '🎯', '🏆', '🎪', '🌺', '🦄', '🍕', '🍦', '🎂', '🧁', '🥤', '🍰', '🎀', '🎁', '🎉', '🎊', '✨', '🌟', '⭐', '💫', '🌙', '☀️', '🌤️', '⛅', '🌥️', '☁️', '🌦️', '🌧️', '⛈️', '🌩️', '❄️', '🌨️', '🌬️', '💨', '💧', '💦']

const getDifficultyConfig = (difficulty: Difficulty) => {
  const configs: Record<Difficulty, { cols: number; rows: number; pairs: number; hasTimer: boolean }> = {
    easy: { cols: 4, rows: 3, pairs: 6, hasTimer: false },
    medium: { cols: 5, rows: 4, pairs: 10, hasTimer: false },
    hard: { cols: 8, rows: 7, pairs: 28, hasTimer: false },
    extreme: { cols: 10, rows: 10, pairs: 50, hasTimer: true },
  }
  return configs[difficulty]
}

const createCards = (pairCount: number): Card[] => {
  const selectedEmojis = allEmojis.slice(0, pairCount)
  const deck = selectedEmojis.flatMap((emoji) => [emoji, emoji])
  const shuffled = deck
    .map((emoji) => ({ emoji, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map((item, index) => ({
      id: `${item.emoji}-${index}`,
      emoji: item.emoji,
      isFlipped: false,
      isMatched: false,
    }))

  return shuffled
}

function App() {
  const [gamePhase, setGamePhase] = useState<'menu' | 'playing' | 'finished'>('menu')
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')
  const [theme, setTheme] = useState<Theme>('light')
  const [showSettings, setShowSettings] = useState(false)

  const config = getDifficultyConfig(difficulty)
  const [cards, setCards] = useState<Card[]>(() => createCards(config.pairs))
  const [selectedIndexes, setSelectedIndexes] = useState<number[]>([])
  const [isBusy, setIsBusy] = useState(false)
  const [moves, setMoves] = useState(0)
  const [timeLeft, setTimeLeft] = useState(45)

  const matchedCount = useMemo(
    () => cards.filter((card) => card.isMatched).length,
    [cards],
  )
  const isComplete = matchedCount === cards.length
  const totalPairs = config.pairs

  // Timer logic for extreme mode
  useEffect(() => {
    if (gamePhase !== 'playing' || !config.hasTimer) return

    if (isComplete) {
      setGamePhase('finished')
      return
    }

    if (timeLeft <= 0) {
      setGamePhase('finished')
      return
    }

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => prev - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [gamePhase, config.hasTimer, isComplete, timeLeft])

  // Card matching logic
  useEffect(() => {
    if (selectedIndexes.length !== 2) {
      return
    }

    const [firstIndex, secondIndex] = selectedIndexes
    const firstCard = cards[firstIndex]
    const secondCard = cards[secondIndex]

    setMoves((current) => current + 1)

    if (firstCard.emoji === secondCard.emoji) {
      setCards((current) =>
        current.map((card, index) =>
          index === firstIndex || index === secondIndex
            ? { ...card, isMatched: true }
            : card,
        ),
      )
      setSelectedIndexes([])
      return
    }

    setIsBusy(true)
    const timer = window.setTimeout(() => {
      setCards((current) =>
        current.map((card, index) =>
          index === firstIndex || index === secondIndex
            ? { ...card, isFlipped: false }
            : card,
        ),
      )
      setSelectedIndexes([])
      setIsBusy(false)
    }, 1000)

    return () => window.clearTimeout(timer)
  }, [cards, selectedIndexes])

  const handleCardClick = (index: number) => {
    if (isBusy || selectedIndexes.includes(index)) {
      return
    }

    const card = cards[index]
    if (card.isFlipped || card.isMatched) {
      return
    }

    setCards((current) =>
      current.map((item, cardIndex) =>
        cardIndex === index ? { ...item, isFlipped: true } : item,
      ),
    )
    setSelectedIndexes((current) => [...current, index])
  }

  const handlePlayGame = () => {
    const newConfig = getDifficultyConfig(difficulty)
    setCards(createCards(newConfig.pairs))
    setSelectedIndexes([])
    setIsBusy(false)
    setMoves(0)
    setTimeLeft(45)
    setGamePhase('playing')
    setShowSettings(false)
  }

  const handleBackToMenu = () => {
    setGamePhase('menu')
    setShowSettings(false)
  }

  const handleDifficultyChange = (newDifficulty: Difficulty) => {
    setDifficulty(newDifficulty)
  }

  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme)
  }

  return (
    <div className={`app-shell theme-${theme}`}>
      {gamePhase === 'menu' && (
        <div className="menu-panel">
          <header className="menu-header">
            <h1 className="game-title">Memory Match</h1>
            <p className="game-subtitle">Test your memory skills</p>
          </header>

          <div className="menu-content">
            {!showSettings ? (
              <>
                <div className="difficulty-section">
                  <h2>Select Difficulty</h2>
                  <div className="difficulty-grid">
                    {(['easy', 'medium', 'hard', 'extreme'] as Difficulty[]).map((diff) => (
                      <button
                        key={diff}
                        className={`difficulty-btn ${difficulty === diff ? 'active' : ''}`}
                        onClick={() => handleDifficultyChange(diff)}
                        type="button"
                      >
                        <span className="diff-name">{diff.charAt(0).toUpperCase() + diff.slice(1)}</span>
                        <span className="diff-size">
                          {diff === 'easy' && '3×4'}
                          {diff === 'medium' && '4×5'}
                          {diff === 'hard' && '7×8'}
                          {diff === 'extreme' && '10×10+Timer'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="menu-actions">
                  <button className="play-button" onClick={handlePlayGame} type="button">
                    Play Game
                  </button>
                  <button className="settings-button" onClick={() => setShowSettings(true)} type="button">
                    ⚙ Settings
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="settings-panel">
                  <h2>Settings</h2>
                  <div className="settings-group">
                    <label>Theme</label>
                    <div className="theme-options">
                      {(['light', 'dark'] as Theme[]).map((t) => (
                        <button
                          key={t}
                          className={`theme-btn ${theme === t ? 'active' : ''}`}
                          onClick={() => handleThemeChange(t)}
                          type="button"
                        >
                          {t === 'light' ? '☀ Light' : '🌙 Dark'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button className="back-button" onClick={() => setShowSettings(false)} type="button">
                  Back
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {gamePhase === 'playing' && (
        <main className="game-panel">
          <header className="game-header">
            <div>
              <p className="eyebrow">{difficulty.toUpperCase()}</p>
              <h1>Match the pairs</h1>
            </div>
            <div className="header-actions">
              <button className="settings-icon-btn" type="button" onClick={() => setShowSettings(!showSettings)}>
                ⚙
              </button>
              <button className="menu-button" type="button" onClick={handleBackToMenu}>
                Menu
              </button>
            </div>
          </header>

          {showSettings && (
            <div className="game-settings-overlay">
              <div className="settings-panel-game">
                <h3>Settings</h3>
                <div className="settings-group">
                  <label>Theme</label>
                  <div className="theme-options">
                    {(['light', 'dark'] as Theme[]).map((t) => (
                      <button
                        key={t}
                        className={`theme-btn ${theme === t ? 'active' : ''}`}
                        onClick={() => handleThemeChange(t)}
                        type="button"
                      >
                        {t === 'light' ? '☀ Light' : '🌙 Dark'}
                      </button>
                    ))}
                  </div>
                </div>
                <button className="close-settings-btn" onClick={() => setShowSettings(false)} type="button">
                  ✕ Close
                </button>
              </div>
            </div>
          )}

          <div className="status-row">
            <div>{moves} moves</div>
            <div>
              {matchedCount / 2} / {totalPairs} pairs
            </div>
            {config.hasTimer && <div className={`timer ${timeLeft <= 10 ? 'warning' : ''}`}>{timeLeft}s</div>}
          </div>

          <section className="board" style={{ gridTemplateColumns: `repeat(${config.cols}, minmax(0, 1fr))` }}>
            {cards.map((card, index) => {
              const isFlipped = card.isFlipped || card.isMatched
              return (
                <button
                  key={card.id}
                  className={`card ${isFlipped ? 'flipped' : ''} ${card.isMatched ? 'matched' : ''}`}
                  type="button"
                  onClick={() => handleCardClick(index)}
                  disabled={isBusy && selectedIndexes.length === 2}
                  aria-label={isFlipped ? `Emoji ${card.emoji}` : 'Face down card'}
                >
                  <span className="card-face card-back" aria-hidden="true"></span>
                  <span className="card-face card-front" aria-hidden="true">
                    {card.emoji}
                  </span>
                </button>
              )
            })}
          </section>
        </main>
      )}

      {gamePhase === 'finished' && (
        <div className="finish-panel">
          <h1>Game {isComplete ? 'Complete!' : 'Over'}</h1>
          <div className="finish-stats">
            <p>Moves: {moves}</p>
            <p>
              Pairs Found: {matchedCount / 2} / {totalPairs}
            </p>
            {config.hasTimer && <p>Time Left: {Math.max(0, timeLeft)}s</p>}
          </div>
          <button className="play-button" onClick={handleBackToMenu} type="button">
            Back to Menu
          </button>
        </div>
      )}
    </div>
  )
}

export default App
