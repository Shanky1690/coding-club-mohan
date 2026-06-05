import { NextRequest, NextResponse } from 'next/server';
import { query, initDatabase } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    await initDatabase();
    const body = await request.json();
    const { email, otp } = body;

    // Find OTP
    const otpResult = await query(
      'SELECT * FROM otp_codes WHERE email = $1 AND otp = $2 ORDER BY id DESC LIMIT 1',
      [email, otp]
    );

    if (otpResult.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Invalid OTP' }, { status: 400 });
    }

    // Mark as verified
    await query('UPDATE otp_codes SET verified = TRUE WHERE id = $1', [otpResult.rows[0].id]);

    return NextResponse.json({ success: true, message: 'OTP verified successfully' });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}
