"use client"

import { useState, useEffect, useRef } from "react"
import CustomCarSetup from "./custom-car-setup"
import RaceTrack from "./race-track"

type GameState = "setup" | "selecting" | "waiting" | "racing" | "finished"

interface Car {
  id: string
  name: string
  image: string
}

interface Player {
  id: number
  car: Car | null
  position: number
  speed: number
}

export default function RacingGame() {
  const [gameState, setGameState] = useState<GameState>("setup")
  const [cars, setCars] = useState<Car[]>([])
  const [player1, setPlayer1] = useState<Player>({ id: 1, car: null, position: 0, speed: 0 })
  const [player2, setPlayer2] = useState<Player>({ id: 2, car: null, position: 0, speed: 0 })
  const [winner, setWinner] = useState<number | null>(null)
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null)

  const handleCarsSetup = (setupCars: Car[]) => {
    setCars(setupCars)
    setGameState("selecting")
  }

  // Handle car selection
  const handleCarSelect = (playerId: number, car: Car) => {
    if (playerId === 1) {
      setPlayer1({ ...player1, car })
    } else {
      setPlayer2({ ...player2, car })
    }
  }

  // Check if both players have selected cars
  useEffect(() => {
    if (player1.car && player2.car && gameState === "selecting") {
      setGameState("waiting")
    }
  }, [player1.car, player2.car, gameState])

  // Start race
  const startRace = () => {
    setGameState("racing")
    setPlayer1({ ...player1, position: 0, speed: 0 })
    setPlayer2({ ...player2, position: 0, speed: 0 })
    setWinner(null)

    // Play gunshot sound
    playGunshot()

    // Game loop
    let p1Pos = 0
    let p2Pos = 0
    let p1Speed = 0
    let p2Speed = 0
    const trackLength = 1000

    gameLoopRef.current = setInterval(() => {
      // Update speeds randomly (0.5 to 2.0 units per frame)
      p1Speed = Math.random() * 1.5 + 0.5
      p2Speed = Math.random() * 1.5 + 0.5

      if (player1.car?.name.toUpperCase().includes("BMW") && !player2.car?.name.toUpperCase().includes("BMW")) {
        p1Speed *= 1.15
      } else if (player2.car?.name.toUpperCase().includes("BMW") && !player1.car?.name.toUpperCase().includes("BMW")) {
        p2Speed *= 1.15
      }

      p1Pos += p1Speed
      p2Pos += p2Speed

      setPlayer1((prev) => ({ ...prev, position: p1Pos, speed: p1Speed }))
      setPlayer2((prev) => ({ ...prev, position: p2Pos, speed: p2Speed }))

      // Check for winner
      if (p1Pos >= trackLength && !winner) {
        setWinner(1)
        setGameState("finished")
        if (gameLoopRef.current) clearInterval(gameLoopRef.current)
      } else if (p2Pos >= trackLength && !winner) {
        setWinner(2)
        setGameState("finished")
        if (gameLoopRef.current) clearInterval(gameLoopRef.current)
      }
    }, 50)
  }

  // Play gunshot sound
  const playGunshot = () => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const now = audioContext.currentTime

    const osc = audioContext.createOscillator()
    const gain = audioContext.createGain()

    osc.connect(gain)
    gain.connect(audioContext.destination)

    osc.frequency.setValueAtTime(150, now)
    osc.frequency.exponentialRampToValueAtTime(0.01, now + 0.1)

    gain.gain.setValueAtTime(0.3, now)
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1)

    osc.start(now)
    osc.stop(now + 0.1)
  }

  // Reset game
  const resetGame = () => {
    if (gameLoopRef.current) clearInterval(gameLoopRef.current)
    setGameState("selecting")
    setPlayer1({ id: 1, car: null, position: 0, speed: 0 })
    setPlayer2({ id: 2, car: null, position: 0, speed: 0 })
    setWinner(null)
  }

  return (
    <div className="w-full h-full flex flex-col bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-800">
        <h1 className="text-4xl font-bold neon-orange">🏁 NEON RACERS</h1>
        <p className="text-sm text-slate-400 mt-1">Professional 2-Player Racing Championship</p>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8 overflow-y-auto">
        {gameState === "setup" && <CustomCarSetup onSetupComplete={handleCarsSetup} />}

        {gameState === "selecting" && (
          <div className="w-full max-w-5xl">
            <h2 className="text-3xl font-bold text-center mb-12 neon-blue">SELECT YOUR RACING CAR</h2>
            <div className="grid grid-cols-2 gap-8">
              <CarSelector playerId={1} cars={cars} selectedCar={player1.car} onSelect={handleCarSelect} />
              <CarSelector playerId={2} cars={cars} selectedCar={player2.car} onSelect={handleCarSelect} />
            </div>
          </div>
        )}

        {gameState === "waiting" && (
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-6 neon-orange">READY TO RACE?</h2>
            <div className="mb-8 space-y-4">
              <div className="flex items-center justify-center gap-4">
                <div className="text-center">
                  <img
                    src={player1.car?.image || "/placeholder.svg"}
                    alt={player1.car?.name}
                    className="w-24 h-24 object-cover rounded-lg mb-2"
                  />
                  <p className="text-slate-300">
                    Player 1: <span className="font-bold neon-orange">{player1.car?.name}</span>
                  </p>
                </div>
                <div className="text-2xl neon-orange">VS</div>
                <div className="text-center">
                  <img
                    src={player2.car?.image || "/placeholder.svg"}
                    alt={player2.car?.name}
                    className="w-24 h-24 object-cover rounded-lg mb-2"
                  />
                  <p className="text-slate-300">
                    Player 2: <span className="font-bold neon-blue">{player2.car?.name}</span>
                  </p>
                </div>
              </div>
            </div>
            <button
              onClick={startRace}
              className="px-12 py-4 bg-primary text-primary-foreground font-bold text-xl rounded-lg hover:bg-opacity-90 transition-all neon-glow"
            >
              🚀 START RACE
            </button>
          </div>
        )}

        {(gameState === "racing" || gameState === "finished") && (
          <div className="w-full max-w-4xl">
            <RaceTrack player1={player1} player2={player2} />
            {gameState === "finished" && (
              <div className="mt-12 text-center">
                <h2 className="text-5xl font-bold mb-4 neon-orange animate-pulse">🏁 PLAYER {winner} WINS!</h2>
                <p className="text-xl text-slate-300 mb-8">
                  <span className="font-bold">{winner === 1 ? player1.car?.name : player2.car?.name}</span> crosses the
                  finish line!
                </p>
                <button
                  onClick={resetGame}
                  className="px-8 py-3 bg-secondary text-secondary-foreground font-bold rounded-lg hover:bg-opacity-90 transition-all"
                >
                  RACE AGAIN
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-slate-800 text-center text-sm text-slate-500">
        <p>Professional Racing Simulation • Frontend Only</p>
      </div>
    </div>
  )
}

interface CarSelectorProps {
  playerId: number
  cars: Car[]
  selectedCar: Car | null
  onSelect: (playerId: number, car: Car) => void
}

function CarSelector({ playerId, cars, selectedCar, onSelect }: CarSelectorProps) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className={`text-2xl font-bold ${playerId === 1 ? "neon-orange" : "neon-blue"}`}>PLAYER {playerId}</h3>
      <div className="grid grid-cols-2 gap-4">
        {cars.map((car) => (
          <button
            key={car.id}
            onClick={() => onSelect(playerId, car)}
            className={`p-4 rounded-lg border-2 transition-all ${
              selectedCar?.id === car.id
                ? playerId === 1
                  ? "neon-border scale-105"
                  : "neon-border-blue scale-105"
                : "border-slate-700 hover:border-slate-500"
            } bg-slate-900 hover:bg-slate-800`}
          >
            <img
              src={car.image || "/placeholder.svg"}
              alt={car.name}
              className="w-full h-32 object-cover rounded mb-2"
            />
            <div className="font-bold text-lg text-center">{car.name}</div>
            {selectedCar?.id === car.id && <div className="text-sm mt-2 text-green-400 text-center">✓ SELECTED</div>}
          </button>
        ))}
      </div>
    </div>
  )
}
