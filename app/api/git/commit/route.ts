import { NextRequest, NextResponse } from 'next/server';
import { commitChanges, pushChanges, getGitStatus } from '@/lib/git';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, push } = body;
    
    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Commit message is required' },
        { status: 400 }
      );
    }
    
    const commitResult = await commitChanges(message);
    
    if (!commitResult.success) {
      return NextResponse.json(commitResult, { status: 400 });
    }
    
    let pushResult = { success: true, message: 'Push skipped' };
    if (push) {
      pushResult = await pushChanges();
    }
    
    return NextResponse.json({
      success: true,
      commit: commitResult,
      push: pushResult,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to process git operation', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const status = await getGitStatus();
    return NextResponse.json(status);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to get git status' },
      { status: 500 }
    );
  }
}
