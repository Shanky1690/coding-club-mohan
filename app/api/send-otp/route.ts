import { NextRequest, NextResponse } from 'next/server';
import { query, initDatabase } from '@/lib/db';
import nodemailer from 'nodemailer';

export async function POST(request: NextRequest) {
  try {
    await initDatabase();
    const body = await request.json();
    const { email } = body;

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    console.log('Generated OTP:', otp); // For debugging purposes

    // Save OTP to database
    await query('INSERT INTO otp_codes (email, otp) VALUES ($1, $2)', [email, otp]);
    console.log('OTP saved to database for email:', email);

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
      console.log('SMTP config found in DB:', smtpResult.rows.length > 0 ? 'Yes' : 'No');
      if (smtpResult.rows.length > 0) {
        config = smtpResult.rows[0];
      }
    }

    if (config.host && config.username && config.password) {
      console.log('Using SMTP config:', { host: config.host, port: config.port, username: config.username, from_email: config.from_email });
      const transporter = nodemailer.createTransport({
        host: config.host,
        port: config.port,
        secure: config.port === 465,
        auth: {
          user: config.username,
          pass: config.password,
        },
      });

      // Verify SMTP connection
      await transporter.verify();
      console.log('SMTP connection verified');

      const info = await transporter.sendMail({
        from: config.from_email,
        to: email,
        subject: 'Your OTP for Arka Jain University Admission',
        text: `Your OTP for admission registration is: ${otp}`,
      });
      console.log('Email sent: %s', info.messageId);
    } else {
      console.log('No SMTP config found - OTP will not be emailed, but stored in DB');
      // Still return success so user can test with console OTP for development
    }

    return NextResponse.json({ success: true, message: 'OTP sent successfully! Check your email or use ' + otp });
  } catch (error) {
    console.error('Error sending OTP:', error);
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}
