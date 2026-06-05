'use client';

import { useState } from 'react';

export default function Home() {
  const [activeFormTab, setActiveFormTab] = useState<'register' | 'login'>('register');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [admissionForm, setAdmissionForm] = useState({
    studentName: '',
    email: '',
    mobile: '',
    otp: '',
    state: '',
    city: '',
    program: '',
    course: '',
    consent: false,
  });
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);

  const [smtpForm, setSmtpForm] = useState({
    host: '',
    port: '587',
    username: '',
    password: '',
    from_email: '',
  });

  const loadSmtpConfig = async () => {
    try {
      const res = await fetch('/api/smtp');
      const data = await res.json();
      if (data.success && data.data) {
        setSmtpForm({
          host: data.data.host || '',
          port: data.data.port?.toString() || '587',
          username: data.data.username || '',
          password: data.data.password || '',
          from_email: data.data.from_email || '',
        });
      }
    } catch (err) {
      console.error('Failed to load SMTP config:', err);
    }
  };

  const handleSendOTP = async () => {
    if (!admissionForm.email) {
      setMessage('Please enter email first');
      return;
    }
    
    setIsLoading(true);
    setMessage('');
    
    try {
      const res = await fetch('/api/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: admissionForm.email }),
      });
      
      const data = await res.json();
      if (data.success) {
        setOtpSent(true);
        setMessage('OTP sent successfully to your email!');
      } else {
        setMessage(`Error: ${data.error}`);
      }
    } catch (err) {
      setMessage('Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!admissionForm.otp) {
      setMessage('Please enter OTP');
      return;
    }
    
    setIsLoading(true);
    setMessage('');
    
    try {
      const res = await fetch('/api/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: admissionForm.email, otp: admissionForm.otp }),
      });
      
      const data = await res.json();
      if (data.success) {
        setOtpVerified(true);
        setMessage('OTP verified successfully!');
      } else {
        setMessage(`Error: ${data.error}`);
      }
    } catch (err) {
      setMessage('Failed to verify OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdmissionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!otpVerified) {
      setMessage('Please verify OTP first');
      return;
    }
    
    setIsLoading(true);
    setMessage('');

    try {
      const res = await fetch('/api/admissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: admissionForm.studentName,
          email: admissionForm.email,
          course: admissionForm.course || admissionForm.program,
          message: '',
        }),
      });

      const data = await res.json();
      if (data.success) {
        setMessage('Admission request submitted successfully! Confirmation email sent!');
        setAdmissionForm({
          studentName: '',
          email: '',
          mobile: '',
          otp: '',
          state: '',
          city: '',
          program: '',
          course: '',
          consent: false,
        });
        setOtpSent(false);
        setOtpVerified(false);
      } else {
        setMessage(`Error: ${data.error}`);
      }
    } catch (err) {
      setMessage('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSmtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    try {
      const res = await fetch('/api/smtp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(smtpForm),
      });

      const data = await res.json();
      if (data.success) {
        setMessage('SMTP configuration saved successfully!');
      } else {
        setMessage(`Error: ${data.error}`);
      }
    } catch (err) {
      setMessage('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#D40000] relative overflow-hidden">
      {/* Background overlay/effect */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-black/30 to-transparent"></div>
      </div>

      <div className="relative z-10 min-h-screen grid lg:grid-cols-2 gap-0">
        {/* Left Section - Branding */}
        <div className="flex flex-col justify-center p-12 lg:p-20 text-white">
          <div className="flex items-center gap-6 mb-16">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-[#D40000] font-bold text-3xl">
              JGI
            </div>
            <div>
              <h2 className="text-2xl font-bold">ARKA JAIN</h2>
              <h3 className="text-3xl font-black">University</h3>
              <p className="text-sm">Jharkhand</p>
            </div>
            <div className="ml-8 text-right">
              <p className="text-sm">NAAC</p>
              <p className="text-2xl font-bold">GRADE <span className="text-4xl">A</span></p>
            </div>
          </div>

          <div className="mt-8">
            <p className="text-xl uppercase tracking-wider mb-2">ONE OF THE</p>
            <h1 className="text-6xl lg:text-7xl font-black leading-tight mb-4">
              LEADING<br />PRIVATE<br />UNIVERSITIES
            </h1>
            <p className="text-xl uppercase tracking-wider mb-8">OF EAST INDIA</p>
            
            <button className="px-8 py-3 bg-white text-[#D40000] font-bold text-xl hover:bg-gray-100 transition-colors">
              APPLY NOW
            </button>
          </div>
        </div>

        {/* Right Section - Form */}
        <div className="flex items-center justify-center p-8 lg:p-12">
          <div className="w-full max-w-md bg-white rounded-t-lg shadow-2xl">
            {/* Form Header */}
            <div className="bg-[#D40000] text-white p-4 rounded-t-lg">
              <h3 className="text-center font-semibold">APPLY FOR ARKA JAIN UNIVERSITY (SESSION 2026-27)</h3>
              <p className="text-center text-sm mt-1">ADMISSION OPEN 2026-27</p>
            </div>

            {/* Form Tabs */}
            <div className="flex border-b border-gray-200">
              <button
                onClick={() => setActiveFormTab('register')}
                className={`flex-1 py-3 font-semibold ${activeFormTab === 'register' ? 'bg-white text-black border-b-2 border-[#D40000]' : 'bg-gray-50 text-gray-600'}`}
              >
                Register
              </button>
              <button
                onClick={() => setActiveFormTab('login')}
                className={`flex-1 py-3 font-semibold ${activeFormTab === 'login' ? 'bg-white text-black border-b-2 border-[#D40000]' : 'bg-gray-50 text-gray-600'}`}
              >
                Login
              </button>
            </div>

            {/* Register Form */}
            {activeFormTab === 'register' && (
              <form onSubmit={handleAdmissionSubmit} className="p-6 space-y-4">
                {message && (
                  <div className={`p-3 rounded text-center ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {message}
                  </div>
                )}

                <div>
                <label className="block text-sm font-medium text-gray-800 mb-1">Enter Student Name *</label>
                <input
                  type="text"
                  required
                  value={admissionForm.studentName}
                  onChange={(e) => setAdmissionForm({ ...admissionForm, studentName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-400 rounded bg-white text-gray-900 placeholder-gray-600 focus:outline-none focus:border-[#D40000] focus:ring-1 focus:ring-[#D40000]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-800 mb-1">Enter Student Email Address *</label>
                <input
                  type="email"
                  required
                  value={admissionForm.email}
                  onChange={(e) => setAdmissionForm({ ...admissionForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-400 rounded bg-white text-gray-900 placeholder-gray-600 focus:outline-none focus:border-[#D40000] focus:ring-1 focus:ring-[#D40000]"
                />
              </div>

              <div className="flex gap-2">
                <div className="w-24">
                  <label className="block text-sm font-medium text-gray-800 mb-1"></label>
                  <input
                    type="text"
                    value="+91"
                    disabled
                    className="w-full px-3 py-2 border border-gray-400 rounded bg-gray-100 text-gray-900 text-center"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-800 mb-1">Enter Student Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={admissionForm.mobile}
                    onChange={(e) => setAdmissionForm({ ...admissionForm, mobile: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-400 rounded bg-white text-gray-900 placeholder-gray-600 focus:outline-none focus:border-[#D40000] focus:ring-1 focus:ring-[#D40000]"
                    placeholder="Enter Student Mobile Number"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-800 mb-1">Enter OTP</label>
                  <input
                    type="text"
                    value={admissionForm.otp}
                    onChange={(e) => setAdmissionForm({ ...admissionForm, otp: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-400 rounded bg-white text-gray-900 placeholder-gray-600 focus:outline-none focus:border-[#D40000] focus:ring-1 focus:ring-[#D40000]"
                  />
                </div>
                <div className="flex flex-col justify-end gap-1">
                  {!otpSent ? (
                    <button
                      type="button"
                      onClick={handleSendOTP}
                      disabled={isLoading}
                      className="px-4 py-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                    >
                      Send OTP
                    </button>
                  ) : !otpVerified ? (
                    <button
                      type="button"
                      onClick={handleVerifyOTP}
                      disabled={isLoading}
                      className="px-4 py-2 bg-green-600 text-white rounded font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
                    >
                      Verify OTP
                    </button>
                  ) : (
                    <span className="px-4 py-2 text-green-700 font-medium">✓ Verified</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-800 mb-1">Select State *</label>
                  <select
                    required
                    value={admissionForm.state}
                    onChange={(e) => setAdmissionForm({ ...admissionForm, state: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-400 rounded bg-white text-gray-900 focus:outline-none focus:border-[#D40000] focus:ring-1 focus:ring-[#D40000]"
                  >
                    <option value="">Select State</option>
                    <option value="Jharkhand">Jharkhand</option>
                    <option value="Bihar">Bihar</option>
                    <option value="West Bengal">West Bengal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-800 mb-1">Select City *</label>
                  <select
                    required
                    value={admissionForm.city}
                    onChange={(e) => setAdmissionForm({ ...admissionForm, city: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-400 rounded bg-white text-gray-900 focus:outline-none focus:border-[#D40000] focus:ring-1 focus:ring-[#D40000]"
                  >
                    <option value="">Select City</option>
                    <option value="Ranchi">Ranchi</option>
                    <option value="Jamshedpur">Jamshedpur</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-800 mb-1">Program Applying For *</label>
                  <select
                    required
                    value={admissionForm.program}
                    onChange={(e) => setAdmissionForm({ ...admissionForm, program: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-400 rounded bg-white text-gray-900 focus:outline-none focus:border-[#D40000] focus:ring-1 focus:ring-[#D40000]"
                  >
                    <option value="">Select Program</option>
                    <option value="B.Tech">B.Tech</option>
                    <option value="MBA">MBA</option>
                    <option value="BBA">BBA</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-800 mb-1">Course Applying For *</label>
                  <select
                    required
                    value={admissionForm.course}
                    onChange={(e) => setAdmissionForm({ ...admissionForm, course: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-400 rounded bg-white text-gray-900 focus:outline-none focus:border-[#D40000] focus:ring-1 focus:ring-[#D40000]"
                  >
                    <option value="">Select Course</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Mechanical">Mechanical</option>
                  </select>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  id="consent"
                  checked={admissionForm.consent}
                  onChange={(e) => setAdmissionForm({ ...admissionForm, consent: e.target.checked })}
                  className="mt-1 w-4 h-4 text-[#D40000]"
                />
                <label htmlFor="consent" className="text-sm text-gray-800">
                  I authorise Arka Jain University & its representatives to contact me with updates and notifications via Email/SMS/WhatsApp/Call. This will override DND/DNC. *
                </label>
              </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#D40000] text-white py-3 font-semibold rounded hover:bg-[#b30000] transition-colors disabled:opacity-50"
                >
                  {isLoading ? 'REGISTERING...' : 'REGISTER'}
                </button>
              </form>
            )}

            {/* Login Form */}
            {activeFormTab === 'login' && (
              <form className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-800 mb-1">Enter Email / Mobile</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-400 rounded bg-white text-gray-900 placeholder-gray-600 focus:outline-none focus:border-[#D40000] focus:ring-1 focus:ring-[#D40000]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-800 mb-1">Enter Password</label>
                  <input
                    type="password"
                    className="w-full px-3 py-2 border border-gray-400 rounded bg-white text-gray-900 placeholder-gray-600 focus:outline-none focus:border-[#D40000] focus:ring-1 focus:ring-[#D40000]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-[#D40000] text-white py-3 font-semibold rounded hover:bg-[#b30000] transition-colors"
                >
                  LOGIN
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Banner */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-white/20 backdrop-blur text-white px-6 py-2">
        <span className="font-semibold">International Admissions Open 2026</span>
        <a href="#" className="ml-2 font-bold underline">Click here to Apply</a>
      </div>
    </div>
  );
}
