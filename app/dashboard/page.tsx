'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { 
  Calendar, 
  Target, 
  TrendingUp, 
  Flame,
  Dumbbell,
  Clock,
  CheckCircle,
  ArrowRight
} from 'lucide-react'
import { Header } from '@/components/layout/header'
import { Sidebar } from '@/components/layout/sidebar'
import { useAuthStore } from '@/lib/stores/auth-store'
import { useWorkoutStore } from '@/lib/stores/workout-store'
import Link from 'next/link'

export default function DashboardPage() {
  const { user } = useAuthStore()
  const { streak, totalWorkouts, currentPlan } = useWorkoutStore()
  const [todaysWorkout, setTodaysWorkout] = useState<any>(null)

  useEffect(() => {
    // Mock today's workout - in real app this would be fetched from Supabase
    if (currentPlan) {
      const today = new Date().toISOString().split('T')[0]
      const workout = currentPlan.weeks.flat().find(day => day.date === today)
      setTodaysWorkout(workout)
    }
  }, [currentPlan])

  const stats = [
    {
      title: 'Current Streak',
      value: `${streak} days`,
      description: 'Keep it going!',
      icon: Flame,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    },
    {
      title: 'Total Workouts',
      value: totalWorkouts.toString(),
      description: 'Sessions completed',
      icon: Dumbbell,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'This Week',
      value: '4/6',
      description: 'Workouts completed',
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'Next Session',
      value: 'Today',
      description: 'Push day',
      icon: Clock,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex">
        <aside className="hidden lg:block border-r bg-white">
          <Sidebar />
        </aside>
        
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            {/* Welcome Section */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2">
                Welcome back, {user?.user_metadata?.name || 'Athlete'}! 👋
              </h1>
              <p className="text-muted-foreground">
                Ready to crush today's workout? Let's make progress together.
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {stats.map((stat) => {
                const Icon = stat.icon
                return (
                  <Card key={stat.title} className="shadow-sm hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        {stat.title}
                      </CardTitle>
                      <div className={`p-2 rounded-full ${stat.bgColor}`}>
                        <Icon className={`h-4 w-4 ${stat.color}`} />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stat.value}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {stat.description}
                      </p>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Today's Workout */}
              <div className="lg:col-span-2">
                <Card className="shadow-sm">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center space-x-2">
                          <Calendar className="h-5 w-5" />
                          <span>Today's Workout</span>
                        </CardTitle>
                        <CardDescription>
                          {todaysWorkout ? todaysWorkout.label : 'Rest Day'}
                        </CardDescription>
                      </div>
                      {todaysWorkout && (
                        <Badge variant={todaysWorkout.deload ? 'secondary' : 'default'}>
                          {todaysWorkout.deload ? 'Deload' : 'Training'}
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    {todaysWorkout ? (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {todaysWorkout.exercises.slice(0, 4).map((exercise: any) => (
                            <div key={exercise.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                              <div>
                                <p className="font-medium text-sm">{exercise.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {exercise.sets} sets × {exercise.reps}
                                </p>
                              </div>
                              <Badge variant="outline" className="text-xs">
                                RPE {exercise.target_rpe}
                              </Badge>
                            </div>
                          ))}
                        </div>
                        <Button className="w-full" asChild>
                          <Link href="/workout">
                            Start Workout
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                        <h3 className="font-medium mb-2">Rest Day</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          Recovery is just as important as training
                        </p>
                        <Button variant="outline" asChild>
                          <Link href="/plan">View Full Plan</Link>
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Quick Actions & Progress */}
              <div className="space-y-6">
                {/* Weekly Progress */}
                <Card className="shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2 text-base">
                      <TrendingUp className="h-4 w-4" />
                      <span>Weekly Progress</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Adherence</span>
                        <span className="font-medium">67%</span>
                      </div>
                      <Progress value={67} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Volume</span>
                        <span className="font-medium">+12%</span>
                      </div>
                      <Progress value={78} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Strength</span>
                        <span className="font-medium">+8%</span>
                      </div>
                      <Progress value={62} className="h-2" />
                    </div>
                  </CardContent>
                </Card>

                {/* Quick Actions */}
                <Card className="shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-base">Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button variant="outline" className="w-full justify-start" asChild>
                      <Link href="/plan/generate">
                        <Target className="mr-2 h-4 w-4" />
                        Generate New Plan
                      </Link>
                    </Button>
                    <Button variant="outline" className="w-full justify-start" asChild>
                      <Link href="/progress">
                        <TrendingUp className="mr-2 h-4 w-4" />
                        View Progress
                      </Link>
                    </Button>
                    <Button variant="outline" className="w-full justify-start" asChild>
                      <Link href="/library">
                        <Target className="mr-2 h-4 w-4" />
                        Browse Exercises
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}