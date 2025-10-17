import { HybridPlanEngine } from './hybrid-engine'
import { ExerciseTemplate, UserConstraints, PlanDay, filterExercisesByConstraints } from './rules'

interface UserProfile {
  goal: string
  experience: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'
  days_per_week: number
  minutes_per_day: number
  constraints: {
    injuries: string[]
    equipment: string[]
  }
  dislikes: number[]
}

interface EnhancedGeneratePlanRequest {
  weeks: number
  templateCandidates: ('PPL' | 'UL_LL' | 'FULL_BODY')[]
  startDate: string
  userId: string
  userProfile: UserProfile
  historicalData?: any
  preferences?: {
    priorityMuscles?: string[]
    avoidMuscles?: string[]
    sessionDuration?: number
    intensityPreference?: 'LOW' | 'MODERATE' | 'HIGH'
  }
}

interface EnhancedGeneratedPlan {
  planId: string
  weeks: PlanDay[][]
  template: 'PPL' | 'UL_LL' | 'FULL_BODY'
  rationale: string
  confidence: number
  expectedAdherence: number
  volumeProgression: number[]
  deloadWeeks: number[]
  balanceScore: number
}

// Enhanced exercise library with more sophisticated categorization
const enhancedExerciseLibrary: ExerciseTemplate[] = [
  // Chest Exercises
  {
    id: 1, name: 'Barbell Bench Press', primary_muscle: 'CHEST', secondary_muscles: ['SHOULDERS', 'TRICEPS'],
    movement_pattern: 'PUSH', category: 'STRENGTH', equipment: 'BARBELL', skill_level: 'INTERMEDIATE',
    contraindications: ['SHOULDER_IMPINGEMENT', 'WRIST_PAIN'], default_sets: 4, default_reps: '6-8', default_rest_sec: 180
  },
  {
    id: 2, name: 'Dumbbell Bench Press', primary_muscle: 'CHEST', secondary_muscles: ['SHOULDERS', 'TRICEPS'],
    movement_pattern: 'PUSH', category: 'STRENGTH', equipment: 'DUMBBELLS', skill_level: 'INTERMEDIATE',
    contraindications: ['SHOULDER_IMPINGEMENT'], default_sets: 4, default_reps: '8-10', default_rest_sec: 120
  },
  {
    id: 3, name: 'Push-ups', primary_muscle: 'CHEST', secondary_muscles: ['SHOULDERS', 'TRICEPS', 'CORE'],
    movement_pattern: 'PUSH', category: 'STRENGTH', equipment: 'BODYWEIGHT', skill_level: 'BEGINNER',
    contraindications: ['WRIST_PAIN'], default_sets: 3, default_reps: '8-12', default_rest_sec: 90
  },
  {
    id: 4, name: 'Incline Dumbbell Press', primary_muscle: 'CHEST', secondary_muscles: ['SHOULDERS', 'TRICEPS'],
    movement_pattern: 'PUSH', category: 'STRENGTH', equipment: 'DUMBBELLS', skill_level: 'INTERMEDIATE',
    contraindications: ['SHOULDER_IMPINGEMENT'], default_sets: 3, default_reps: '8-10', default_rest_sec: 120
  },
  {
    id: 5, name: 'Chest Flies', primary_muscle: 'CHEST', secondary_muscles: ['SHOULDERS'],
    movement_pattern: 'FLY', category: 'STRENGTH', equipment: 'DUMBBELLS', skill_level: 'BEGINNER',
    contraindications: ['SHOULDER_IMPINGEMENT'], default_sets: 3, default_reps: '10-12', default_rest_sec: 90
  },

  // Back Exercises
  {
    id: 6, name: 'Deadlifts', primary_muscle: 'BACK', secondary_muscles: ['LEGS', 'GLUTES', 'CORE'],
    movement_pattern: 'HINGE', category: 'STRENGTH', equipment: 'BARBELL', skill_level: 'ADVANCED',
    contraindications: ['LOWER_BACK_PAIN'], default_sets: 3, default_reps: '5-6', default_rest_sec: 240
  },
  {
    id: 7, name: 'Barbell Rows', primary_muscle: 'BACK', secondary_muscles: ['BICEPS', 'RHOMBOIDS'],
    movement_pattern: 'PULL', category: 'STRENGTH', equipment: 'BARBELL', skill_level: 'INTERMEDIATE',
    contraindications: ['LOWER_BACK_PAIN'], default_sets: 4, default_reps: '6-8', default_rest_sec: 120
  },
  {
    id: 8, name: 'Pull-ups', primary_muscle: 'BACK', secondary_muscles: ['BICEPS', 'LATS'],
    movement_pattern: 'PULL', category: 'STRENGTH', equipment: 'PULL_UP_BAR', skill_level: 'INTERMEDIATE',
    contraindications: ['SHOULDER_IMPINGEMENT'], default_sets: 3, default_reps: '5-8', default_rest_sec: 120
  },
  {
    id: 9, name: 'Dumbbell Rows', primary_muscle: 'BACK', secondary_muscles: ['BICEPS', 'RHOMBOIDS'],
    movement_pattern: 'PULL', category: 'STRENGTH', equipment: 'DUMBBELLS', skill_level: 'BEGINNER',
    contraindications: [], default_sets: 3, default_reps: '8-10', default_rest_sec: 90
  },
  {
    id: 10, name: 'Lat Pulldowns', primary_muscle: 'BACK', secondary_muscles: ['BICEPS', 'LATS'],
    movement_pattern: 'PULL', category: 'STRENGTH', equipment: 'MACHINES', skill_level: 'BEGINNER',
    contraindications: [], default_sets: 3, default_reps: '8-12', default_rest_sec: 90
  },

  // Leg Exercises
  {
    id: 11, name: 'Barbell Squats', primary_muscle: 'LEGS', secondary_muscles: ['GLUTES', 'CORE'],
    movement_pattern: 'SQUAT', category: 'STRENGTH', equipment: 'BARBELL', skill_level: 'INTERMEDIATE',
    contraindications: ['KNEE_PAIN', 'ANKLE_INJURY'], default_sets: 4, default_reps: '8-10', default_rest_sec: 180
  },
  {
    id: 12, name: 'Goblet Squats', primary_muscle: 'LEGS', secondary_muscles: ['GLUTES', 'CORE'],
    movement_pattern: 'SQUAT', category: 'STRENGTH', equipment: 'DUMBBELLS', skill_level: 'BEGINNER',
    contraindications: ['KNEE_PAIN'], default_sets: 3, default_reps: '10-12', default_rest_sec: 90
  },
  {
    id: 13, name: 'Lunges', primary_muscle: 'LEGS', secondary_muscles: ['GLUTES', 'CORE'],
    movement_pattern: 'LUNGE', category: 'STRENGTH', equipment: 'BODYWEIGHT', skill_level: 'BEGINNER',
    contraindications: ['KNEE_PAIN', 'ANKLE_INJURY'], default_sets: 3, default_reps: '10-12', default_rest_sec: 60
  },
  {
    id: 14, name: 'Romanian Deadlifts', primary_muscle: 'LEGS', secondary_muscles: ['GLUTES', 'HAMSTRINGS'],
    movement_pattern: 'HINGE', category: 'STRENGTH', equipment: 'DUMBBELLS', skill_level: 'INTERMEDIATE',
    contraindications: ['LOWER_BACK_PAIN'], default_sets: 3, default_reps: '8-10', default_rest_sec: 120
  },
  {
    id: 15, name: 'Leg Press', primary_muscle: 'LEGS', secondary_muscles: ['GLUTES'],
    movement_pattern: 'SQUAT', category: 'STRENGTH', equipment: 'MACHINES', skill_level: 'BEGINNER',
    contraindications: ['KNEE_PAIN'], default_sets: 3, default_reps: '10-15', default_rest_sec: 90
  },

  // Shoulder Exercises
  {
    id: 16, name: 'Overhead Press', primary_muscle: 'SHOULDERS', secondary_muscles: ['TRICEPS', 'CORE'],
    movement_pattern: 'PUSH', category: 'STRENGTH', equipment: 'BARBELL', skill_level: 'INTERMEDIATE',
    contraindications: ['SHOULDER_IMPINGEMENT', 'NECK_PAIN'], default_sets: 3, default_reps: '6-8', default_rest_sec: 120
  },
  {
    id: 17, name: 'Dumbbell Shoulder Press', primary_muscle: 'SHOULDERS', secondary_muscles: ['TRICEPS'],
    movement_pattern: 'PUSH', category: 'STRENGTH', equipment: 'DUMBBELLS', skill_level: 'BEGINNER',
    contraindications: ['SHOULDER_IMPINGEMENT'], default_sets: 3, default_reps: '8-10', default_rest_sec: 90
  },
  {
    id: 18, name: 'Lateral Raises', primary_muscle: 'SHOULDERS', secondary_muscles: [],
    movement_pattern: 'RAISE', category: 'STRENGTH', equipment: 'DUMBBELLS', skill_level: 'BEGINNER',
    contraindications: ['SHOULDER_IMPINGEMENT'], default_sets: 3, default_reps: '12-15', default_rest_sec: 60
  },
  {
    id: 19, name: 'Face Pulls', primary_muscle: 'SHOULDERS', secondary_muscles: ['RHOMBOIDS', 'REAR_DELTS'],
    movement_pattern: 'PULL', category: 'STRENGTH', equipment: 'RESISTANCE_BANDS', skill_level: 'BEGINNER',
    contraindications: [], default_sets: 3, default_reps: '15-20', default_rest_sec: 60
  },

  // Arms
  {
    id: 20, name: 'Barbell Curls', primary_muscle: 'BICEPS', secondary_muscles: [],
    movement_pattern: 'CURL', category: 'STRENGTH', equipment: 'BARBELL', skill_level: 'BEGINNER',
    contraindications: ['WRIST_PAIN'], default_sets: 3, default_reps: '8-12', default_rest_sec: 60
  },
  {
    id: 21, name: 'Tricep Dips', primary_muscle: 'TRICEPS', secondary_muscles: ['CHEST', 'SHOULDERS'],
    movement_pattern: 'PUSH', category: 'STRENGTH', equipment: 'BODYWEIGHT', skill_level: 'INTERMEDIATE',
    contraindications: ['SHOULDER_IMPINGEMENT', 'WRIST_PAIN'], default_sets: 3, default_reps: '6-10', default_rest_sec: 90
  },

  // Core
  {
    id: 22, name: 'Plank', primary_muscle: 'CORE', secondary_muscles: ['SHOULDERS'],
    movement_pattern: 'ISOMETRIC', category: 'CORE', equipment: 'BODYWEIGHT', skill_level: 'BEGINNER',
    contraindications: ['LOWER_BACK_PAIN'], default_sets: 3, default_reps: '30-60s', default_rest_sec: 60
  },
  {
    id: 23, name: 'Dead Bug', primary_muscle: 'CORE', secondary_muscles: [],
    movement_pattern: 'STABILIZATION', category: 'CORE', equipment: 'BODYWEIGHT', skill_level: 'BEGINNER',
    contraindications: [], default_sets: 3, default_reps: '8-10', default_rest_sec: 45
  },

  // Cardio
  {
    id: 24, name: 'Burpees', primary_muscle: 'FULL_BODY', secondary_muscles: ['CARDIOVASCULAR'],
    movement_pattern: 'COMPOUND', category: 'CARDIO', equipment: 'BODYWEIGHT', skill_level: 'INTERMEDIATE',
    contraindications: ['KNEE_PAIN', 'SHOULDER_IMPINGEMENT'], default_sets: 3, default_reps: '5-10', default_rest_sec: 90
  },
  {
    id: 25, name: 'Mountain Climbers', primary_muscle: 'CORE', secondary_muscles: ['CARDIOVASCULAR', 'SHOULDERS'],
    movement_pattern: 'DYNAMIC', category: 'CARDIO', equipment: 'BODYWEIGHT', skill_level: 'BEGINNER',
    contraindications: ['WRIST_PAIN'], default_sets: 3, default_reps: '20-30', default_rest_sec: 60
  }
]

