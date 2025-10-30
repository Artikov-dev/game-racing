"use client"

import { useEffect, useRef, useCallback } from "react"
import { RoomManager } from "@/lib/room-manager"

interface GameState {
  players: any[]
  gameState: string
  winner: string | null
}

export function useGameSync(roomId: string, onStateChange: (state: GameState) => void, enabled = true) {
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const lastStateRef = useRef<GameState | null>(null)

  const startPolling = useCallback(() => {
    if (!enabled || !roomId) return

    pollIntervalRef.current = setInterval(async () => {
      try {
        const room = await RoomManager.getRoom(roomId)

        const newState: GameState = {
          players: room.players || [],
          gameState: room.gameState,
          winner: room.winner,
        }

        // Only update if state changed
        if (JSON.stringify(newState) !== JSON.stringify(lastStateRef.current)) {
          lastStateRef.current = newState
          onStateChange(newState)
        }
      } catch (error) {
        console.error("[v0] Sync error:", error)
      }
    }, 100)
  }, [roomId, enabled, onStateChange])

  const stopPolling = useCallback(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current)
      pollIntervalRef.current = null
    }
  }, [])

  useEffect(() => {
    if (enabled) {
      startPolling()
    }
    return () => stopPolling()
  }, [enabled, startPolling, stopPolling])

  return { startPolling, stopPolling }
}
