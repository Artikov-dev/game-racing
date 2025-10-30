"use client"

import { CAR_BRANDS } from "@/lib/cars-database"

interface Player {
  id: string
  name: string
  carId: string
  position: number
  speed: number
}

interface RaceTrackProps {
  player1: Player
  player2: Player
}

export default function RaceTrack({ player1, player2 }: RaceTrackProps) {
  const trackLength = 1000
  const p1Percentage = (player1.position / trackLength) * 100
  const p2Percentage = (player2.position / trackLength) * 100

  const p1Car = CAR_BRANDS.find((c) => c.id === player1.carId)
  const p2Car = CAR_BRANDS.find((c) => c.id === player2.carId)

  return (
    <div className="space-y-8">
      {/* Player 1 Track */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="font-bold neon-orange text-lg">
            {player1.name} - {p1Car?.name || "Unknown Car"}
          </span>
          <span className="text-sm text-slate-400">{Math.round(p1Percentage)}%</span>
        </div>
        <div className="relative h-20 bg-slate-900 border-2 neon-border rounded-lg overflow-hidden">
          {/* Track background */}
          <div className="absolute inset-0 track-gradient flex items-center">
            <div className="w-full h-1 bg-gradient-to-r from-slate-700 via-slate-600 to-slate-700"></div>
          </div>

          {/* Car */}
          <div
            className="absolute top-1/2 -translate-y-1/2 transition-all duration-75"
            style={{ left: `${Math.min(p1Percentage, 100)}%` }}
          >
            <img
              src={p1Car?.image || "/placeholder.svg"}
              alt={p1Car?.name}
              className="w-16 h-16 object-cover rounded drop-shadow-lg"
            />
          </div>

          {/* Finish line */}
          <div className="absolute right-0 top-0 h-full w-1 bg-gradient-to-b from-yellow-400 to-orange-500 shadow-lg"></div>
        </div>
        <div className="text-xs text-slate-500">Speed: {player1.speed.toFixed(1)} units/frame</div>
      </div>

      {/* Player 2 Track */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="font-bold neon-blue text-lg">
            {player2.name} - {p2Car?.name || "Unknown Car"}
          </span>
          <span className="text-sm text-slate-400">{Math.round(p2Percentage)}%</span>
        </div>
        <div className="relative h-20 bg-slate-900 border-2 neon-border-blue rounded-lg overflow-hidden">
          {/* Track background */}
          <div className="absolute inset-0 track-gradient flex items-center">
            <div className="w-full h-1 bg-gradient-to-r from-slate-700 via-slate-600 to-slate-700"></div>
          </div>

          {/* Car */}
          <div
            className="absolute top-1/2 -translate-y-1/2 transition-all duration-75"
            style={{ left: `${Math.min(p2Percentage, 100)}%` }}
          >
            <img
              src={p2Car?.image || "/placeholder.svg"}
              alt={p2Car?.name}
              className="w-16 h-16 object-cover rounded drop-shadow-lg"
            />
          </div>

          {/* Finish line */}
          <div className="absolute right-0 top-0 h-full w-1 bg-gradient-to-b from-yellow-400 to-orange-500 shadow-lg"></div>
        </div>
        <div className="text-xs text-slate-500">Speed: {player2.speed.toFixed(1)} units/frame</div>
      </div>
    </div>
  )
}
