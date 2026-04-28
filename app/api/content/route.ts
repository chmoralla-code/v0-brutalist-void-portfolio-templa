import { NextRequest, NextResponse } from 'next/server';
import * as fs from 'fs';
import * as path from 'path';

const CONTENT_FILE = path.join(process.cwd(), 'content.json');

export async function GET() {
  try {
    const content = fs.readFileSync(CONTENT_FILE, 'utf-8');
    return NextResponse.json(JSON.parse(content));
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to read content' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate that it's an object
    if (typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json(
        { error: 'Invalid content format' },
        { status: 400 }
      );
    }
    
    fs.writeFileSync(CONTENT_FILE, JSON.stringify(body, null, 2));
    return NextResponse.json({ success: true, message: 'Content updated successfully' });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update content' },
      { status: 500 }
    );
  }
}
