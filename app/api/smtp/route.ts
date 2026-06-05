import { NextRequest, NextResponse } from 'next/server';
import { query, initDatabase } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    await initDatabase();
    const body = await request.json();
    const { host, port, username, password, from_email } = body;

    const result = await query(
      'INSERT INTO smtp_config (host, port, username, password, from_email) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [host, parseInt(port), username, password, from_email]
    );

    return NextResponse.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}

export async function GET() {
  try {
    await initDatabase();
    const result = await query('SELECT * FROM smtp_config ORDER BY id DESC LIMIT 1');
    return NextResponse.json({ success: true, data: result.rows[0] || null });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}
