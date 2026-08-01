import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PixelStarsBackground } from './PixelStarsBackground';
import { useAuth } from '../../contexts/AuthContext';
import { useUIStore } from '../../store/uiStore';
import {
  Activity,
  Lock,
  Mail,
  User as UserIcon,
  Building,
  Shield,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Loader2,
  Check,
} from 'lucide-react';

const registerSchema = z.object({
  fullName: z.string().min(2, 'Full Name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  username: z.string().optional(),
  organization: z.string().optional(),
  role: z.string().min(1, 'Please select a role'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
  acceptTerms: z.boolean().refine((val) => val === true, {
    message: 'You must accept the terms & conditions',
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type RegisterFormData = z.infer<typeof registerSchema>;

interface RegisterPageProps {
  onBackToLogin: () => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onBackToLogin }) => {
  const { register: registerUser } = useAuth();
  const { addToast } = useUIStore();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isValid },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      username: '',
      organization: '',
      role: 'SRE Lead',
      password: '',
      confirmPassword: '',
      acceptTerms: true,
    },
    mode: 'onChange',
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await registerUser({
        fullName: data.fullName,
        email: data.email,
        password: data.password,
        username: data.username,
        organization: data.organization,
        role: data.role,
        acceptTerms: data.acceptTerms,
      });

      addToast({
        type: 'success',
        title: 'Account Created Successfully!',
        message: `Welcome aboard, ${data.fullName}! Logging you into Enterprise Telemetry...`,
      });
    } catch (error: any) {
      console.error('Registration error:', error);
      const status = error.status || 400;
      let msg = error.message || 'Registration failed. Please check your details.';
      if (status === 409) msg = 'An account with this email address already exists. Please sign in instead.';
      if (status === 422) msg = 'Validation error. Please verify input fields.';

      addToast({
        type: 'error',
        title: `Registration Failed (${status})`,
        message: msg,
      });
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#030712] text-slate-100 flex items-center justify-center p-4 my-auto overflow-y-auto select-none">
      {/* Canvas Pixel Stars Animated Background */}
      <PixelStarsBackground starCount={220} speed={0.45} />

      {/* Center Glassmorphism Container */}
      <div className="relative z-10 w-full max-w-lg my-8">
        {/* Ambient Top Glow Halo */}
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-72 h-24 bg-gradient-to-r from-cyan-600/30 to-blue-500/30 blur-3xl pointer-events-none rounded-full" />

        <div className="bg-[#0a0a0a]/90 backdrop-blur-2xl border border-slate-800/90 hover:border-cyan-500/40 rounded-[24px] p-8 shadow-2xl shadow-cyan-950/50 hover:shadow-cyan-500/10 relative overflow-hidden transition-all duration-300">
          {/* Decorative Accent */}
          <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-bl from-cyan-500/10 via-blue-500/5 to-transparent rounded-tr-[24px] pointer-events-none" />

          {/* Top Bar with Back Button */}
          <div className="flex items-center justify-between mb-6">
            <button
              type="button"
              onClick={onBackToLogin}
              className="inline-flex items-center space-x-1.5 text-xs text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer bg-slate-900/60 border border-slate-800/80 px-3 py-1.5 rounded-xl"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Login</span>
            </button>

            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/80 px-2.5 py-1 rounded-full border border-cyan-800/80">
              New Account
            </span>
          </div>

          {/* Header Branding */}
          <div className="text-center space-y-2 mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 p-0.5 shadow-lg shadow-cyan-500/25 ring-1 ring-cyan-400/40">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Activity className="w-6 h-6 text-cyan-400 animate-pulse" />
              </div>
            </div>

            <div>
              <h1 className="text-2xl font-black tracking-tight text-white">
                Create Engineer Account
              </h1>
              <p className="text-xs text-slate-400 mt-1 flex items-center justify-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>Join Enterprise Observability & Telemetry Mesh</span>
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Grid 1: Full Name & Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Full Name */}
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-300 flex items-center justify-between">
                  <span>Full Name *</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <UserIcon className="w-3.5 h-3.5" />
                  </div>
                  <input
                    {...register('fullName')}
                    type="text"
                    placeholder="Elena Rostova"
                    className={`w-full bg-[#050505] border ${
                      errors.fullName ? 'border-red-500 focus:ring-red-500' : 'border-slate-800 focus:border-cyan-500'
                    } text-slate-100 text-xs rounded-xl pl-8 pr-3 py-2 outline-none focus:ring-1 transition-all placeholder:text-slate-600 font-sans`}
                  />
                </div>
                {errors.fullName && (
                  <p className="text-[10px] text-red-400 font-medium">{errors.fullName.message}</p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-300 flex items-center justify-between">
                  <span>Email Address *</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Mail className="w-3.5 h-3.5" />
                  </div>
                  <input
                    {...register('email')}
                    type="email"
                    placeholder="elena@enterprise.corp"
                    className={`w-full bg-[#050505] border ${
                      errors.email ? 'border-red-500 focus:ring-red-500' : 'border-slate-800 focus:border-cyan-500'
                    } text-slate-100 text-xs rounded-xl pl-8 pr-3 py-2 outline-none focus:ring-1 transition-all placeholder:text-slate-600 font-mono`}
                  />
                </div>
                {errors.email && (
                  <p className="text-[10px] text-red-400 font-medium">{errors.email.message}</p>
                )}
              </div>
            </div>

            {/* Grid 2: Username & Organization */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Username (Optional) */}
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-300">
                  Username <span className="text-slate-500 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <UserIcon className="w-3.5 h-3.5" />
                  </div>
                  <input
                    {...register('username')}
                    type="text"
                    placeholder="elena_sre"
                    className="w-full bg-[#050505] border border-slate-800 text-slate-100 text-xs rounded-xl pl-8 pr-3 py-2 outline-none focus:border-cyan-500 transition-all placeholder:text-slate-600 font-mono"
                  />
                </div>
              </div>

              {/* Organization (Optional) */}
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-300">
                  Company / Org <span className="text-slate-500 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Building className="w-3.5 h-3.5" />
                  </div>
                  <input
                    {...register('organization')}
                    type="text"
                    placeholder="Enterprise Global"
                    className="w-full bg-[#050505] border border-slate-800 text-slate-100 text-xs rounded-xl pl-8 pr-3 py-2 outline-none focus:border-cyan-500 transition-all placeholder:text-slate-600 font-sans"
                  />
                </div>
              </div>
            </div>

            {/* Role Select */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-300">Engineering Role *</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Shield className="w-3.5 h-3.5" />
                </div>
                <select
                  {...register('role')}
                  className="w-full bg-[#050505] border border-slate-800 text-slate-100 text-xs rounded-xl pl-8 pr-3 py-2 outline-none focus:border-cyan-500 font-mono"
                >
                  <option value="SRE Lead">SRE Lead</option>
                  <option value="DevOps Lead">DevOps Lead</option>
                  <option value="Security Analyst">Security Analyst</option>
                  <option value="Cloud Engineer">Cloud Engineer</option>
                  <option value="Backend Architect">Backend Architect</option>
                  <option value="Site Reliability Engineer">Site Reliability Engineer</option>
                </select>
              </div>
            </div>

            {/* Grid 3: Password & Confirm Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Password */}
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-300">Password *</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                  <input
                    {...register('password')}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••••••"
                    className={`w-full bg-[#050505] border ${
                      errors.password ? 'border-red-500 focus:ring-red-500' : 'border-slate-800 focus:border-cyan-500'
                    } text-slate-100 text-xs rounded-xl pl-8 pr-8 py-2 outline-none focus:ring-1 transition-all placeholder:text-slate-600 font-mono`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-500 hover:text-slate-300 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-[10px] text-red-400 font-medium">{errors.password.message}</p>
                )}
              </div>

              {/* Confirm Password */}
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-300">Confirm Password *</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                  <input
                    {...register('confirmPassword')}
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="••••••••••••"
                    className={`w-full bg-[#050505] border ${
                      errors.confirmPassword ? 'border-red-500 focus:ring-red-500' : 'border-slate-800 focus:border-cyan-500'
                    } text-slate-100 text-xs rounded-xl pl-8 pr-8 py-2 outline-none focus:ring-1 transition-all placeholder:text-slate-600 font-mono`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-500 hover:text-slate-300 cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-[10px] text-red-400 font-medium">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>

            {/* Accept Terms Checkbox */}
            <div className="space-y-1 pt-1">
              <label className="flex items-start space-x-2 text-xs text-slate-400 cursor-pointer select-none">
                <input
                  {...register('acceptTerms')}
                  type="checkbox"
                  className="mt-0.5 w-4 h-4 rounded border-slate-800 bg-[#050505] text-cyan-500 focus:ring-cyan-500/20 cursor-pointer"
                />
                <span className="text-[11px] leading-tight">
                  I accept the <span className="text-cyan-400 font-semibold">Enterprise Telemetry Terms of Service</span> & Privacy Policy.
                </span>
              </label>
              {errors.acceptTerms && (
                <p className="text-[10px] text-red-400 font-medium">{errors.acceptTerms.message}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || !isValid}
              className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition-all shadow-lg cursor-pointer mt-2 ${
                isSubmitting || !isValid
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
                  : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-cyan-600/25 active:scale-[0.99]'
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-cyan-200" />
                  <span>Registering with Database API...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Already have account? Link */}
          <div className="mt-5 text-center pt-3 border-t border-slate-800/80">
            <p className="text-xs text-slate-400">
              Already registered?{' '}
              <button
                type="button"
                onClick={onBackToLogin}
                className="text-cyan-400 hover:text-cyan-300 font-bold underline transition-colors cursor-pointer ml-1"
              >
                Sign In
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
