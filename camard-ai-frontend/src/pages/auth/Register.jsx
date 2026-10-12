import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  FaVideo, 
  FaUser, 
  FaEnvelope, 
  FaPhone, 
  FaBuilding, 
  FaBriefcase,
  FaLock, 
  FaEye, 
  FaEyeSlash,
  FaCheckCircle,
  FaTimesCircle,
  FaShieldAlt
} from 'react-icons/fa'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import * as authService from '../../services/authService'

const Register = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    organizationName: '',
    department: '',
    password: '',
    confirmPassword: '',
    role: ''
  })

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})

  // Password strength calculation
  const calculatePasswordStrength = (password) => {
    if (!password) return { strength: 0, label: '', color: '' }
    
    let strength = 0
    if (password.length >= 8) strength++
    if (/[a-z]/.test(password)) strength++
    if (/[A-Z]/.test(password)) strength++
    if (/[0-9]/.test(password)) strength++
    if (/[^a-zA-Z0-9]/.test(password)) strength++

    if (strength <= 2) return { strength: 33, label: 'Weak', color: '#EF4444' }
    if (strength <= 4) return { strength: 66, label: 'Medium', color: '#F59E0B' }
    return { strength: 100, label: 'Strong', color: '#22C55E' }
  }

  const passwordStrength = calculatePasswordStrength(formData.password)

  // Validation functions
  const validateField = (name, value) => {
    let error = ''

    switch (name) {
      case 'fullName':
        if (!value) error = 'Full name is required'
        else if (value.length < 3) error = 'Full name must be at least 3 characters'
        break

      case 'email':
        if (!value) error = 'Email is required'
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = 'Invalid email format'
        break

      case 'phoneNumber':
        if (!value) error = 'Phone number is required'
        else if (!/^\d{10}$/.test(value)) error = 'Phone number must be exactly 10 digits'
        break

      case 'organizationName':
        if (!value) error = 'Organization name is required'
        break

      case 'password':
        if (!value) error = 'Password is required'
        else if (value.length < 8) error = 'Password must be at least 8 characters'
        else if (!/(?=.*[a-z])/.test(value)) error = 'Password must contain lowercase letter'
        else if (!/(?=.*[A-Z])/.test(value)) error = 'Password must contain uppercase letter'
        else if (!/(?=.*\d)/.test(value)) error = 'Password must contain a number'
        else if (!/(?=.*[^a-zA-Z0-9])/.test(value)) error = 'Password must contain special character'
        break

      case 'confirmPassword':
        if (!value) error = 'Please confirm your password'
        else if (value !== formData.password) error = 'Passwords do not match'
        break

      case 'role':
        if (!value) error = 'Please select a role'
        break
    }

    return error
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))

    // Validate on change if field was touched
    if (touched[name]) {
      const error = validateField(name, value)
      setErrors(prev => ({ ...prev, [name]: error }))
    }

    // Also revalidate confirm password when password changes
    if (name === 'password' && touched.confirmPassword) {
      const confirmError = validateField('confirmPassword', formData.confirmPassword)
      setErrors(prev => ({ ...prev, confirmPassword: confirmError }))
    }
  }

  const handleBlur = (e) => {
    const { name, value } = e.target
    setTouched(prev => ({ ...prev, [name]: true }))
    
    const error = validateField(name, value)
    setErrors(prev => ({ ...prev, [name]: error }))
  }

  const handleReset = () => {
    setFormData({
      fullName: '',
      email: '',
      phoneNumber: '',
      organizationName: '',
      department: '',
      password: '',
      confirmPassword: '',
      role: ''
    })
    setErrors({})
    setTouched({})
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validate all fields
    const newErrors = {}
    Object.keys(formData).forEach(key => {
      if (key !== 'department') { // department is optional
        const error = validateField(key, formData[key])
        if (error) newErrors[key] = error
      }
    })

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      setTouched(Object.keys(formData).reduce((acc, key) => ({ ...acc, [key]: true }), {}))
      toast.error('Please fill all mandatory fields correctly')
      return
    }

    setLoading(true)

    try {
      const response = await authService.register(
        formData.fullName,
        formData.email,
        formData.password,
        formData.phoneNumber,
        formData.role,
        formData.organizationName,
        formData.department
      )

      if (response.success) {
        toast.success(
          <div>
            <strong>Registration Successful!</strong>
            <p className="text-sm mt-1">Your account has been created successfully.</p>
          </div>,
          { duration: 3000 }
        )

        // Redirect to login after 3 seconds
        setTimeout(() => {
          navigate('/login')
        }, 3000)
      } else {
        toast.error(response.message || 'Registration failed')
      }
    } catch (error) {
      console.error('Registration error:', error)
      const errorMessage = error.response?.data?.message || 'Registration failed. Please try again.'
      
      // Handle specific errors
      if (errorMessage.includes('email')) {
        setErrors(prev => ({ ...prev, email: 'Email already exists' }))
      } else if (errorMessage.includes('phone')) {
        setErrors(prev => ({ ...prev, phoneNumber: 'Phone number already exists' }))
      }
      
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const roles = [
    { value: '', label: 'Select Role', disabled: true },
    { value: 'ADMIN', label: 'Admin' },
    { value: 'SECURITY_OFFICER', label: 'Security Officer' },
    { value: 'MANAGER', label: 'Manager' },
    { value: 'OPERATOR', label: 'Operator' },
    { value: 'VIEWER', label: 'Viewer' }
  ]

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-dark p-4 overflow-y-auto py-12">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/20 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-500/20 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-7xl grid lg:grid-cols-2 gap-8 relative z-10"
      >
        {/* Left Side - Branding & Info */}
        <div className="hidden lg:flex flex-col justify-center items-center glassmorphism p-12">
          {/* Logo */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="mb-8"
          >
            <div className="relative">
              <FaVideo className="text-8xl text-primary animate-pulse-slow" />
              <FaShieldAlt className="text-4xl text-accent absolute -bottom-2 -right-2" />
            </div>
          </motion.div>

          {/* Title */}
          <h1 className="text-5xl font-bold text-white mb-4 text-center bg-gradient-to-r from-primary to-cyan-400 bg-clip-text text-transparent">
            CAMARD AI
          </h1>
          
          <p className="text-gray-400 text-center text-xl mb-2 font-semibold">
            Smart AI Surveillance and Intelligent Incident Reporting System
          </p>

          <p className="text-gray-500 text-center text-sm mb-12 max-w-md leading-relaxed">
            Secure your organization using AI-powered surveillance, real-time monitoring, 
            intelligent incident detection, and advanced analytics.
          </p>

          {/* Features List */}
          <div className="space-y-4 w-full max-w-md">
            {[
              { icon: FaShieldAlt, text: 'AI-Powered Security', color: 'text-primary' },
              { icon: FaVideo, text: 'Real-time Monitoring', color: 'text-cyan-400' },
              { icon: FaCheckCircle, text: 'Intelligent Detection', color: 'text-accent' },
              { icon: FaBriefcase, text: 'Enterprise Solutions', color: 'text-blue-400' }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className="flex items-center gap-4 bg-white/5 p-4 rounded-xl backdrop-blur-sm border border-white/10"
              >
                <feature.icon className={`text-2xl ${feature.color}`} />
                <span className="text-gray-300 font-medium">{feature.text}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right Side - Registration Form */}
        <div className="glassmorphism p-8 lg:p-12 max-h-[90vh] overflow-y-auto custom-scrollbar">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">Create Account</h2>
            <p className="text-gray-400">Join our AI surveillance platform today</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Full Name */}
            <div>
              <label className="block text-gray-300 mb-2 font-medium text-sm">
                Full Name <span className="text-alert">*</span>
              </label>
              <div className="relative">
                <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Enter your full name"
                  className={`input-field pl-12 ${errors.fullName && touched.fullName ? 'border-alert focus:border-alert' : ''}`}
                />
                {touched.fullName && !errors.fullName && formData.fullName && (
                  <FaCheckCircle className="absolute right-4 top-1/2 -translate-y-1/2 text-accent" />
                )}
              </div>
              {errors.fullName && touched.fullName && (
                <p className="text-alert text-xs mt-1 flex items-center gap-1">
                  <FaTimesCircle /> {errors.fullName}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-gray-300 mb-2 font-medium text-sm">
                Email Address <span className="text-alert">*</span>
              </label>
              <div className="relative">
                <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="your.email@company.com"
                  className={`input-field pl-12 ${errors.email && touched.email ? 'border-alert focus:border-alert' : ''}`}
                />
                {touched.email && !errors.email && formData.email && (
                  <FaCheckCircle className="absolute right-4 top-1/2 -translate-y-1/2 text-accent" />
                )}
              </div>
              {errors.email && touched.email && (
                <p className="text-alert text-xs mt-1 flex items-center gap-1">
                  <FaTimesCircle /> {errors.email}
                </p>
              )}
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-gray-300 mb-2 font-medium text-sm">
                Phone Number <span className="text-alert">*</span>
              </label>
              <div className="relative">
                <FaPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="tel"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="1234567890"
                  maxLength="10"
                  className={`input-field pl-12 ${errors.phoneNumber && touched.phoneNumber ? 'border-alert focus:border-alert' : ''}`}
                />
                {touched.phoneNumber && !errors.phoneNumber && formData.phoneNumber && (
                  <FaCheckCircle className="absolute right-4 top-1/2 -translate-y-1/2 text-accent" />
                )}
              </div>
              {errors.phoneNumber && touched.phoneNumber && (
                <p className="text-alert text-xs mt-1 flex items-center gap-1">
                  <FaTimesCircle /> {errors.phoneNumber}
                </p>
              )}
            </div>

            {/* Organization Name */}
            <div>
              <label className="block text-gray-300 mb-2 font-medium text-sm">
                Organization Name <span className="text-alert">*</span>
              </label>
              <div className="relative">
                <FaBuilding className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="text"
                  name="organizationName"
                  value={formData.organizationName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Your organization name"
                  className={`input-field pl-12 ${errors.organizationName && touched.organizationName ? 'border-alert focus:border-alert' : ''}`}
                />
                {touched.organizationName && !errors.organizationName && formData.organizationName && (
                  <FaCheckCircle className="absolute right-4 top-1/2 -translate-y-1/2 text-accent" />
                )}
              </div>
              {errors.organizationName && touched.organizationName && (
                <p className="text-alert text-xs mt-1 flex items-center gap-1">
                  <FaTimesCircle /> {errors.organizationName}
                </p>
              )}
            </div>

            {/* Department (Optional) */}
            <div>
              <label className="block text-gray-300 mb-2 font-medium text-sm">
                Department <span className="text-gray-500 text-xs">(Optional)</span>
              </label>
              <div className="relative">
                <FaBriefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  placeholder="IT, Security, Operations, etc."
                  className="input-field pl-12"
                />
              </div>
            </div>

            {/* Role Selection */}
            <div>
              <label className="block text-gray-300 mb-2 font-medium text-sm">
                Role <span className="text-alert">*</span>
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`input-field ${errors.role && touched.role ? 'border-alert focus:border-alert' : ''}`}
              >
                {roles.map(role => (
                  <option 
                    key={role.value} 
                    value={role.value} 
                    disabled={role.disabled}
                    className="bg-dark-card"
                  >
                    {role.label}
                  </option>
                ))}
              </select>
              {errors.role && touched.role && (
                <p className="text-alert text-xs mt-1 flex items-center gap-1">
                  <FaTimesCircle /> {errors.role}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-gray-300 mb-2 font-medium text-sm">
                Password <span className="text-alert">*</span>
              </label>
              <div className="relative">
                <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Create a strong password"
                  className={`input-field pl-12 pr-12 ${errors.password && touched.password ? 'border-alert focus:border-alert' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-primary transition"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              
              {/* Password Strength Meter */}
              {formData.password && (
                <div className="mt-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-gray-400">Password Strength:</span>
                    <span 
                      className="text-xs font-semibold"
                      style={{ color: passwordStrength.color }}
                    >
                      {passwordStrength.label}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-dark-hover rounded-full overflow-hidden">
                    <div
                      className="h-full transition-all duration-300 rounded-full"
                      style={{
                        width: `${passwordStrength.strength}%`,
                        backgroundColor: passwordStrength.color
                      }}
                    />
                  </div>
                </div>
              )}

              {errors.password && touched.password && (
                <p className="text-alert text-xs mt-1 flex items-center gap-1">
                  <FaTimesCircle /> {errors.password}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-gray-300 mb-2 font-medium text-sm">
                Confirm Password <span className="text-alert">*</span>
              </label>
              <div className="relative">
                <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Re-enter your password"
                  className={`input-field pl-12 pr-12 ${errors.confirmPassword && touched.confirmPassword ? 'border-alert focus:border-alert' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-primary transition"
                >
                  {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
                {touched.confirmPassword && !errors.confirmPassword && formData.confirmPassword && (
                  <FaCheckCircle className="absolute right-12 top-1/2 -translate-y-1/2 text-accent" />
                )}
              </div>
              {errors.confirmPassword && touched.confirmPassword && (
                <p className="text-alert text-xs mt-1 flex items-center gap-1">
                  <FaTimesCircle /> {errors.confirmPassword}
                </p>
              )}
            </div>

            {/* Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Creating Account...
                  </>
                ) : (
                  <>
                    <FaCheckCircle />
                    Create Account
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReset}
                disabled={loading}
                className="btn-secondary px-8"
              >
                Reset
              </button>
            </div>

            {/* Login Link */}
            <p className="text-center text-gray-400 text-sm pt-4">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="text-primary hover:text-blue-400 font-semibold transition"
              >
                Login
              </button>
            </p>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-700 text-center text-gray-500 text-xs">
            © 2026 CAMARD AI. All rights reserved.
          </div>
        </div>
      </motion.div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(37, 99, 235, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(37, 99, 235, 0.8);
        }
      `}</style>
    </div>
  )
}

export default Register