const workoutTemplates = {
  PPL: {
    pattern: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs'],
    daysPerWeek: 6,
    description: 'Push/Pull/Legs split with high frequency',
    volumeDistribution: { 'CHEST': 0.25, 'BACK': 0.25, 'LEGS': 0.3, 'SHOULDERS': 0.15, 'ARMS': 0.05 }
  },
  UL_LL: {
    pattern: ['Upper', 'Lower', 'Upper', 'Lower'],
    daysPerWeek: 4,
    description: 'Upper/Lower split with balanced frequency',
    volumeDistribution: { 'CHEST': 0.2, 'BACK': 0.2, 'LEGS': 0.35, 'SHOULDERS': 0.15, 'ARMS': 0.1 }
  },
  FULL_BODY: {
    pattern: ['Full Body', 'Full Body', 'Full Body'],
    daysPerWeek: 3,
    description: 'Full body sessions with compound focus',
    volumeDistribution: { 'CHEST': 0.2, 'BACK': 0.2, 'LEGS': 0.4, 'SHOULDERS': 0.1, 'ARMS': 0.05, 'CORE': 0.05 }
  }
}

export class EnhancedPlanGenerator {
  private engine: HybridPlanEngine

  constructor() {
    this.engine = new HybridPlanEngine()
  }

