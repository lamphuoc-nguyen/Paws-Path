import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password || !role) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      // TODO: Replace with actual API call
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role })
      });

      if (response.ok) {
        const data = await response.json();
        // Store token and redirect based on role
        localStorage.setItem('token', data.token);
        localStorage.setItem('role', role);
        navigate(`/dashboard-${role}`);
      } else {
        setError('Invalid email or password');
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

      {/* Login Form Container */}
      <div className="w-full max-w-md">
        <div className="text-center mb-12 mt-16">
          <div className="flex justify-center mb-4">
            <Globe className="w-16 h-16 text-yellow-400 animate-pulse" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">PAWS&PATHS</h1>
          <h2 className="text-2xl font-semibold text-white mb-4">Log in</h2>
          <p className="text-blue-100">
            Enter your account information to continue your learning journey
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          {error && (
            <div className="bg-red-500 bg-opacity-80 text-white px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Email Field */}
          <div>
            <label className="block text-white font-semibold mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nguyen.van@pawspaths.com"
              className="w-full px-4 py-3 rounded-lg bg-blue-800 bg-opacity-60 text-white placeholder-blue-300 border border-blue-600 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400"
            />
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-white font-semibold mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-lg bg-blue-800 bg-opacity-60 text-white placeholder-blue-300 border border-blue-600 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400"
            />
          </div>

          {/* Role Selection */}
          <div>
            <label className="block text-white font-semibold mb-2">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-blue-800 bg-opacity-60 text-white border border-blue-600 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400 appearance-none cursor-pointer"
            >
              <option value="" className="bg-blue-900">Select role</option>
              <option value="student" className="bg-blue-900">Student</option>
              <option value="parent" className="bg-blue-900">Parent</option>
              <option value="teacher" className="bg-blue-900">Teacher</option>
              <option value="school" className="bg-blue-900">School Admin</option>
            </select>
          </div>

          {/* Forgot Password */}
          <div className="text-right">
            <a href="#" className="text-yellow-400 hover:text-yellow-300 text-sm font-semibold">
              Forgot password?
            </a>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-blue-400 to-blue-500 text-white font-semibold rounded-lg hover:from-blue-500 hover:to-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        {/* Sign Up Link */}
        <div className="text-center mt-8">
          <p className="text-blue-100">
            Don't have an account?{' '}
            <button
              onClick={() => navigate('/register-parent')}
              className="text-yellow-400 hover:text-yellow-300 font-semibold transition"
            >
              Sign up
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
