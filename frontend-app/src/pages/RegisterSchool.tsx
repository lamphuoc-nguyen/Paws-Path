import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe } from 'lucide-react';

export default function RegisterSchool() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    schoolName: '',
    schoolEmail: '',
    password: '',
    confirmPassword: '',
    schoolAddress: '',
    contactPerson: '',
    phoneNumber: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validation
    if (!formData.schoolName || !formData.schoolEmail || !formData.password || 
        !formData.confirmPassword || !formData.schoolAddress || !formData.contactPerson || 
        !formData.phoneNumber) {
      setError('Please fill in all fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    setLoading(true);
    try {
      // TODO: Replace with actual API call
      const response = await fetch('/api/auth/register-school', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schoolName: formData.schoolName,
          schoolEmail: formData.schoolEmail,
          password: formData.password,
          schoolAddress: formData.schoolAddress,
          contactPerson: formData.contactPerson,
          phoneNumber: formData.phoneNumber,
          role: 'school'
        })
      });

      if (response.ok) {
        setSuccess('School account created successfully! Redirecting to login...');
        setTimeout(() => navigate('/login'), 2000);
      } else {
        const data = await response.json();
        setError(data.message || 'Registration failed');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-600 flex items-center justify-center p-4">
      {/* Top Navigation */}
      <div className="absolute top-0 left-0 right-0 px-8 py-4 flex justify-between items-center bg-blue-950 bg-opacity-50">
        <div className="flex items-center gap-2">
          <Globe className="w-8 h-8 text-yellow-400" />
          <span className="text-xl font-bold text-white">PAWS&PATHS</span>
        </div>
      </div>

      {/* Registration Form Container */}
      <div className="w-full max-w-md">
        <div className="text-center mb-8 mt-16">
          <div className="flex justify-center mb-4">
            <Globe className="w-16 h-16 text-yellow-400 animate-pulse" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">PAWS&PATHS</h1>
          <h2 className="text-2xl font-semibold text-white mb-4">
            REGISTER A <span className="text-purple-400">SCHOOL ACCOUNT</span>
          </h2>
          <p className="text-blue-100">
            Manage students, classes, and reports all within a single dashboard.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-500 bg-opacity-80 text-white px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-500 bg-opacity-80 text-white px-4 py-3 rounded-lg text-sm">
              {success}
            </div>
          )}

          {/* School Name Field */}
          <div>
            <label className="block text-white font-semibold mb-2">School name</label>
            <input
              type="text"
              name="schoolName"
              value={formData.schoolName}
              onChange={handleChange}
              placeholder="FPT University"
              className="w-full px-4 py-3 rounded-lg bg-blue-800 bg-opacity-60 text-white placeholder-blue-300 border border-blue-600 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400"
            />
          </div>

          {/* School Email Field */}
          <div>
            <label className="block text-white font-semibold mb-2">School email</label>
            <input
              type="email"
              name="schoolEmail"
              value={formData.schoolEmail}
              onChange={handleChange}
              placeholder="liên@fpt.edu.vn"
              className="w-full px-4 py-3 rounded-lg bg-blue-800 bg-opacity-60 text-white placeholder-blue-300 border border-blue-600 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400"
            />
          </div>

          {/* School Address Field */}
          <div>
            <label className="block text-white font-semibold mb-2">School address</label>
            <input
              type="text"
              name="schoolAddress"
              value={formData.schoolAddress}
              onChange={handleChange}
              placeholder="No. street, district, city/province"
              className="w-full px-4 py-3 rounded-lg bg-blue-800 bg-opacity-60 text-white placeholder-blue-300 border border-blue-600 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400"
            />
          </div>

          {/* Contact Person Field */}
          <div>
            <label className="block text-white font-semibold mb-2">Contact person</label>
            <input
              type="text"
              name="contactPerson"
              value={formData.contactPerson}
              onChange={handleChange}
              placeholder="Full name"
              className="w-full px-4 py-3 rounded-lg bg-blue-800 bg-opacity-60 text-white placeholder-blue-300 border border-blue-600 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400"
            />
          </div>

          {/* Phone Number Field */}
          <div>
            <label className="block text-white font-semibold mb-2">Phone number</label>
            <input
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              placeholder="0901 234 567"
              className="w-full px-4 py-3 rounded-lg bg-blue-800 bg-opacity-60 text-white placeholder-blue-300 border border-blue-600 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400"
            />
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-white font-semibold mb-2">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-lg bg-blue-800 bg-opacity-60 text-white placeholder-blue-300 border border-blue-600 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400"
            />
          </div>

          {/* Confirm Password Field */}
          <div>
            <label className="block text-white font-semibold mb-2">Confirm password</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-lg bg-blue-800 bg-opacity-60 text-white placeholder-blue-300 border border-blue-600 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400"
            />
          </div>

          {/* Create Account Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-blue-400 to-blue-500 text-white font-semibold rounded-lg hover:from-blue-500 hover:to-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed mt-6"
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        {/* Sign In Link */}
        <div className="text-center mt-6">
          <p className="text-blue-100">
            Already have an account?{' '}
            <button
              onClick={() => navigate('/login')}
              className="text-yellow-400 hover:text-yellow-300 font-semibold transition"
            >
              Log in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
