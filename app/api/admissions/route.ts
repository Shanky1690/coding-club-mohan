import { NextRequest, NextResponse } from 'next/server';
import { query, initDatabase } from '@/lib/db';
import nodemailer from 'nodemailer';

export async function POST(request: NextRequest) {
  try {
    await initDatabase();
    const body = await request.json();
    const { name, email, course, message } = body;

    // Check if OTP is verified for this email
    const otpResult = await query(
      'SELECT * FROM otp_codes WHERE email = $1 AND verified = TRUE ORDER BY id DESC LIMIT 1',
      [email]
    );

    if (otpResult.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Please verify OTP first' }, { status: 400 });
    }

    const result = await query(
      'INSERT INTO admissions (name, email, course, message) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, email, course, message]
    );

    // Get SMTP config from env vars or database
    let config = {
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT || '587'),
      username: process.env.EMAIL_USER,
      password: process.env.EMAIL_PASS,
      from_email: process.env.EMAIL_USER,
    };

    // If env vars not set, check database
    if (!config.host || !config.username || !config.password) {
      const smtpResult = await query('SELECT * FROM smtp_config ORDER BY id DESC LIMIT 1');
      if (smtpResult.rows.length > 0) {
        config = smtpResult.rows[0];
      }
    }

    if (config.host && config.username && config.password) {
      const transporter = nodemailer.createTransport({
        host: config.host,
        port: config.port,
        secure: config.port === 465,
        auth: {
          user: config.username,
          pass: config.password,
        },
      });

      await transporter.sendMail({
        from: config.from_email,
        to: email,
        subject: 'Admission Request Received',
        text: `Dear ${name},\n\nThank you for your admission request for ${course}. We will get back to you soon.\n\n${message ? `Your message: ${message}` : ''}`,
      });
    }

    return NextResponse.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}
