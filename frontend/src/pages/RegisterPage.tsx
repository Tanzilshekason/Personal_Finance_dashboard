import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useAuth } from '../hooks/useAuth'
import toast from 'react-hot-toast'

const registerSchema = z.object({
  first_name: z.string().min(1, 'First name is required').max(150),
  last_name: z.string().max(150).optional(),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type RegisterFormValues = z.infer<typeof registerSchema>
import { 
  ShieldCheckIcon, 
  BoltIcon, 
  LockClosedIcon,
  EnvelopeIcon,
  UserIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline'

const RegisterPage = () => {
  const [isLoading, setIsLoading] = useState(false)
  
  const { register: registerAuth } = useAuth()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      password: '',
    }
  })

  const onSubmit = async (data: RegisterFormValues) => {
    setIsLoading(true)
    
    try {
      await registerAuth({ ...data, last_name: data.last_name || '' })
      toast.success('Account created successfully!')
      navigate('/dashboard')
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Registration failed. Please check your information.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row font-sans">
      {/* Left side: branding/marketing */}
      <div className="lg:w-1/2 bg-[#040b15] p-8 lg:p-16 flex flex-col justify-between text-white relative overflow-hidden">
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
              Join the future of retail trading
            </h1>
            <p className="text-primary-200 text-lg leading-relaxed mb-10">
              Create your institutional account today and unlock tools previously reserved for global finance firms. Total precision, absolute security.
            </p>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-primary-800 rounded text-primary-300">
                  <ShieldCheckIcon className="h-5 w-5" />
                </div>
                <span className="font-semibold">FIPS Compliant Encryption</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="p-2 bg-primary-800 rounded text-primary-300">
                  <BoltIcon className="h-5 w-5" />
                </div>
                <span className="font-semibold">Institutional Grade Analytics</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="relative z-10 mt-12 pt-8 border-t border-primary-800 flex items-center justify-between text-sm text-primary-300">
          <p>© 2026 FinancePro Global Inc.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Use</a>
          </div>
        </div>
      </div>

      {/* Right side: registration form */}
      <div className="lg:w-1/2 bg-white flex items-center justify-center p-8 lg:p-16">
        <div className="max-w-sm w-full animate-slide-up">
          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-3xl font-display font-extrabold text-primary-950 mb-2">Create Account</h2>
            <p className="text-gray-500">Initialize your secure financial profile.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-primary-900 mb-2">First Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <UserIcon className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    className={`input-field pl-9 ${errors.first_name ? 'border-red-500' : ''}`}
                    placeholder="John"
                    {...register('first_name')}
                  />
                </div>
                {errors.first_name && <span className="text-xs text-red-500 mt-1 block">{errors.first_name.message}</span>}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-primary-900 mb-2">Last Name</label>
                <input
                  type="text"
                  className={`input-field ${errors.last_name ? 'border-red-500' : ''}`}
                  placeholder="Doe"
                  {...register('last_name')}
                />
                {errors.last_name && <span className="text-xs text-red-500 mt-1 block">{errors.last_name.message}</span>}
              </div>
            </div>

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
              <label className="block text-xs font-bold uppercase tracking-widest text-primary-900 mb-2">Security Password</label>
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
              <p className="mt-2 text-[10px] text-gray-400">Min. 6 characters with institutional complexity.</p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full flex items-center justify-center py-3 mt-4"
            >
              {isLoading ? (
                <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full font-bold"></div>
              ) : (
                <>
                  <span>Create Account</span>
                  <ChevronRightIcon className="ml-2 h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-primary-900 hover:underline">
              Sign in
            </Link>
          </p>
          
          <div className="mt-10 pt-10 border-t border-gray-100 text-center">
            <p className="text-[10px] text-gray-400 leading-relaxed max-w-xs mx-auto">
              By creating an account, you agree to our <a href="#" className="underline">Terms of Service</a> and <a href="#" className="underline">Privacy Policy</a>. Data processing takes place in a secure environment.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage
