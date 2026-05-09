import { NextResponse } from 'next/server';

import { getProjectSummaries } from '@/lib/projects';

export async function GET() {
  return NextResponse.json({ projects: getProjectSummaries() });
}
