import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useAuth } from '../hooks/useAuth'
import toast from 'react-hot-toast'

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

type LoginFormValues = z.infer<typeof loginSchema>
import { 
  ShieldCheckIcon, 
  BoltIcon, 
  LockClosedIcon,
  EnvelopeIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline'

const LoginPage = () => {
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    }
  })

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true)
    
    try {
      await login(data)
      toast.success('Successfully logged in!')
      navigate('/dashboard')
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Invalid credentials. Please check your email or password.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row font-sans">
      {/* Left side: branding/marketing */}
      <div className="lg:w-1/2 bg-[#040b15] p-8 lg:p-16 flex flex-col justify-between text-white relative overflow-hidden">
        {/* Subtle background decoration */}
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-primary-800 rounded-full blur-3xl opacity-20"></div>
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-80 h-80 bg-primary-500 rounded-full blur-3xl opacity-10"></div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-12">
            <div className="h-10 w-10 bg-white rounded-lg flex items-center justify-center text-primary-950 font-bold text-xl">FP</div>
            <span className="text-2xl font-display font-extrabold tracking-tight">FinancePro</span>
          </div>
          
          <div className="max-w-md">
            <span className="inline-block py-1 px-3 bg-primary-800 text-primary-100 rounded-sm text-[10px] font-bold uppercase tracking-widest mb-6">
              Institutional Grade
            </span>
            <h1 className="text-4xl lg:text-5xl font-display font-extrabold leading-tight mb-6">
              Take control of your financial future
            </h1>
            <p className="text-primary-200 text-lg leading-relaxed mb-10">
              Experience a platform designed for precision. Institutional-grade tools for retail investors, unified in a single, secure environment.
            </p>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-primary-800 rounded text-primary-300">
                  <ShieldCheckIcon className="h-5 w-5" />
                </div>
                <span className="font-semibold">End-to-End Encrypted</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="p-2 bg-primary-800 rounded text-primary-300">
                  <BoltIcon className="h-5 w-5" />
                </div>
                <span className="font-semibold">Real-time Financial Data</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="relative z-10 mt-12 pt-8 border-t border-primary-800 flex items-center justify-between text-sm text-primary-300">
          <p>© 2026 FinancePro Global Inc.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
          </div>
        </div>
      </div>

      {/* Right side: login form */}
      <div className="lg:w-1/2 bg-white flex items-center justify-center p-8 lg:p-16">
        <div className="max-w-sm w-full animate-slide-up">
          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-3xl font-display font-extrabold text-primary-950 mb-2">Welcome Back</h2>
            <p className="text-gray-500">Access your institutional dashboard and reports.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-primary-900 mb-2">Institutional Email</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <EnvelopeIcon className="h-5 w-5" />
                  </div>
                  <input
                    type="email"
                    className={`input-field pl-10 ${errors.email ? 'border-red-500' : ''}`}
                    placeholder="name@company.com"
                    {...register('email')}
                  />
                </div>
                {errors.email && <span className="text-xs text-red-500 mt-1 block">{errors.email.message}</span>}
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-bold uppercase tracking-widest text-primary-900">Security Password</label>
                  <a href="#" className="text-xs font-bold text-primary-700 hover:text-primary-950">Forgot?</a>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <LockClosedIcon className="h-5 w-5" />
                  </div>
                  <input
                    type="password"
                    className={`input-field pl-10 ${errors.password ? 'border-red-500' : ''}`}
                    placeholder="••••••••"
                    {...register('password')}
                  />
                </div>
                {errors.password && <span className="text-xs text-red-500 mt-1 block">{errors.password.message}</span>}
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full flex items-center justify-center py-3"
            >
              {isLoading ? (
                <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full font-bold"></div>
              ) : (
                <>
                  <span>Sign In</span>
                  <ChevronRightIcon className="ml-2 h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-500">
            Don't have an institutional account?{' '}
            <Link to="/register" className="font-bold text-primary-900 hover:underline">
              Register now
            </Link>
          </p>
          
          <div className="mt-10 pt-10 border-t border-gray-100 text-center">
            <p className="text-[10px] text-gray-400 leading-relaxed max-w-xs mx-auto">
              By logging in, you agree to our <a href="#" className="underline">Terms of Service</a> and <a href="#" className="underline">Privacy Policy</a>. Secure connection established.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage