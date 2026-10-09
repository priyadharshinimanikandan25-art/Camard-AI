# 🚀 Camard AI Frontend - Complete Setup Guide

## ✅ Current Status

✔️ Project structure created
✔️ Package.json configured
✔️ Vite + React 19 configured
✔️ Tailwind CSS configured
✔️ Folder structure ready
✔️ App.jsx with routing ready
✔️ Main files created

## 📦 Step 1: Install Dependencies

Open terminal in the `camard-ai-frontend` folder and run:

```bash
cd "c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-ai-frontend"
npm install
```

This will install all required packages:
- React 19
- React Router DOM
- Axios
- Tailwind CSS
- Chart.js
- React Icons
- Framer Motion
- React Hot Toast

## 🎨 Step 2: Verify Tailwind CSS

The following files are already configured:
- `tailwind.config.js` ✅
- `postcss.config.js` ✅
- `src/index.css` ✅ (with custom classes)

## 🔐 Step 3: Create Essential Files

I'll provide the code for the most important files. Create these files in your project:

### 1. AuthContext.jsx
Location: `src/context/AuthContext.jsx`

```jsx
import { createContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in
    const storedUser = localStorage.getItem('user')
    if (storedUser && token) {
      setUser(JSON.parse(storedUser))
    }
    setLoading(false)
  }, [token])

  const login = (userData, authToken) => {
    setUser(userData)
    setToken(authToken)
    localStorage.setItem('user', JSON.stringify(userData))
    localStorage.setItem('token', authToken)
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('user')
    localStorage.removeItem('token')
  }

  const getDashboardPath = (role) => {
    const paths = {
      ADMIN: '/admin/dashboard',
      SECURITY: '/security/dashboard',
      HOD: '/hod/dashboard',
      PRINCIPAL: '/principal/dashboard',
      STAFF: '/staff/dashboard',
    }
    return paths[role] || '/login'
  }

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    getDashboardPath,
    isAuthenticated: !!token,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
```

### 2. ProtectedRoute.jsx
Location: `src/components/ProtectedRoute.jsx`

```jsx
import { Navigate } from 'react-router-dom'
import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, token, loading } = useContext(AuthContext)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/access-denied" replace />
  }

  return children
}

export default ProtectedRoute
```

### 3. Login.jsx (Beautiful Dark Theme)
Location: `src/pages/auth/Login.jsx`

```jsx
import { useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../../context/AuthContext'
import { FaVideo, FaEnvelope, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import axios from 'axios'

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
      const response = await axios.post('/api/auth/login', {
        email: formData.email,
        password: formData.password,
      })

      if (response.data.success) {
        const { token, ...userData } = response.data.data
        login(userData, token)
        toast.success('Login successful!')
        navigate(getDashboardPath(userData.role))
      } else {
        toast.error(response.data.message || 'Login failed')
      }
    } catch (error) {
      console.error('Login error:', error)
      toast.error(error.response?.data?.message || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-dark p-4">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/20 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl animate-pulse-slow"></div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-6xl grid md:grid-cols-2 gap-8 relative z-10"
      >
        {/* Left Side - Branding */}
        <div className="hidden md:flex flex-col justify-center items-center glassmorphism p-12">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="mb-8"
          >
            <FaVideo className="text-8xl text-primary animate-pulse-slow" />
          </motion.div>
          <h1 className="text-5xl font-bold text-white mb-4 text-center">
            CAMARD AI
          </h1>
          <p className="text-gray-400 text-center text-lg">
            Smart AI Surveillance and Intelligent Incident Reporting System
          </p>
          <div className="mt-12 space-y-4 w-full">
            {['Real-time Monitoring', 'AI-powered Detection', 'Instant Alerts'].map(
              (feature, index) => (
                <motion.div
                  key={index}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="flex items-center gap-3 text-gray-300"
                >
                  <div className="w-2 h-2 bg-accent rounded-full"></div>
                  <span>{feature}</span>
                </motion.div>
              )
            )}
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
      </motion.div>
    </div>
  )
}

export default Login
```

## 🚀 Step 4: Run the Application

```bash
npm run dev
```

Your app will start at: **http://localhost:3000**

## 🔗 Step 5: Connect to Backend

Make sure your Spring Boot backend is running at `http://localhost:8080`

The Vite proxy will automatically forward all `/api` requests to the backend.

## 📝 Next Steps

1. ✅ Install dependencies: `npm install`
2. ✅ Run dev server: `npm run dev`
3. ✅ Test login page at localhost:3000
4. ✅ Create remaining page components (I can help!)

## 💡 Tips

- All components follow the dark theme
- Glassmorphism effects are already configured
- Tailwind utility classes are ready
- React Router is configured
- Authentication context is ready

## 🎨 Custom Tailwind Classes Available

- `glassmorphism` - Glass effect cards
- `btn-primary` - Primary gradient button
- `btn-secondary` - Secondary button
- `input-field` - Styled input field
- `card` - Basic card style
- `stat-card` - Dashboard stat card
- `sidebar-link` - Sidebar navigation link

## 📞 Need More Components?

Just ask! I can create:
- All dashboard pages
- Admin pages (User Management, Camera Registration)
- Charts and analytics
- Tables with pagination
- Forms with validation
- And more!

---

**Status:** ✅ Project Setup Complete - Ready for Development!