  async generateEnhancedPlan(request: EnhancedGeneratePlanRequest): Promise<EnhancedGeneratedPlan> {
    const { weeks, userId, userProfile, historicalData, preferences } = request

    // 1. Select template using multi-armed bandit
    const selectedTemplate = this.engine.selectTemplate(userId, historicalData)
    
    // 2. Filter exercises by constraints
    const constraints: UserConstraints = {
      injuries: userProfile.constraints?.injuries || [],
      equipment: userProfile.constraints?.equipment || ['BODYWEIGHT'],
      dislikes: userProfile.dislikes || []
    }
    
    const availableExercises = filterExercisesByConstraints(enhancedExerciseLibrary, constraints)
    
    // 3. Score exercises using hybrid engine
    const scoredExercises = this.engine.scoreExercises(
      availableExercises,
      userProfile,
      constraints,
      historicalData
    )

    // 4. Generate weekly plan with progressive overload
    const template = workoutTemplates[selectedTemplate]
    const weeklyPlan: PlanDay[][] = []
    const volumeProgression: number[] = []
    const deloadWeeks = [4, 8, 12].filter(week => week <= weeks)

    for (let week = 1; week <= weeks; week++) {
      const isDeloadWeek = deloadWeeks.includes(week)
      const weekPlan: PlanDay[] = []
      let weeklyVolume = 0

      // Generate days based on template
      const daysInWeek = Math.min(template.daysPerWeek, userProfile.days_per_week || 4)
      
      for (let day = 0; day < daysInWeek; day++) {
        const dayLabel = template.pattern[day % template.pattern.length]
        const dayDate = new Date(request.startDate)
        dayDate.setDate(dayDate.getDate() + (week - 1) * 7 + day)

        // Select exercises for this day
        const dayExercises = this.selectExercisesForDay(
          scoredExercises,
          dayLabel,
          userProfile,
          isDeloadWeek,
          week,
          preferences
        )

        // Calculate volume for this day
        const dayVolume = dayExercises.reduce((vol, ex) => vol + (ex.sets * 10), 0) // Simplified volume calc
        weeklyVolume += dayVolume

        weekPlan.push({
          date: dayDate.toISOString().split('T')[0],
          label: dayLabel,
          deload: isDeloadWeek,
          exercises: dayExercises
        })
      }

      volumeProgression.push(weeklyVolume)
      weeklyPlan.push(weekPlan)
    }

    // 5. Calculate plan metrics
    const confidence = this.calculatePlanConfidence(scoredExercises, userProfile)
    const expectedAdherence = this.predictAdherence(userProfile, selectedTemplate, historicalData)
    const balanceScore = this.calculateBalanceScore(weeklyPlan, template.volumeDistribution)

    // 6. Generate comprehensive rationale
    const rationale = this.generateComprehensiveRationale(
      selectedTemplate,
      userProfile,
      constraints,
      confidence,
      expectedAdherence,
      balanceScore
    )

    return {
      planId: crypto.randomUUID(),
      weeks: weeklyPlan,
      template: selectedTemplate,
      rationale,
      confidence,
      expectedAdherence,
      volumeProgression,
      deloadWeeks,
      balanceScore
    }
  }

