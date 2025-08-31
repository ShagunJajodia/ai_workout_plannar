import { NextRequest, NextResponse } from 'next/server'
import { enhancedPlanGenerator } from '@/lib/ai/enhanced-plan-generator'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { weeks, templateCandidates, startDate, userId, userProfile, historicalData, preferences } = body

    // Validate input
    if (!userId || !userProfile) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Generate enhanced plan
    const plan = await enhancedPlanGenerator.generateEnhancedPlan({
      weeks: weeks || 12,
      templateCandidates: templateCandidates || ['PPL', 'UL_LL', 'FULL_BODY'],
      startDate: startDate || new Date().toISOString().split('T')[0],
      userId,
      userProfile,
      historicalData,
      preferences
    })

    return NextResponse.json(plan)
  } catch (error) {
    console.error('Plan generation error:', error)
    return NextResponse.json({ error: 'Failed to generate plan' }, { status: 500 })
  }
}