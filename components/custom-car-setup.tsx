"use client"

import { useState } from "react"

interface Car {
  id: string
  name: string
  image: string
}

interface CustomCarSetupProps {
  onSetupComplete: (cars: Car[]) => void
}

export default function CustomCarSetup({ onSetupComplete }: CustomCarSetupProps) {
  const [cars, setCars] = useState<Car[]>([
    { id: "1", name: "BMW M5", image: "/bmw-m5-racing-car.jpg" },
    { id: "2", name: "Mercedes AMG", image: "/mercedes-amg-racing-car.jpg" },
  ])

  const [editingId, setEditingId] = useState<string | null>(null)
  const [tempName, setTempName] = useState("")
  const [tempImage, setTempImage] = useState("")

  const handleAddCar = () => {
    const newCar: Car = {
      id: Date.now().toString(),
      name: "New Car",
      image: "/high-speed-racecar.png",
    }
    setCars([...cars, newCar])
  }

  const handleEditStart = (car: Car) => {
    setEditingId(car.id)
    setTempName(car.name)
    setTempImage(car.image)
  }

  const handleEditSave = (id: string) => {
    setCars(cars.map((car) => (car.id === id ? { ...car, name: tempName, image: tempImage } : car)))
    setEditingId(null)
  }

  const handleDeleteCar = (id: string) => {
    if (cars.length > 2) {
      setCars(cars.filter((car) => car.id !== id))
    }
  }

  const handleStart = () => {
    if (cars.length >= 2) {
      onSetupComplete(cars)
    }
  }

  return (
    <div className="w-full max-w-4xl">
      <h2 className="text-3xl font-bold text-center mb-8 neon-blue">SETUP YOUR RACING CARS</h2>

      <div className="space-y-4 mb-8">
        {cars.map((car) => (
          <div key={car.id} className="flex gap-4 items-center p-4 bg-slate-900 rounded-lg border border-slate-700">
            {editingId === car.id ? (
              <>
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  placeholder="Car name"
                  className="flex-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white"
                />
                <input
                  type="text"
                  value={tempImage}
                  onChange={(e) => setTempImage(e.target.value)}
                  placeholder="Image URL"
                  className="flex-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm"
                />
                <button
                  onClick={() => handleEditSave(car.id)}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded font-bold"
                >
                  Save
                </button>
              </>
            ) : (
              <>
                <img src={car.image || "/placeholder.svg"} alt={car.name} className="w-20 h-20 object-cover rounded" />
                <div className="flex-1">
                  <p className="font-bold text-lg">{car.name}</p>
                  <p className="text-xs text-slate-400">{car.image}</p>
                </div>
                <button
                  onClick={() => handleEditStart(car)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded font-bold"
                >
                  Edit
                </button>
                {cars.length > 2 && (
                  <button
                    onClick={() => handleDeleteCar(car.id)}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded font-bold"
                  >
                    Delete
                  </button>
                )}
              </>
            )}
          </div>
        ))}
      </div>

      <div className="flex gap-4 justify-center">
        <button
          onClick={handleAddCar}
          className="px-6 py-3 bg-secondary text-secondary-foreground font-bold rounded-lg hover:bg-opacity-90 transition-all"
        >
          + ADD CAR
        </button>
        <button
          onClick={handleStart}
          disabled={cars.length < 2}
          className="px-8 py-3 bg-primary text-primary-foreground font-bold rounded-lg hover:bg-opacity-90 transition-all disabled:opacity-50 neon-glow"
        >
          START RACING
        </button>
      </div>
    </div>
  )
}
