export class RoomManager {
  static generateRoomId(): string {
    return `room-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
  }

  static generatePlayerId(): string {
    return `player-${Math.random().toString(36).substr(2, 9)}`
  }

  static isValidRoomId(roomId: string): boolean {
    return /^room-[a-z0-9]{9}$/i.test(roomId)
  }

  static async createRoom(): Promise<string> {
    const roomId = this.generateRoomId()
    try {
      const response = await fetch(`/api/socket?action=create-room&roomId=${roomId}`)
      const data = await response.json()
      if (data.success) {
        return roomId
      }
    } catch (error) {
      console.error("[v0] Failed to create room:", error)
    }
    throw new Error("Failed to create room")
  }

  static async joinRoom(roomId: string, playerId: string, playerName: string, carId: string) {
    try {
      const response = await fetch(
        `/api/socket?action=join-room&roomId=${roomId}&playerId=${playerId}&playerName=${playerName}&carId=${carId}`,
      )
      const data = await response.json()
      if (data.success) {
        return data
      }
    } catch (error) {
      console.error("[v0] Failed to join room:", error)
    }
    throw new Error("Failed to join room")
  }

  static async getRoom(roomId: string) {
    try {
      const response = await fetch(`/api/socket?action=get-room&roomId=${roomId}`)
      const data = await response.json()
      if (data.success) {
        return data.room
      }
    } catch (error) {
      console.error("[v0] Failed to get room:", error)
    }
    throw new Error("Failed to get room")
  }

  static async startRace(roomId: string) {
    try {
      const response = await fetch(`/api/socket?action=start-race&roomId=${roomId}`)
      const data = await response.json()
      if (data.success) {
        return data
      }
    } catch (error) {
      console.error("[v0] Failed to start race:", error)
    }
    throw new Error("Failed to start race")
  }

  static async resetRoom(roomId: string) {
    try {
      const response = await fetch(`/api/socket?action=reset-room&roomId=${roomId}`)
      const data = await response.json()
      if (data.success) {
        return data
      }
    } catch (error) {
      console.error("[v0] Failed to reset room:", error)
    }
    throw new Error("Failed to reset room")
  }
}
