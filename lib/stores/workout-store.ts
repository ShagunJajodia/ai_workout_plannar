import { create } from 'zustand'

interface Exercise {
  id: number
  name: string
  primary_muscle: string
  sets: number
  reps: string
  target_rpe: number
  rest_sec: number
  completed?: boolean
  completedSets?: Array<{
    reps: number
    weight: number
    rpe: number
  }>
}

interface WorkoutDay {
  id: string
  date: string
  label: string
  exercises: Exercise[]
  completed?: boolean
}

interface WorkoutPlan {
  id: string
  weeks: WorkoutDay[][]
  currentWeek: number
  template: 'PPL' | 'UL_LL' | 'FULL_BODY'
  rationale?: string
}

interface WorkoutState {
  currentPlan: WorkoutPlan | null
  currentWorkout: WorkoutDay | null
  streak: number
  totalWorkouts: number
  setPlan: (plan: WorkoutPlan) => void
  setCurrentWorkout: (workout: WorkoutDay | null) => void
  completeSet: (exerciseId: number, setIndex: number, reps: number, weight: number, rpe: number) => void
  completeWorkout: () => void
  updateStreak: (streak: number) => void
}

export const useWorkoutStore = create<WorkoutState>((set, get) => ({
  currentPlan: null,
  currentWorkout: null,
  streak: 0,
  totalWorkouts: 0,
  setPlan: (plan) => set({ currentPlan: plan }),
  setCurrentWorkout: (workout) => set({ currentWorkout: workout }),
  completeSet: (exerciseId, setIndex, reps, weight, rpe) => {
    const { currentWorkout } = get()
    if (!currentWorkout) return

    const updatedWorkout = {
      ...currentWorkout,
      exercises: currentWorkout.exercises.map(ex => 
        ex.id === exerciseId 
          ? {
              ...ex,
              completedSets: [
                ...(ex.completedSets || []),
                { reps, weight, rpe }
              ]
            }
          : ex
      )
    }
    set({ currentWorkout: updatedWorkout })
  },
  completeWorkout: () => {
    const { currentWorkout, totalWorkouts, streak } = get()
    if (!currentWorkout) return

    set({ 
      currentWorkout: null,
      totalWorkouts: totalWorkouts + 1,
      streak: streak + 1
    })
  },
  updateStreak: (streak) => set({ streak }),
}))