import { gameServer } from "@/lib/game-server"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const action = searchParams.get("action")
  const roomId = searchParams.get("roomId")
  const playerId = searchParams.get("playerId")
  const playerName = searchParams.get("playerName")
  const carId = searchParams.get("carId")

  if (!action || !roomId) {
    return Response.json({ error: "Missing parameters" }, { status: 400 })
  }

  try {
    switch (action) {
      case "create-room": {
        const room = gameServer.createRoom(roomId)
        return Response.json({ success: true, room })
      }

      case "join-room": {
        if (!playerId || !playerName || !carId) {
          return Response.json({ error: "Missing player info" }, { status: 400 })
        }
        const room = gameServer.getRoom(roomId)
        if (!room) {
          return Response.json({ error: "Room not found" }, { status: 404 })
        }
        const player = gameServer.addPlayer(roomId, playerId, playerName, carId)
        return Response.json({ success: true, player, room: { players: Array.from(room.players.values()) } })
      }

      case "get-room": {
        const room = gameServer.getRoom(roomId)
        if (!room) {
          return Response.json({ error: "Room not found" }, { status: 404 })
        }
        return Response.json({
          success: true,
          room: {
            id: room.id,
            gameState: room.gameState,
            players: Array.from(room.players.values()),
            winner: room.winner,
          },
        })
      }

      case "start-race": {
        gameServer.startRace(roomId)
        const room = gameServer.getRoom(roomId)
        return Response.json({
          success: true,
          room: {
            gameState: room?.gameState,
            players: Array.from(room?.players.values() || []),
          },
        })
      }

      case "reset-room": {
        gameServer.resetRoom(roomId)
        return Response.json({ success: true })
      }

      case "delete-room": {
        gameServer.deleteRoom(roomId)
        return Response.json({ success: true })
      }

      default:
        return Response.json({ error: "Unknown action" }, { status: 400 })
    }
  } catch (error) {
    console.error("[v0] Socket error:", error)
    return Response.json({ error: "Server error" }, { status: 500 })
  }
}
