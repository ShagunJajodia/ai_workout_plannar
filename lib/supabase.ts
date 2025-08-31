import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://svslxjaulfmhoeepefdb.supabase.co"
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN2c2x4amF1bGZtaG9lZXBlZmRiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY2MzU1NzcsImV4cCI6MjA3MjIxMTU3N30.1FfsG-np_oFNbO6Vf5ayETHCbHH8M3F9vEgNgeGy57I"

export const supabase = createClient(supabaseUrl, supabaseAnonKey)


export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string
          role: 'USER' | 'COACH' | 'ADMIN'
          created_at: string
        }
        Insert: {
          id?: string
          email: string
          name: string
          role?: 'USER' | 'COACH' | 'ADMIN'
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          role?: 'USER' | 'COACH' | 'ADMIN'
          created_at?: string
        }
      }
      profiles: {
        Row: {
          user_id: string
          age: number | null
          sex: 'MALE' | 'FEMALE' | 'OTHER' | null
          height_cm: number | null
          weight_kg: number | null
          goal: 'FAT_LOSS' | 'MUSCLE_GAIN' | 'STRENGTH' | 'GENERAL_FITNESS' | 'ENDURANCE' | null
          experience: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | null
          days_per_week: number | null
          minutes_per_day: number | null
          split_preference: 'PPL' | 'UL_LL' | 'FULL_BODY' | null
          constraints: any | null
          equipment: any | null
          dislikes: any | null
          updated_at: string
        }
        Insert: {
          user_id: string
          age?: number | null
          sex?: 'MALE' | 'FEMALE' | 'OTHER' | null
          height_cm?: number | null
          weight_kg?: number | null
          goal?: 'FAT_LOSS' | 'MUSCLE_GAIN' | 'STRENGTH' | 'GENERAL_FITNESS' | 'ENDURANCE' | null
          experience?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | null
          days_per_week?: number | null
          minutes_per_day?: number | null
          split_preference?: 'PPL' | 'UL_LL' | 'FULL_BODY' | null
          constraints?: any | null
          equipment?: any | null
          dislikes?: any | null
          updated_at?: string
        }
        Update: {
          user_id?: string
          age?: number | null
          sex?: 'MALE' | 'FEMALE' | 'OTHER' | null
          height_cm?: number | null
          weight_kg?: number | null
          goal?: 'FAT_LOSS' | 'MUSCLE_GAIN' | 'STRENGTH' | 'GENERAL_FITNESS' | 'ENDURANCE' | null
          experience?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | null
          days_per_week?: number | null
          minutes_per_day?: number | null
          split_preference?: 'PPL' | 'UL_LL' | 'FULL_BODY' | null
          constraints?: any | null
          equipment?: any | null
          dislikes?: any | null
          updated_at?: string
        }
      }
      exercises: {
        Row: {
          id: number
          name: string
          primary_muscle: string
          secondary_muscles: any | null
          movement_pattern: string
          category: 'STRENGTH' | 'CARDIO' | 'CORE' | 'MOBILITY'
          equipment: string
          skill_level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'
          contraindications: any | null
          default_sets: number
          default_reps: string
          default_rest_sec: number
          created_by: string | null
          version: number
          active: boolean
          created_at: string
        }
        Insert: {
          id?: number
          name: string
          primary_muscle: string
          secondary_muscles?: any | null
          movement_pattern: string
          category: 'STRENGTH' | 'CARDIO' | 'CORE' | 'MOBILITY'
          equipment: string
          skill_level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'
          contraindications?: any | null
          default_sets: number
          default_reps: string
          default_rest_sec: number
          created_by?: string | null
          version?: number
          active?: boolean
          created_at?: string
        }
        Update: {
          id?: number
          name?: string
          primary_muscle?: string
          secondary_muscles?: any | null
          movement_pattern?: string
          category?: 'STRENGTH' | 'CARDIO' | 'CORE' | 'MOBILITY'
          equipment?: string
          skill_level?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'
          contraindications?: any | null
          default_sets?: number
          default_reps?: string
          default_rest_sec?: number
          created_by?: string | null
          version?: number
          active?: boolean
          created_at?: string
        }
      }
      plans: {
        Row: {
          id: string
          user_id: string
          weeks: number
          template: 'PPL' | 'UL_LL' | 'FULL_BODY'
          start_date: string
          metadata: any | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          weeks: number
          template: 'PPL' | 'UL_LL' | 'FULL_BODY'
          start_date: string
          metadata?: any | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          weeks?: number
          template?: 'PPL' | 'UL_LL' | 'FULL_BODY'
          start_date?: string
          metadata?: any | null
          created_at?: string
        }
      }
    }
  }
}