  private selectExercisesForDay(
    scoredExercises: any[],
    dayType: string,
    userProfile: any,
    isDeloadWeek: boolean,
    weekNumber: number,
    preferences?: any
  ): any[] {
    const muscleGroupMapping = {
      'Push': ['CHEST', 'SHOULDERS', 'TRICEPS'],
      'Pull': ['BACK', 'BICEPS', 'RHOMBOIDS'],
      'Legs': ['LEGS', 'GLUTES', 'HAMSTRINGS'],
      'Upper': ['CHEST', 'BACK', 'SHOULDERS', 'ARMS', 'BICEPS', 'TRICEPS'],
      'Lower': ['LEGS', 'GLUTES', 'HAMSTRINGS'],
      'Full Body': ['CHEST', 'BACK', 'LEGS', 'SHOULDERS', 'CORE']
    }

    const targetMuscles = muscleGroupMapping[dayType as keyof typeof muscleGroupMapping] || []
    
    // Filter for relevant exercises
    const relevantExercises = scoredExercises.filter(ex => 
      targetMuscles.includes(ex.exerciseId) || // Assuming we have the full exercise data
      targetMuscles.some(muscle => ex.rationale.includes(muscle.toLowerCase()))
    )

    // Sort by score and select appropriate number
    const sortedExercises = relevantExercises.sort((a, b) => b.score - a.score)
    
    // Determine exercise count based on experience and session duration
    let exerciseCount = 4
    if (userProfile.experience === 'BEGINNER') exerciseCount = 3
    else if (userProfile.experience === 'ADVANCED' && userProfile.minutes_per_day > 60) exerciseCount = 6

    const selectedExercises = sortedExercises.slice(0, exerciseCount)

    // Apply progressive overload and deload logic
    return selectedExercises.map(ex => {
      const baseExercise = enhancedExerciseLibrary.find(e => e.id === ex.exerciseId)!
      
      let sets = baseExercise.default_sets
      let reps = baseExercise.default_reps
      let targetRPE = 7

      if (isDeloadWeek) {
        sets = Math.max(2, Math.floor(sets * 0.7))
        targetRPE = 6
      } else {
        // Progressive overload
        const progressionFactor = Math.floor((weekNumber - 1) / 4)
        sets = Math.min(6, sets + progressionFactor)
        targetRPE = Math.min(9, 7 + progressionFactor * 0.5)
        
        // Adjust reps based on progression
        if (weekNumber > 4 && reps.includes('6-8')) {
          reps = '7-9'
        } else if (weekNumber > 8 && reps.includes('7-9')) {
          reps = '8-10'
        }
      }

      return {
        id: ex.exerciseId,
        name: baseExercise.name,
        sets,
        reps,
        target_rpe: targetRPE,
        rest_sec: baseExercise.default_rest_sec,
        tempo: '2-0-2',
        rationale: ex.rationale
      }
    })
  }

