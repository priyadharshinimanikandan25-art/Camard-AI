import { useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { AuthContext } from '../../context/AuthContext'
import * as authService from '../../services/authService'
import { FaVideo, FaEnvelope, FaLock, FaEye, FaEyeSlash, FaShieldAlt } from 'react-icons/fa'
import toast from 'react-hot-toast'

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const { login, getDashboardPath } = useContext(AuthContext)
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      console.log('=== LOGIN ATTEMPT ===')
      console.log('Email:', formData.email)
      const response = await authService.login(formData.email, formData.password)
      console.log('Raw API Response:', JSON.stringify(response, null, 2))

      if (response.success) {
        const { token, ...userData } = response.data
        
        console.log('=== USER DATA AFTER LOGIN ===')
        console.log('userData object:', userData)
        console.log('userData.role type:', typeof userData.role)
        console.log('userData.role value:', JSON.stringify(userData.role))
        console.log('userData.role charCodes:', userData.role ? Array.from(userData.role).map(c => c.charCodeAt(0)) : 'null')
        
        login(userData, token)
        
        console.log('=== DASHBOARD PATH LOOKUP ===')
        const dashboardPath = getDashboardPath(userData.role)
        console.log('Role for lookup:', userData.role)
        console.log('Lookup result:', dashboardPath)
        
        toast.success('Login successful!')
        
        setTimeout(() => {
          console.log('Navigating to:', dashboardPath)
          navigate(dashboardPath)
        }, 100)
      } else {
        console.log('Login failed:', response.message)
        toast.error(response.message || 'Login failed')
        setLoading(false)
      }
    } catch (error) {
      console.error('Login error:', error)
      toast.error(error.response?.data?.message || 'Invalid credentials')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-dark p-4">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/20 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl animate-pulse-slow"></div>
      </div>

      <div className="w-full max-w-6xl grid md:grid-cols-2 gap-8 relative z-10 animate-fade-in">
        {/* Left Side - Enhanced Branding */}
        <div className="hidden md:flex flex-col justify-center items-center glassmorphism p-12 relative overflow-hidden">
          {/* Animated Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/20 via-cyan-500/20 to-transparent"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-blue-500/20 to-transparent rounded-full blur-3xl animate-pulse-slow"></div>
          </div>

          {/* Logo with Animation */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="mb-8 relative"
          >
            <div className="relative group">
              {/* Outer Glow Ring */}
              <div className="absolute inset-0 bg-gradient-to-r from-primary to-cyan-500 rounded-full blur-2xl opacity-50 group-hover:opacity-75 transition-opacity duration-500 animate-pulse-slow"></div>
              
              {/* Icon Container */}
              <div className="relative bg-gradient-to-br from-primary/20 to-cyan-500/20 p-8 rounded-3xl backdrop-blur-xl border border-white/10 group-hover:scale-110 transition-transform duration-500">
                <FaVideo className="text-7xl text-primary drop-shadow-2xl relative z-10" />
                
                {/* Scanning Line Effect */}
                <motion.div
                  initial={{ top: 0 }}
                  animate={{ top: '100%' }}
                  transition={{ 
                    repeat: Infinity, 
                    duration: 2, 
                    ease: 'linear' 
                  }}
                  className="absolute left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-75"
                />
              </div>

              {/* Corner Brackets */}
              <div className="absolute -top-3 -left-3 w-8 h-8 border-t-2 border-l-2 border-cyan-400 rounded-tl-lg"></div>
              <div className="absolute -top-3 -right-3 w-8 h-8 border-t-2 border-r-2 border-cyan-400 rounded-tr-lg"></div>
              <div className="absolute -bottom-3 -left-3 w-8 h-8 border-b-2 border-l-2 border-cyan-400 rounded-bl-lg"></div>
              <div className="absolute -bottom-3 -right-3 w-8 h-8 border-b-2 border-r-2 border-cyan-400 rounded-br-lg"></div>
            </div>
          </motion.div>

          {/* Title with Gradient */}
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-6xl font-bold text-white mb-4 text-center relative"
          >
            <span className="bg-gradient-to-r from-primary via-cyan-400 to-blue-500 bg-clip-text text-transparent drop-shadow-2xl">
              CAMARD AI
            </span>
          </motion.h1>
          
          {/* Subtitle */}
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-gray-400 text-center text-lg mb-2 font-semibold"
          >
            Smart AI Surveillance System
          </motion.p>

          {/* Description */}
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="text-gray-500 text-center text-sm mb-12 max-w-sm"
          >
            Enterprise-grade security monitoring with real-time AI detection
          </motion.p>

          {/* Feature Cards */}
          <div className="space-y-4 w-full relative z-10">
            {[
              { 
                icon: <FaVideo className="text-2xl" />, 
                title: 'Real-time Monitoring', 
                desc: '24/7 surveillance coverage',
                color: 'from-blue-500 to-cyan-500',
                delay: 0.8
              },
              { 
                icon: <FaEye className="text-2xl" />, 
                title: 'AI-powered Detection', 
                desc: 'Smart threat recognition',
                color: 'from-cyan-500 to-teal-500',
                delay: 0.9
              },
              { 
                icon: <FaShieldAlt className="text-2xl" />, 
                title: 'Instant Alerts', 
                desc: 'Real-time notifications',
                color: 'from-teal-500 to-green-500',
                delay: 1.0
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: feature.delay }}
                className="group relative"
              >
                {/* Card Content */}
                <div className="relative flex items-start gap-4 bg-white/5 p-5 rounded-xl backdrop-blur-sm border border-white/10 hover:border-cyan-500/50 hover:bg-white/10 transition-all duration-500 cursor-pointer">
                  {/* Icon */}
                  <div className={`bg-gradient-to-br ${feature.color} p-3 rounded-lg text-white shadow-lg group-hover:scale-110 transition-transform duration-500`}>
                    {feature.icon}
                  </div>
                  
                  {/* Text */}
                  <div className="flex-1">
                    <h3 className="text-white font-semibold mb-1 group-hover:text-cyan-400 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-gray-400 text-sm">
                      {feature.desc}
                    </p>
                  </div>

                  {/* Arrow */}
                  <div className="text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    →
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Stats Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            className="mt-8 grid grid-cols-3 gap-4 w-full relative z-10"
          >
            {[
              { value: '99.9%', label: 'Uptime' },
              { value: '10K+', label: 'Cameras' },
              { value: '24/7', label: 'Support' }
            ].map((stat, index) => (
              <div key={index} className="text-center p-4 bg-white/5 rounded-xl backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-300">
                <div className="text-2xl font-bold text-cyan-400 mb-1">{stat.value}</div>
                <div className="text-xs text-gray-400">{stat.label}</div>
              </div>
            ))}
          </motion.div>

          {/* Pulsing Dots */}
          <div className="absolute bottom-8 flex gap-2">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                initial={{ scale: 0 }}
                animate={{ scale: [0, 1, 0] }}
                transition={{
                  repeat: Infinity,
                  duration: 2,
                  delay: i * 0.3
                }}
                className="w-2 h-2 bg-cyan-400 rounded-full"
              />
            ))}
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="glassmorphism p-8 md:p-12">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">Welcome Back</h2>
            <p className="text-gray-400">Sign in to your account to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div>
              <label className="block text-gray-300 mb-2 font-medium">
                Email Address
              </label>
              <div className="relative">
                <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="admin@camardai.com"
                  className="input-field pl-12"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-gray-300 mb-2 font-medium">
                Password
              </label>
              <div className="relative">
                <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="input-field pl-12 pr-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-primary transition"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-gray-700 bg-dark-card text-primary focus:ring-primary"
                />
                <span className="text-gray-400 text-sm">Remember me</span>
              </label>
              <a
                href="/forgot-password"
                className="text-primary hover:text-blue-400 text-sm transition"
              >
                Forgot Password?
              </a>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>

            {/* Demo Credentials */}
            <div className="bg-primary/10 border border-primary/30 rounded-xl p-4">
              <p className="text-sm text-gray-400 mb-2">
                <strong className="text-primary">Demo Credentials:</strong>
              </p>
              <p className="text-xs text-gray-500">
                Email: <code className="text-primary">admin@camardai.com</code>
              </p>
              <p className="text-xs text-gray-500">
                Password: <code className="text-primary">Admin@123</code>
              </p>
            </div>

            {/* Register Link */}
            <p className="text-center text-gray-400 text-sm">
              Don't have an account?{' '}
              <a
                href="/register"
                className="text-primary hover:text-blue-400 font-semibold transition"
              >
                Create Account
              </a>
            </p>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-700 text-center text-gray-500 text-xs">
            © 2026 CAMARD AI. All rights reserved.
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
