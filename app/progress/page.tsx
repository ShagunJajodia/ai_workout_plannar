'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'
import { 
  TrendingUp, 
  Target, 
  Dumbbell, 
  Calendar,
  Award,
  Zap,
  Activity
} from 'lucide-react'
import { Header } from '@/components/layout/header'
import { Sidebar } from '@/components/layout/sidebar'

// Mock data - in real app this would come from Supabase
const mockWeightData = [
  { date: '2025-01-01', weight: 75 },
  { date: '2025-01-08', weight: 74.5 },
  { date: '2025-01-15', weight: 74.2 },
  { date: '2025-01-22', weight: 73.8 },
  { date: '2025-01-29', weight: 73.5 },
]

const mockVolumeData = [
  { week: 'Week 1', volume: 2500 },
  { week: 'Week 2', volume: 2650 },
  { week: 'Week 3', volume: 2800 },
  { week: 'Week 4', volume: 2100 }, // Deload
  { week: 'Week 5', volume: 2950 },
]

const mockMuscleVolume = [
  { muscle: 'Chest', volume: 800, color: '#3b82f6' },
  { muscle: 'Back', volume: 950, color: '#10b981' },
  { muscle: 'Legs', volume: 1200, color: '#f59e0b' },
  { muscle: 'Shoulders', volume: 600, color: '#8b5cf6' },
  { muscle: 'Arms', volume: 450, color: '#ef4444' },
]

const mockPRs = [
  { exercise: 'Bench Press', weight: 85, date: '2025-01-20', improvement: '+5kg' },
  { exercise: 'Squat', weight: 120, date: '2025-01-18', improvement: '+10kg' },
  { exercise: 'Deadlift', weight: 140, date: '2025-01-15', improvement: '+7.5kg' },
  { exercise: 'Overhead Press', weight: 55, date: '2025-01-12', improvement: '+2.5kg' },
]

export default function ProgressPage() {
  const [timeRange, setTimeRange] = useState('30')

  const stats = [
    {
      title: 'Total Volume',
      value: '15,250kg',
      change: '+12%',
      changeType: 'positive' as const,
      icon: Dumbbell,
    },
    {
      title: 'Adherence Rate',
      value: '85%',
      change: '+5%',
      changeType: 'positive' as const,
      icon: Target,
    },
    {
      title: 'Weight Change',
      value: '-1.5kg',
      change: 'Last 30 days',
      changeType: 'neutral' as const,
      icon: TrendingUp,
    },
    {
      title: 'Personal Records',
      value: '12',
      change: 'This month',
      changeType: 'positive' as const,
      icon: Award,
    },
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
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
              <div>
                <h1 className="text-3xl font-bold mb-2">Progress Tracking</h1>
                <p className="text-muted-foreground">
                  Monitor your fitness journey and celebrate your achievements
                </p>
              </div>
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="90">Last 90 days</SelectItem>
                  <SelectItem value="365">Last year</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {stats.map((stat) => {
                const Icon = stat.icon
                return (
                  <Card key={stat.title} className="shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        {stat.title}
                      </CardTitle>
                      <Icon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stat.value}</div>
                      <div className="flex items-center mt-1">
                        <Badge 
                          variant={stat.changeType === 'positive' ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {stat.change}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {/* Charts */}
            <Tabs defaultValue="weight" className="space-y-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="weight">Body Weight</TabsTrigger>
                <TabsTrigger value="volume">Training Volume</TabsTrigger>
                <TabsTrigger value="muscles">Muscle Groups</TabsTrigger>
                <TabsTrigger value="prs">Personal Records</TabsTrigger>
              </TabsList>

              <TabsContent value="weight" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Body Weight Trend</CardTitle>
                    <CardDescription>
                      Track your weight changes over time
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={400}>
                      <LineChart data={mockWeightData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis domain={['dataMin - 1', 'dataMax + 1']} />
                        <Tooltip />
                        <Line 
                          type="monotone" 
                          dataKey="weight" 
                          stroke="#3b82f6" 
                          strokeWidth={3}
                          dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="volume" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Weekly Training Volume</CardTitle>
                    <CardDescription>
                      Total volume (weight × reps × sets) per week
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={400}>
                      <BarChart data={mockVolumeData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="week" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="volume" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="muscles" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Volume by Muscle Group</CardTitle>
                    <CardDescription>
                      Distribution of training volume across muscle groups
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={mockMuscleVolume}
                            cx="50%"
                            cy="50%"
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="volume"
                            label={({ muscle, percent }) => `${muscle} ${(percent * 100).toFixed(0)}%`}
                          >
                            {mockMuscleVolume.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                      
                      <div className="space-y-3">
                        {mockMuscleVolume.map((muscle) => (
                          <div key={muscle.muscle} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center space-x-3">
                              <div 
                                className="w-4 h-4 rounded-full"
                                style={{ backgroundColor: muscle.color }}
                              />
                              <span className="font-medium">{muscle.muscle}</span>
                            </div>
                            <span className="text-sm text-muted-foreground">
                              {muscle.volume.toLocaleString()}kg
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="prs" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Personal Records</CardTitle>
                    <CardDescription>
                      Your latest strength achievements
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {mockPRs.map((pr) => (
                        <div key={pr.exercise} className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg border">
                          <div className="flex items-center space-x-3">
                            <div className="p-2 bg-blue-100 rounded-full">
                              <Award className="h-4 w-4 text-blue-600" />
                            </div>
                            <div>
                              <p className="font-medium">{pr.exercise}</p>
                              <p className="text-sm text-muted-foreground">{pr.date}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold">{pr.weight}kg</p>
                            <Badge variant="default" className="text-xs">
                              {pr.improvement}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  )
}