  private calculatePlanConfidence(scoredExercises: any[], userProfile: UserProfile): number {
    const avgScore = scoredExercises.reduce((sum, ex) => sum + ex.score, 0) / scoredExercises.length
    const constraintCount = (userProfile.constraints?.injuries?.length || 0) + 
                           (userProfile.dislikes?.length || 0)
    
    // Higher confidence with higher scores and fewer constraints
    return Math.max(0.5, Math.min(1.0, avgScore - (constraintCount * 0.05)))
  }

  private predictAdherence(userProfile: UserProfile, template: string, historicalData?: any): number {
    let baseAdherence = 0.75

    // Experience factor
    const experienceBonus = {
      'BEGINNER': 0.0,
      'INTERMEDIATE': 0.05,
      'ADVANCED': 0.1
    }
    baseAdherence += experienceBonus[userProfile.experience] || 0

    // Schedule compatibility
    const templateDays = workoutTemplates[template as keyof typeof workoutTemplates].daysPerWeek
    if (templateDays <= userProfile.days_per_week) {
      baseAdherence += 0.1
    } else {
      baseAdherence -= 0.2
    }

    // Historical data bonus
    if (historicalData?.averageAdherence) {
      baseAdherence = (baseAdherence + historicalData.averageAdherence) / 2
    }

    return Math.max(0.4, Math.min(0.95, baseAdherence))
  }

