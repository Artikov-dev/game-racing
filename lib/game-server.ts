interface GameRoom {
  id: string
  players: Map<string, PlayerState>
  gameState: "waiting" | "racing" | "finished"
  winner: string | null
  startTime: number | null
}

interface PlayerState {
  id: string
  name: string
  carId: string
  position: number
  speed: number
  ready: boolean
}

class GameServer {
  private rooms: Map<string, GameRoom> = new Map()
  private gameLoops: Map<string, NodeJS.Timeout> = new Map()

  createRoom(roomId: string): GameRoom {
    const room: GameRoom = {
      id: roomId,
      players: new Map(),
      gameState: "waiting",
      winner: null,
      startTime: null,
    }
    this.rooms.set(roomId, room)
    return room
  }

  getRoom(roomId: string): GameRoom | undefined {
    return this.rooms.get(roomId)
  }

  addPlayer(roomId: string, playerId: string, name: string, carId: string): PlayerState {
    const room = this.getRoom(roomId)
    if (!room) throw new Error("Room not found")

    const player: PlayerState = {
      id: playerId,
      name,
      carId,
      position: 0,
      speed: 0,
      ready: true,
    }
    room.players.set(playerId, player)
    return player
  }

  startRace(roomId: string): void {
    const room = this.getRoom(roomId)
    if (!room || room.players.size < 2) return

    room.gameState = "racing"
    room.startTime = Date.now()
    room.winner = null

    // Reset positions
    room.players.forEach((player) => {
      player.position = 0
      player.speed = 0
    })

    // Start game loop
    const gameLoop = setInterval(() => {
      this.updateRaceState(roomId)
    }, 50)

    this.gameLoops.set(roomId, gameLoop)
  }

  private updateRaceState(roomId: string): void {
    const room = this.getRoom(roomId)
    if (!room) return

    const trackLength = 1000
    let hasWinner = false

    room.players.forEach((player) => {
      // Random speed between 0.5 and 2.0
      let speed = Math.random() * 1.5 + 0.5

      // BMW advantage
      if (player.carId.includes("bmw")) {
        speed *= 1.15
      }

      player.speed = speed
      player.position += speed

      if (player.position >= trackLength && !hasWinner) {
        hasWinner = true
        room.winner = player.id
        room.gameState = "finished"

        const gameLoop = this.gameLoops.get(roomId)
        if (gameLoop) {
          clearInterval(gameLoop)
          this.gameLoops.delete(roomId)
        }
      }
    })
  }

  resetRoom(roomId: string): void {
    const room = this.getRoom(roomId)
    if (!room) return

    const gameLoop = this.gameLoops.get(roomId)
    if (gameLoop) {
      clearInterval(gameLoop)
      this.gameLoops.delete(roomId)
    }

    room.gameState = "waiting"
    room.winner = null
    room.startTime = null
    room.players.forEach((player) => {
      player.position = 0
      player.speed = 0
    })
  }

  deleteRoom(roomId: string): void {
    const gameLoop = this.gameLoops.get(roomId)
    if (gameLoop) {
      clearInterval(gameLoop)
      this.gameLoops.delete(roomId)
    }
    this.rooms.delete(roomId)
  }
}

export const gameServer = new GameServer()
