'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { 
  Search, 
  Filter, 
  Dumbbell, 
  Target, 
  Clock, 
  Star,
  PlayCircle
} from 'lucide-react'
import { Header } from '@/components/layout/header'
import { Sidebar } from '@/components/layout/sidebar'

// Mock exercise data
const mockExercises = [
  {
    id: 1,
    name: 'Barbell Bench Press',
    primary_muscle: 'Chest',
    secondary_muscles: ['Shoulders', 'Triceps'],
    category: 'Strength',
    equipment: 'Barbell',
    skill_level: 'Intermediate',
    default_sets: 4,
    default_reps: '6-8',
    default_rest_sec: 180,
    description: 'The king of upper body exercises. Builds overall chest strength and mass.',
    difficulty: 7,
    popularity: 95
  },
  {
    id: 2,
    name: 'Pull-ups',
    primary_muscle: 'Back',
    secondary_muscles: ['Biceps'],
    category: 'Strength',
    equipment: 'Bodyweight',
    skill_level: 'Intermediate',
    default_sets: 3,
    default_reps: '5-8',
    default_rest_sec: 120,
    description: 'Excellent compound movement for developing back width and strength.',
    difficulty: 8,
    popularity: 88
  },
  {
    id: 3,
    name: 'Squats',
    primary_muscle: 'Legs',
    secondary_muscles: ['Glutes', 'Core'],
    category: 'Strength',
    equipment: 'Barbell',
    skill_level: 'Intermediate',
    default_sets: 4,
    default_reps: '8-10',
    default_rest_sec: 180,
    description: 'The fundamental lower body exercise. Builds strength and muscle throughout the legs.',
    difficulty: 7,
    popularity: 92
  },
  {
    id: 4,
    name: 'Push-ups',
    primary_muscle: 'Chest',
    secondary_muscles: ['Shoulders', 'Triceps'],
    category: 'Strength',
    equipment: 'Bodyweight',
    skill_level: 'Beginner',
    default_sets: 3,
    default_reps: '8-12',
    default_rest_sec: 60,
    description: 'Classic bodyweight exercise perfect for building pressing strength.',
    difficulty: 4,
    popularity: 90
  },
  {
    id: 5,
    name: 'Deadlifts',
    primary_muscle: 'Back',
    secondary_muscles: ['Legs', 'Glutes'],
    category: 'Strength',
    equipment: 'Barbell',
    skill_level: 'Advanced',
    default_sets: 3,
    default_reps: '5-6',
    default_rest_sec: 240,
    description: 'The ultimate full-body strength builder. Engages more muscles than any other exercise.',
    difficulty: 9,
    popularity: 85
  },
  {
    id: 6,
    name: 'Plank',
    primary_muscle: 'Core',
    secondary_muscles: ['Shoulders'],
    category: 'Core',
    equipment: 'Bodyweight',
    skill_level: 'Beginner',
    default_sets: 3,
    default_reps: '30-60s',
    default_rest_sec: 60,
    description: 'Isometric core exercise that builds stability and endurance.',
    difficulty: 3,
    popularity: 78
  }
]

