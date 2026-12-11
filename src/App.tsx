import { useState } from 'react'
import './App.css'

type Player = 1 | 2

const LADDERS: Record<number, number> = {
  4: 14,
  9: 31,
  20: 38,
  28: 84,
  40: 59,
  63: 81,
  71: 91,
}

const SNAKES: Record<number, number> = {
  17: 7,
  54: 34,
  62: 19,
  64: 60,
  87: 24,
  93: 73,
  95: 75,
  99: 78,
}

/**
 * Generates the 100 board squares in visual top-left to bottom-right order
 * using standard boustrophedon (zig-zag) numbering from 1 at bottom-left to 100 at top-left.
 */
function buildBoardSquares(): number[] {
  const squares: number[] = []
  for (let rowFromTop = 0; rowFromTop < 10; rowFromTop++) {
    const rowFromBottom = 9 - rowFromTop
    const rowStart = rowFromBottom * 10 + 1
    const isLeftToRight = rowFromBottom % 2 === 0

    for (let col = 0; col < 10; col++) {
      const square = isLeftToRight ? rowStart + col : rowStart + (9 - col)
      squares.push(square)
    }
  }
  return squares
}

const BOARD_SQUARES = buildBoardSquares()

function App() {
  const [positions, setPositions] = useState<{ 1: number; 2: number }>({
    1: 1,
    2: 1,
  })
  const [turn, setTurn] = useState<Player>(1)
  const [diceValue, setDiceValue] = useState<number | null>(null)
  const [winner, setWinner] = useState<Player | null>(null)

  const handleRollDice = () => {
    if (winner !== null) return

    const roll = Math.floor(Math.random() * 6) + 1
    setDiceValue(roll)

    const currentPos = positions[turn]
    const target = currentPos + roll

    if (target > 100) {
      setTurn(turn === 1 ? 2 : 1)
      return
    }

    const finalPos = LADDERS[target] ?? SNAKES[target] ?? target

    setPositions((prev) => ({
      ...prev,
      [turn]: finalPos,
    }))

    if (finalPos === 100) {
      setWinner(turn)
    } else {
      setTurn(turn === 1 ? 2 : 1)
    }
  }

  const handleReset = () => {
    setPositions({ 1: 1, 2: 1 })
    setTurn(1)
    setDiceValue(null)
    setWinner(null)
  }

  const loser: Player | null = winner === 1 ? 2 : winner === 2 ? 1 : null

  return (
    <main className="game-card">
      <h1 className="game-title">Snake &amp; Ladders</h1>

      <div className="status-bar">
        {winner !== null ? (
          <div className="winner-banner" role="status">
            <span className="winner-text">🏆 Player {winner} wins!</span>
            <span className="loser-text">💀 Player {loser} loses</span>
          </div>
        ) : (
          <div className="turn-indicator">
            <span>Turn:</span>
            <span className={`turn-badge turn-badge--p${turn}`}>P{turn}</span>
          </div>
        )}

        <div className="player-legend">
          <span className="legend-item">
            <span className="legend-dot legend-dot--p1" aria-hidden="true" />
            P1
          </span>
          <span className="legend-item">
            <span className="legend-dot legend-dot--p2" aria-hidden="true" />
            P2
          </span>
        </div>
      </div>

      <section className="board-wrapper" aria-label="Snake and Ladders board">
        <div className="board-grid">
          {BOARD_SQUARES.map((square) => {
            const ladderDest = LADDERS[square]
            const snakeDest = SNAKES[square]
            const hasP1 = positions[1] === square
            const hasP2 = positions[2] === square

            return (
              <div key={square} className="board-cell" data-square={square}>
                <div className="cell-header">
                  <span className="cell-number">{square}</span>
                  {ladderDest !== undefined && (
                    <span
                      className="jump-badge jump-badge--ladder"
                      title={`Ladder to ${ladderDest}`}
                    >
                      ↑{ladderDest}
                    </span>
                  )}
                  {snakeDest !== undefined && (
                    <span
                      className="jump-badge jump-badge--snake"
                      title={`Snake to ${snakeDest}`}
                    >
                      ↓{snakeDest}
                    </span>
                  )}
                </div>

                <div className="cell-tokens">
                  {hasP1 && (
                    <span className="player-token player-token--p1" title="Player 1">
                      P1
                    </span>
                  )}
                  {hasP2 && (
                    <span className="player-token player-token--p2" title="Player 2">
                      P2
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <div className="controls-row">
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleRollDice}
          disabled={winner !== null}
        >
          <span aria-hidden="true">🎲</span>
          <span>Roll Dice{diceValue !== null ? ` (${diceValue})` : ''}</span>
        </button>

        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          Reset
        </button>
      </div>

      <p className="game-description">
        Exact 100 is required to win. Land on a <strong>ladder</strong> to climb up, a{' '}
        <strong>snake</strong> to slide down.
      </p>
    </main>
  )
}

export default App
