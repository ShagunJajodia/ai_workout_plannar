'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { 
  Plus, 
  Edit, 
  Trash2, 
  Upload, 
  Download,
  Search,
  Filter,
  BarChart3,
  Database,
  CheckCircle2
} from 'lucide-react'
import { toast } from 'sonner'

interface Exercise {
  id: number
  name: string
  primary_muscle: string
  secondary_muscles: string[]
  movement_pattern: string
  category: string
  equipment: string
  skill_level: string
  contraindications: string[]
  default_sets: number
  default_reps: string
  default_rest_sec: number
  active: boolean
  usage_count: number
  created_at: string
}

const mockExerciseLibrary: Exercise[] = [
  {
    id: 1,
    name: 'Barbell Bench Press',
    primary_muscle: 'CHEST',
    secondary_muscles: ['SHOULDERS', 'TRICEPS'],
    movement_pattern: 'PUSH',
    category: 'STRENGTH',
    equipment: 'BARBELL',
    skill_level: 'INTERMEDIATE',
    contraindications: ['SHOULDER_IMPINGEMENT', 'WRIST_PAIN'],
    default_sets: 4,
    default_reps: '6-8',
    default_rest_sec: 180,
    active: true,
    usage_count: 1250,
    created_at: '2025-01-01'
  },
  // Add more exercises here...
]

export function ExerciseManagement() {
  const [exercises, setExercises] = useState<Exercise[]>(mockExerciseLibrary)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null)
  const [showAddDialog, setShowAddDialog] = useState(false)

  const [newExercise, setNewExercise] = useState({
    name: '',
    primary_muscle: '',
    secondary_muscles: '',
    movement_pattern: '',
    category: '',
    equipment: '',
    skill_level: '',
    contraindications: '',
    default_sets: 3,
    default_reps: '8-12',
    default_rest_sec: 90
  })

  const filteredExercises = exercises.filter(exercise => {
    const matchesSearch = exercise.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || exercise.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const handleAddExercise = () => {
    const exercise: Exercise = {
      id: Math.max(...exercises.map(e => e.id)) + 1,
      ...newExercise,
      secondary_muscles: newExercise.secondary_muscles.split(',').map(m => m.trim()),
      contraindications: newExercise.contraindications.split(',').map(c => c.trim()),
      active: true,
      usage_count: 0,
      created_at: new Date().toISOString()
    }

    setExercises([...exercises, exercise])
    setShowAddDialog(false)
    setNewExercise({
      name: '',
      primary_muscle: '',
      secondary_muscles: '',
      movement_pattern: '',
      category: '',
      equipment: '',
      skill_level: '',
      contraindications: '',
      default_sets: 3,
      default_reps: '8-12',
      default_rest_sec: 90
    })
    toast.success('Exercise added successfully!')
  }

  const handleDeleteExercise = (id: number) => {
    setExercises(exercises.filter(e => e.id !== id))
    toast.success('Exercise deleted successfully!')
  }

  const handleBulkImport = (file: File) => {
    // Mock CSV import
    toast.success('CSV import functionality would be implemented here')
  }

  const exportToCSV = () => {
    const csvContent = [
      ['Name', 'Primary Muscle', 'Category', 'Equipment', 'Skill Level', 'Usage Count'].join(','),
      ...exercises.map(e => [
        e.name,
        e.primary_muscle,
        e.category,
        e.equipment,
        e.skill_level,
        e.usage_count
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'exercise_library.csv'
    a.click()
    
    toast.success('Exercise library exported!')
  }

  const stats = {
    total: exercises.length,
    active: exercises.filter(e => e.active).length,
    popular: exercises.filter(e => e.usage_count > 100).length,
    recent: exercises.filter(e => new Date(e.created_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length
  }

  return (
    <div className="space-y-6">
      {/* Library Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Exercises</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <Badge variant="secondary" className="text-xs mt-1">In library</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.active}</div>
            <Badge variant="default" className="text-xs mt-1">Available to users</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Popular</CardTitle>
            <BarChart3 className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.popular}</div>
            <Badge variant="outline" className="text-xs mt-1">100+ uses</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Recent</CardTitle>
            <Plus className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{stats.recent}</div>
            <Badge variant="outline" className="text-xs mt-1">This week</Badge>
          </CardContent>
        </Card>
      </div>

      {/* Exercise Management */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Exercise Library Management</CardTitle>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" onClick={exportToCSV}>
                <Download className="mr-2 h-4 w-4" />
                Export CSV
              </Button>
              <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Exercise
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Add New Exercise</DialogTitle>
                    <DialogDescription>
                      Create a new exercise for the library
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Exercise Name</Label>
                      <Input
                        id="name"
                        value={newExercise.name}
                        onChange={(e) => setNewExercise({...newExercise, name: e.target.value})}
                        placeholder="e.g., Barbell Bench Press"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="primary_muscle">Primary Muscle</Label>
                      <Select onValueChange={(value) => setNewExercise({...newExercise, primary_muscle: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="CHEST">Chest</SelectItem>
                          <SelectItem value="BACK">Back</SelectItem>
                          <SelectItem value="LEGS">Legs</SelectItem>
                          <SelectItem value="SHOULDERS">Shoulders</SelectItem>
                          <SelectItem value="BICEPS">Biceps</SelectItem>
                          <SelectItem value="TRICEPS">Triceps</SelectItem>
                          <SelectItem value="CORE">Core</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="category">Category</Label>
                      <Select onValueChange={(value) => setNewExercise({...newExercise, category: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="STRENGTH">Strength</SelectItem>
                          <SelectItem value="CARDIO">Cardio</SelectItem>
                          <SelectItem value="CORE">Core</SelectItem>
                          <SelectItem value="MOBILITY">Mobility</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="equipment">Equipment</Label>
                      <Select onValueChange={(value) => setNewExercise({...newExercise, equipment: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="BODYWEIGHT">Bodyweight</SelectItem>
                          <SelectItem value="DUMBBELLS">Dumbbells</SelectItem>
                          <SelectItem value="BARBELL">Barbell</SelectItem>
                          <SelectItem value="MACHINES">Machines</SelectItem>
                          <SelectItem value="RESISTANCE_BANDS">Resistance Bands</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button onClick={handleAddExercise} className="w-full mt-4">
                    Add Exercise
                  </Button>
                </DialogContent>
              </Dialog>
            </div>
          </div>
          <div className="flex space-x-4 mt-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search exercises..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="STRENGTH">Strength</SelectItem>
                <SelectItem value="CARDIO">Cardio</SelectItem>
                <SelectItem value="CORE">Core</SelectItem>
                <SelectItem value="MOBILITY">Mobility</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredExercises.map((exercise) => (
              <div key={exercise.id} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-sm transition-shadow">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="font-medium">{exercise.name}</h3>
                    <Badge variant={exercise.active ? 'default' : 'secondary'}>
                      {exercise.active ? 'Active' : 'Inactive'}
                    </Badge>
                    <Badge variant="outline">{exercise.primary_muscle}</Badge>
                    <Badge variant="outline">{exercise.equipment}</Badge>
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <span>{exercise.default_sets} sets × {exercise.default_reps}</span>
                    <span>{exercise.skill_level}</span>
                    <span>{exercise.usage_count} uses</span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDeleteExercise(exercise.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}