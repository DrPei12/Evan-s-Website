import { NextResponse } from 'next/server'
import { getKnowledgeConsoleData } from '@/lib/knowledge'

export async function GET() {
  try {
    const data = getKnowledgeConsoleData()
    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('Error fetching knowledge index:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve knowledge index' },
      { status: 500 }
    )
  }
}