  private calculateBalanceScore(weeklyPlan: PlanDay[][], volumeDistribution: any): number {
    // Calculate actual volume distribution and compare to target
    const actualDistribution: Record<string, number> = {}
    let totalVolume = 0

    weeklyPlan.flat().forEach(day => {
      day.exercises.forEach(ex => {
        const exercise = enhancedExerciseLibrary.find(e => e.id === ex.id)
        if (exercise) {
          const muscle = exercise.primary_muscle
          const volume = ex.sets * 10 // Simplified volume calculation
          actualDistribution[muscle] = (actualDistribution[muscle] || 0) + volume
          totalVolume += volume
        }
      })
    })

    // Normalize and compare to target
    let balanceScore = 1.0
    Object.entries(volumeDistribution).forEach(([muscle, targetRatio]) => {
      const actualRatio = (actualDistribution[muscle] || 0) / totalVolume
      const difference = Math.abs(actualRatio - (targetRatio as number))
      balanceScore -= difference * 0.5
    })

    return Math.max(0.0, Math.min(1.0, balanceScore))
  }

  private generateComprehensiveRationale(
    template: string,
    userProfile: UserProfile,
    constraints: UserConstraints,
    confidence: number,
    expectedAdherence: number,
    balanceScore: number
  ): string {
    const reasons = []

    reasons.push(`Selected ${template} template via multi-armed bandit optimization`)
    
    if (userProfile.goal) {
      reasons.push(`optimized for ${userProfile.goal.toLowerCase().replace('_', ' ')} goals`)
    }

    if (userProfile.experience) {
      reasons.push(`calibrated for ${userProfile.experience.toLowerCase()} experience level`)
    }

    if (constraints.injuries.length > 0) {
      reasons.push(`adapted around ${constraints.injuries.length} injury constraint(s)`)
    }

    if (confidence > 0.8) {
      reasons.push(`high confidence match (${Math.round(confidence * 100)}%)`)
    }

    if (expectedAdherence > 0.8) {
      reasons.push(`predicted ${Math.round(expectedAdherence * 100)}% adherence rate`)
    }

    if (balanceScore > 0.8) {
      reasons.push(`excellent muscle group balance (${Math.round(balanceScore * 100)}%)`)
    }

    return reasons.join(', ')
  }

  // Update bandit with actual performance
  updateBanditPerformance(
    template: 'PPL' | 'UL_LL' | 'FULL_BODY',
    adherenceRate: number,
    progressScore: number,
    satisfactionRating: number
  ) {
    const reward = this.engine.calculateReward(adherenceRate, progressScore, satisfactionRating)
    this.engine.updateBanditArm(template, reward)
  }

  getBanditInsights() {
    return this.engine.getBanditStats()
  }
}

export const enhancedPlanGenerator = new EnhancedPlanGenerator()