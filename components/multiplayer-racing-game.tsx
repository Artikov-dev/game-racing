"use client"

import { useState, useEffect, useRef } from "react"
import { CAR_BRANDS } from "@/lib/cars-database"
import { RoomManager } from "@/lib/room-manager"
import { useGameSync } from "@/hooks/use-game-sync"
import RaceTrack from "./race-track"

type GameState = "lobby" | "room-setup" | "car-selection" | "waiting" | "racing" | "finished"

interface Player {
  id: string
  name: string
  carId: string
  position: number
  speed: number
}

interface GameRoom {
  id: string
  gameState: string
  players: Player[]
  winner: string | null
}

export default function MultiplayerRacingGame() {
  const [gameState, setGameState] = useState<GameState>("lobby")
  const [roomId, setRoomId] = useState("")
  const [playerName, setPlayerName] = useState("")
  const [playerId] = useState(() => RoomManager.generatePlayerId())
  const [selectedCar, setSelectedCar] = useState<string>("")
  const [players, setPlayers] = useState<Player[]>([])
  const [gameRoom, setGameRoom] = useState<GameRoom | null>(null)
  const [winner, setWinner] = useState<string | null>(null)
  const [error, setError] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Game sync hook
  const { startPolling, stopPolling } = useGameSync(
    roomId,
    (state) => {
      setPlayers(state.players)
      if (state.gameState === "racing") {
        setGameState("racing")
      } else if (state.gameState === "finished" && state.winner) {
        setWinner(state.winner)
        setGameState("finished")
      }
    },
    gameState === "car-selection" || gameState === "waiting" || gameState === "racing",
  )

  // Create room
  const handleCreateRoom = async () => {
    setLoading(true)
    setError("")
    try {
      const newRoomId = await RoomManager.createRoom()
      setRoomId(newRoomId)
      setGameState("room-setup")
    } catch (err) {
      setError("Failed to create room. Please try again.")
      console.error("[v0] Create room error:", err)
    } finally {
      setLoading(false)
    }
  }

  // Join room
  const handleJoinRoom = async () => {
    if (!roomId.trim()) {
      setError("Please enter a room ID")
      return
    }
    if (!RoomManager.isValidRoomId(roomId)) {
      setError("Invalid room ID format")
      return
    }
    setGameState("room-setup")
    setError("")
  }

  // Confirm room and join
  const handleConfirmRoom = async () => {
    if (!playerName.trim()) {
      setError("Please enter your name")
      return
    }

    setLoading(true)
    setError("")
    try {
      await RoomManager.joinRoom(roomId, playerId, playerName, "default")
      setGameState("car-selection")
    } catch (err) {
      setError("Failed to join room. Room may not exist or be full.")
      console.error("[v0] Join room error:", err)
    } finally {
      setLoading(false)
    }
  }

  // Select car
  const handleSelectCar = async (carId: string) => {
    setSelectedCar(carId)
    setLoading(true)
    setError("")
    try {
      await RoomManager.joinRoom(roomId, playerId, playerName, carId)
      setGameState("waiting")
    } catch (err) {
      setError("Failed to select car.")
      console.error("[v0] Select car error:", err)
    } finally {
      setLoading(false)
    }
  }

  // Start race
  const handleStartRace = async () => {
    setLoading(true)
    setError("")
    try {
      await RoomManager.startRace(roomId)
      setGameState("racing")
    } catch (err) {
      setError("Failed to start race.")
      console.error("[v0] Start race error:", err)
    } finally {
      setLoading(false)
    }
  }

  // Reset game
  const handleResetGame = async () => {
    setLoading(true)
    setError("")
    try {
      await RoomManager.resetRoom(roomId)
      setGameState("car-selection")
      setSelectedCar("")
      setWinner(null)
    } catch (err) {
      setError("Failed to reset game.")
      console.error("[v0] Reset game error:", err)
    } finally {
      setLoading(false)
    }
  }

  // Go back to lobby
  const handleBackToLobby = () => {
    stopPolling()
    setGameState("lobby")
    setRoomId("")
    setPlayerName("")
    setSelectedCar("")
    setPlayers([])
    setWinner(null)
    setError("")
  }

  // Cleanup
  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current)
    }
  }, [])

  return (
    <div className="w-full h-full flex flex-col bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-800">
        <h1 className="text-4xl font-bold neon-orange">NEON RACERS MULTIPLAYER</h1>
        <p className="text-sm text-slate-400 mt-1">Real-time Racing Championship</p>
        {roomId && (
          <div className="flex items-center gap-4 mt-2">
            <p className="text-xs text-slate-500">Room ID: {roomId}</p>
            <button
              onClick={() => {
                navigator.clipboard.writeText(roomId)
                setError("Room ID copied!")
                setTimeout(() => setError(""), 2000)
              }}
              className="text-xs px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded transition-colors"
            >
              Copy
            </button>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="px-6 py-3 bg-red-900 bg-opacity-50 border-b border-red-700 text-red-200 text-sm">{error}</div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8 overflow-y-auto">
        {gameState === "lobby" && (
          <div className="text-center max-w-md">
            <h2 className="text-3xl font-bold mb-8 neon-blue">WELCOME TO NEON RACERS</h2>
            <div className="space-y-4">
              <button
                onClick={handleCreateRoom}
                disabled={loading}
                className="w-full px-6 py-3 bg-primary text-primary-foreground font-bold rounded-lg hover:bg-opacity-90 transition-all neon-glow disabled:opacity-50"
              >
                {loading ? "CREATING..." : "CREATE NEW ROOM"}
              </button>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-700"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-slate-900 text-slate-400">OR</span>
                </div>
              </div>
              <input
                type="text"
                placeholder="Enter Room ID (e.g., ROOM-ABC123XYZ)"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-slate-500"
              />
              <button
                onClick={handleJoinRoom}
                disabled={loading || !roomId.trim()}
                className="w-full px-6 py-3 bg-secondary text-secondary-foreground font-bold rounded-lg hover:bg-opacity-90 transition-all disabled:opacity-50"
              >
                {loading ? "JOINING..." : "JOIN ROOM"}
              </button>
            </div>
          </div>
        )}

        {gameState === "room-setup" && (
          <div className="text-center max-w-md">
            <h2 className="text-3xl font-bold mb-8 neon-orange">ENTER YOUR DETAILS</h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Your Name"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-slate-500"
              />
              <button
                onClick={handleConfirmRoom}
                disabled={loading || !playerName.trim()}
                className="w-full px-6 py-3 bg-primary text-primary-foreground font-bold rounded-lg hover:bg-opacity-90 transition-all neon-glow disabled:opacity-50"
              >
                {loading ? "JOINING..." : "CONTINUE"}
              </button>
              <button
                onClick={handleBackToLobby}
                className="w-full px-6 py-2 bg-slate-800 text-slate-300 font-bold rounded-lg hover:bg-slate-700 transition-all"
              >
                BACK
              </button>
            </div>
          </div>
        )}

        {gameState === "car-selection" && (
          <div className="w-full max-w-6xl">
            <h2 className="text-3xl font-bold text-center mb-8 neon-blue">SELECT YOUR RACING CAR</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {CAR_BRANDS.map((car) => (
                <button
                  key={car.id}
                  onClick={() => handleSelectCar(car.id)}
                  disabled={loading}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    selectedCar === car.id
                      ? "neon-border scale-105 bg-slate-800"
                      : "border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800"
                  } disabled:opacity-50`}
                >
                  <img
                    src={car.image || "/placeholder.svg"}
                    alt={car.name}
                    className="w-full h-24 object-cover rounded mb-2"
                  />
                  <div className="font-bold text-sm text-center">{car.name}</div>
                  {selectedCar === car.id && <div className="text-xs mt-1 text-green-400 text-center">SELECTED</div>}
                </button>
              ))}
            </div>
          </div>
        )}

        {gameState === "waiting" && (
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-8 neon-orange">WAITING FOR OPPONENT</h2>
            <div className="mb-8 space-y-4">
              <div className="text-lg text-slate-300">
                Players in room: <span className="font-bold neon-blue">{players.length}/2</span>
              </div>
              <div className="space-y-2">
                {players.map((player) => (
                  <div key={player.id} className="flex items-center justify-center gap-4 p-3 bg-slate-800 rounded-lg">
                    <img
                      src={CAR_BRANDS.find((c) => c.id === player.carId)?.image || "/placeholder.svg"}
                      alt={player.name}
                      className="w-12 h-12 object-cover rounded"
                    />
                    <div className="text-left">
                      <p className="font-bold text-slate-200">{player.name}</p>
                      <p className="text-sm text-slate-400">{CAR_BRANDS.find((c) => c.id === player.carId)?.name}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {players.length === 2 && (
              <button
                onClick={handleStartRace}
                disabled={loading}
                className="px-12 py-4 bg-primary text-primary-foreground font-bold text-xl rounded-lg hover:bg-opacity-90 transition-all neon-glow disabled:opacity-50"
              >
                START RACE
              </button>
            )}
            {players.length < 2 && <div className="text-slate-400 animate-pulse">Waiting for second player...</div>}
          </div>
        )}

        {gameState === "racing" && players.length >= 2 && (
          <div className="w-full max-w-4xl">
            <RaceTrack player1={players[0]} player2={players[1]} />
          </div>
        )}

        {gameState === "finished" && (
          <div className="text-center">
            <h2 className="text-5xl font-bold mb-4 neon-orange animate-pulse">RACE FINISHED!</h2>
            <p className="text-xl text-slate-300 mb-8">
              <span className="font-bold">{players.find((p) => p.id === winner)?.name || "Player"}</span> wins the race!
            </p>
            <div className="space-y-3">
              <button
                onClick={handleResetGame}
                disabled={loading}
                className="w-full px-8 py-3 bg-secondary text-secondary-foreground font-bold rounded-lg hover:bg-opacity-90 transition-all disabled:opacity-50"
              >
                {loading ? "RESETTING..." : "RACE AGAIN"}
              </button>
              <button
                onClick={handleBackToLobby}
                className="w-full px-8 py-3 bg-slate-800 text-slate-300 font-bold rounded-lg hover:bg-slate-700 transition-all"
              >
                BACK TO LOBBY
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-slate-800 text-center text-sm text-slate-500">
        <p>Real-time Multiplayer Racing • WebSocket Enabled • 20+ Car Brands</p>
      </div>
    </div>
  )
}
