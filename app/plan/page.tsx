'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { 
  Calendar, 
  RotateCcw, 
  Target, 
  Clock,
  Dumbbell,
  TrendingUp,
  AlertCircle,
  CheckCircle2
} from 'lucide-react'
import { Header } from '@/components/layout/header'
import { Sidebar } from '@/components/layout/sidebar'
import { generateWorkoutPlan, generatePlanDiff } from '@/lib/ai/plan-generator'
import { useWorkoutStore } from '@/lib/stores/workout-store'
import { useAuthStore } from '@/lib/stores/auth-store'
import { format, parseISO } from 'date-fns'
import { toast } from 'sonner'
import Link from 'next/link'

export default function PlanPage() {
  const [loading, setLoading] = useState(false)
  const [showDiff, setShowDiff] = useState(false)
  const [planDiff, setPlanDiff] = useState<any>(null)
  const { currentPlan, setPlan } = useWorkoutStore()
  const { user } = useAuthStore()
  const [selectedWeek, setSelectedWeek] = useState(0)

  // Mock user profile - in real app this would be fetched from Supabase
  const mockProfile = {
    goal: 'MUSCLE_GAIN',
    experience: 'INTERMEDIATE',
    days_per_week: 6,
    minutes_per_day: 60,
    constraints: {
      injuries: [],
      equipment: ['BARBELL', 'DUMBBELLS', 'BODYWEIGHT']
    },
    dislikes: []
  }

  useEffect(() => {
    // Generate initial plan if none exists
    if (!currentPlan && user) {
      generateInitialPlan()
    }
  }, [user, currentPlan])

  const generateInitialPlan = async () => {
    if (!user) return

    setLoading(true)
    try {
      const newPlan = await generateWorkoutPlan({
        weeks: 12,
        templateCandidates: ['PPL', 'UL_LL', 'FULL_BODY'],
        startDate: new Date().toISOString().split('T')[0],
        userId: user.id,
        userProfile: mockProfile
      })

      setPlan({
        id: newPlan.planId,
        weeks: newPlan.weeks.map((week, weekIndex) => 
          week.map((day, dayIndex) => ({
            id: `${weekIndex}-${dayIndex}`,
            date: day.date,
            label: day.label,
            exercises: day.exercises.map(ex => ({
              id: ex.id,
              name: ex.name,
              primary_muscle: 'CHEST', // Mock value
              sets: ex.sets,
              reps: ex.reps,
              target_rpe: ex.target_rpe,
              rest_sec: ex.rest_sec
            }))
          }))
        ),
        currentWeek: 0,
        template: newPlan.template,
        rationale: newPlan.rationale
      })
    } catch (error) {
      toast.error('Failed to generate plan')
    } finally {
      setLoading(false)
    }
  }

  const regeneratePlan = async () => {
    if (!user || !currentPlan) return

    setLoading(true)
    try {
      const oldPlan = {
        planId: currentPlan.id,
        weeks: currentPlan.weeks.map(week => 
          week.map(day => ({
            date: day.date,
            label: day.label,
            deload: false,
            exercises: day.exercises
          }))
        ),
        template: currentPlan.template,
        rationale: currentPlan.rationale || ''
      }

      const newPlan = await generateWorkoutPlan({
        weeks: 12,
        templateCandidates: ['PPL', 'UL_LL', 'FULL_BODY'],
        startDate: new Date().toISOString().split('T')[0],
        userId: user.id,
        userProfile: mockProfile
      })

      const diff = generatePlanDiff(oldPlan, newPlan)
      setPlanDiff(diff)
      setShowDiff(true)

      // Update current plan
      setPlan({
        id: newPlan.planId,
        weeks: newPlan.weeks.map((week, weekIndex) => 
          week.map((day, dayIndex) => ({
            id: `${weekIndex}-${dayIndex}`,
            date: day.date,
            label: day.label,
            exercises: day.exercises.map(ex => ({
              id: ex.id,
              name: ex.name,
              primary_muscle: 'CHEST', // Mock value
              sets: ex.sets,
              reps: ex.reps,
              target_rpe: ex.target_rpe,
              rest_sec: ex.rest_sec
            }))
          }))
        ),
        currentWeek: 0,
        template: newPlan.template,
        rationale: newPlan.rationale
      })

      toast.success('Plan regenerated successfully!')
    } catch (error) {
      toast.error('Failed to regenerate plan')
    } finally {
      setLoading(false)
    }
  }

  if (loading && !currentPlan) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex">
          <aside className="hidden lg:block border-r bg-white">
            <Sidebar />
          </aside>
          <main className="flex-1 p-6 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <h2 className="text-xl font-semibold mb-2">Generating Your Plan</h2>
              <p className="text-muted-foreground">Our AI is creating the perfect workout plan for you...</p>
            </div>
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex">
        <aside className="hidden lg:block border-r bg-white">
          <Sidebar />
        </aside>
        
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            {/* Plan Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
              <div>
                <h1 className="text-3xl font-bold mb-2">Your Workout Plan</h1>
                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                  <span className="flex items-center">
                    <Target className="mr-1 h-4 w-4" />
                    {currentPlan?.template} Split
                  </span>
                  <span className="flex items-center">
                    <Calendar className="mr-1 h-4 w-4" />
                    12 Weeks
                  </span>
                  <span className="flex items-center">
                    <TrendingUp className="mr-1 h-4 w-4" />
                    Progressive
                  </span>
                </div>
              </div>
              <div className="flex space-x-2 mt-4 md:mt-0">
                <Dialog open={showDiff} onOpenChange={setShowDiff}>
                  <DialogTrigger asChild>
                    <Button variant="outline" onClick={regeneratePlan} disabled={loading}>
                      <RotateCcw className="mr-2 h-4 w-4" />
                      {loading ? 'Regenerating...' : 'Regenerate Plan'}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Plan Updated</DialogTitle>
                      <DialogDescription>
                        Here's what changed in your new plan:
                      </DialogDescription>
                    </DialogHeader>
                    {planDiff && (
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-medium mb-2">Changes:</h4>
                          <ul className="list-disc list-inside text-sm space-y-1">
                            {planDiff.changes.map((change: string, index: number) => (
                              <li key={index}>{change}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-medium mb-2">Rationale:</h4>
                          <p className="text-sm text-muted-foreground">{planDiff.rationale}</p>
                        </div>
                      </div>
                    )}
                  </DialogContent>
                </Dialog>
                <Button asChild>
                  <Link href="/workout">Start Today's Workout</Link>
                </Button>
              </div>
            </div>

            {/* Plan Rationale */}
            {currentPlan?.rationale && (
              <Card className="mb-6 border-blue-200 bg-blue-50">
                <CardContent className="pt-6">
                  <div className="flex items-start space-x-3">
                    <div className="p-2 bg-blue-100 rounded-full">
                      <Target className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-blue-900 mb-1">AI Rationale</p>
                      <p className="text-sm text-blue-700">{currentPlan.rationale}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Week Tabs */}
            <Tabs value={selectedWeek.toString()} onValueChange={(value) => setSelectedWeek(parseInt(value))}>
              <TabsList className="flex flex-wrap gap-2 mb-6">
                {Array.from({ length: 12 }, (_, i) => (
                  <TabsTrigger
                    key={i}
                    value={i.toString()}
                    className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
                  >
                    Week {i + 1}
                    {[3, 7, 11].includes(i) && (
                      <Badge variant="secondary" className="ml-2 text-xs">
                        Deload
                      </Badge>
                    )}
                  </TabsTrigger>
                ))}
              </TabsList>

              {Array.from({ length: 12 }, (_, weekIndex) => (
                <TabsContent key={weekIndex} value={weekIndex.toString()}>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {currentPlan?.weeks[weekIndex]?.map((day, dayIndex) => (
                      <Card key={dayIndex} className="shadow-sm hover:shadow-md transition-shadow">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <div>
                              <CardTitle className="text-lg">{day.label}</CardTitle>
                              <CardDescription>
                                {format(parseISO(day.date), 'EEEE, MMM d')}
                              </CardDescription>
                            </div>
                            {[3, 7, 11].includes(weekIndex) && (
                              <Badge variant="secondary">
                                <AlertCircle className="mr-1 h-3 w-3" />
                                Deload
                              </Badge>
                            )}
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          {day.exercises.map((exercise) => (
                            <div key={exercise.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm truncate">{exercise.name}</p>
                                <div className="flex items-center space-x-3 text-xs text-muted-foreground mt-1">
                                  <span>{exercise.sets} sets</span>
                                  <span>{exercise.reps} reps</span>
                                  <span>RPE {exercise.target_rpe}</span>
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Clock className="h-3 w-3 text-muted-foreground" />
                                <span className="text-xs text-muted-foreground">
                                  {Math.floor(exercise.rest_sec / 60)}'
                                </span>
                              </div>
                            </div>
                          ))}
                        </CardContent>
                      </Card>
                    )) || (
                      <Card className="col-span-full">
                        <CardContent className="pt-6 text-center">
                          <p className="text-muted-foreground">No workouts scheduled for this week</p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  )
}