export default function LibraryPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedMuscle, setSelectedMuscle] = useState('all')
  const [selectedEquipment, setSelectedEquipment] = useState('all')
  const [selectedCategory, setSelectedCategory] = useState('all')

  const filteredExercises = mockExercises.filter(exercise => {
    const matchesSearch = exercise.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         exercise.primary_muscle.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesMuscle = selectedMuscle === 'all' || exercise.primary_muscle.toLowerCase() === selectedMuscle
    const matchesEquipment = selectedEquipment === 'all' || exercise.equipment.toLowerCase() === selectedEquipment.toLowerCase()
    const matchesCategory = selectedCategory === 'all' || exercise.category.toLowerCase() === selectedCategory

    return matchesSearch && matchesMuscle && matchesEquipment && matchesCategory
  })

  const muscleGroups = Array.from(new Set(mockExercises.map(ex => ex.primary_muscle.toLowerCase())))
  const equipmentTypes = Array.from(new Set(mockExercises.map(ex => ex.equipment.toLowerCase())))
  const categories = Array.from(new Set(mockExercises.map(ex => ex.category.toLowerCase())))

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex">
        <aside className="hidden lg:block border-r bg-white">
          <Sidebar />
        </aside>
        
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2">Exercise Library</h1>
              <p className="text-muted-foreground">
                Explore our comprehensive database of exercises with detailed instructions
              </p>
            </div>

            {/* Filters */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Filter className="h-5 w-5" />
                  <span>Filters</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label>Search</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search exercises..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Muscle Group</Label>
                    <Select value={selectedMuscle} onValueChange={setSelectedMuscle}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Muscles</SelectItem>
                        {muscleGroups.map(muscle => (
                          <SelectItem key={muscle} value={muscle}>
                            {muscle.charAt(0).toUpperCase() + muscle.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Equipment</Label>
                    <Select value={selectedEquipment} onValueChange={setSelectedEquipment}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Equipment</SelectItem>
                        {equipmentTypes.map(equipment => (
                          <SelectItem key={equipment} value={equipment}>
                            {equipment.charAt(0).toUpperCase() + equipment.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories.map(category => (
                          <SelectItem key={category} value={category}>
                            {category.charAt(0).toUpperCase() + category.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Results Count */}
            <div className="mb-6">
              <p className="text-sm text-muted-foreground">
                Showing {filteredExercises.length} of {mockExercises.length} exercises
              </p>
            </div>

            {/* Exercise Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredExercises.map((exercise) => (
                <Card key={exercise.id} className="shadow-sm hover:shadow-md transition-all hover:scale-105">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-1">{exercise.name}</CardTitle>
                        <CardDescription>
                          Primary: {exercise.primary_muscle}
                        </CardDescription>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span className="text-sm font-medium">{exercise.popularity}</span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Badges */}
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline">{exercise.equipment}</Badge>
                      <Badge variant="outline">{exercise.skill_level}</Badge>
                      <Badge variant="outline">{exercise.category}</Badge>
                    </div>

                    {/* Secondary Muscles */}
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Secondary muscles:</p>
                      <div className="flex flex-wrap gap-1">
                        {exercise.secondary_muscles.map(muscle => (
                          <Badge key={muscle} variant="secondary" className="text-xs">
                            {muscle}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Exercise Details */}
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="flex flex-col items-center space-y-1">
                        <Dumbbell className="h-4 w-4 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">Sets</span>
                        <span className="text-sm font-medium">{exercise.default_sets}</span>
                      </div>
                      <div className="flex flex-col items-center space-y-1">
                        <Target className="h-4 w-4 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">Reps</span>
                        <span className="text-sm font-medium">{exercise.default_reps}</span>
                      </div>
                      <div className="flex flex-col items-center space-y-1">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">Rest</span>
                        <span className="text-sm font-medium">{Math.floor(exercise.default_rest_sec / 60)}'</span>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {exercise.description}
                    </p>

                    {/* Difficulty */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Difficulty</span>
                      <div className="flex items-center space-x-1">
                        {[...Array(10)].map((_, i) => (
                          <div
                            key={i}
                            className={`w-2 h-2 rounded-full ${
                              i < exercise.difficulty ? 'bg-blue-600' : 'bg-gray-200'
                            }`}
                          />
                        ))}
                        <span className="text-xs font-medium ml-2">{exercise.difficulty}/10</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <Button variant="outline" className="w-full" size="sm">
                      <PlayCircle className="mr-2 h-4 w-4" />
                      View Instructions
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Empty State */}
            {filteredExercises.length === 0 && (
              <Card>
                <CardContent className="pt-6 text-center py-12">
                  <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No exercises found</h3>
                  <p className="text-muted-foreground">
                    Try adjusting your filters or search terms
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

function Label({ children, ...props }: { children: React.ReactNode } & React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className="text-sm font-medium" {...props}>{children}</label>
}