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
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  HelpCircle,
  X,
  Loader2,
  CheckCircle2,
} from 'lucide-react';

// Validation Schema with Zod
const loginSchema = z.object({
  email: z.string().min(1, 'Email or Username is required').email('Please enter a valid email address'),
  password: z.string().min(4, 'Password must be at least 4 characters long'),
  rememberMe: z.boolean().optional(),
  role: z.string().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;

interface LoginPageProps {
  onNavigateToRegister?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigateToRegister }) => {
  const { login } = useAuth();
  const { addToast } = useUIStore();
  const [showPassword, setShowPassword] = useState(false);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [resetEmailSent, setResetEmailSent] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isValid },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: true,
      role: 'SRE Lead',
    },
    mode: 'onChange',
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      await login(data.email, data.password, data.role);
      addToast({
        type: 'success',
        title: 'Authentication Successful',
        message: `Welcome back! Redirecting to Enterprise Telemetry Dashboard...`,
      });
    } catch (error: any) {
      console.error('Login error:', error);
      const status = error.status || 401;
      let msg = 'Invalid credentials or expired session.';
      if (status === 404) msg = 'Authentication service endpoint not found.';
      if (status === 500) msg = 'Internal telemetry server error. Please try again.';
      if (status === 0 || error.message?.includes('NetworkError')) msg = 'Network timeout. Check backend connectivity.';

      addToast({
        type: 'error',
        title: `Login Failed (${status})`,
        message: msg,
      });
    }
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) return;
    setResetEmailSent(true);
    addToast({
      type: 'info',
      title: 'Reset Instructions Dispatched',
      message: `If an SRE account exists for ${resetEmail}, a secure token reset link was sent.`,
    });
  };

  return (
    <div className="relative min-h-screen w-full bg-[#030712] text-slate-100 flex items-center justify-center p-4 overflow-hidden select-none">
      {/* Canvas Pixel Stars Animated Background */}
      <PixelStarsBackground starCount={220} speed={0.45} />

      {/* Center Glassmorphism Login Container */}
      <div className="relative z-10 w-full max-w-md">
        {/* Ambient Top Glow Halo */}
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-64 h-24 bg-gradient-to-r from-blue-600/30 to-cyan-400/30 blur-3xl pointer-events-none rounded-full" />

        <div className="bg-[#0a0a0a]/90 backdrop-blur-2xl border border-slate-800/90 hover:border-cyan-500/40 rounded-[20px] p-8 shadow-2xl shadow-cyan-950/50 hover:shadow-cyan-500/10 relative overflow-hidden transition-all duration-300">
          {/* Decorative Corner Accent Grid */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-cyan-500/10 via-blue-500/5 to-transparent rounded-tr-[20px] pointer-events-none" />

          {/* Header Branding */}
          <div className="text-center space-y-3 mb-7">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 p-0.5 shadow-lg shadow-cyan-500/25 ring-1 ring-cyan-400/40">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Activity className="w-6 h-6 text-cyan-400 animate-pulse" />
              </div>
            </div>

            <div>
              <h1 className="text-2xl font-black tracking-tight text-white flex items-center justify-center gap-2">
                Log Anomaly Explainer
              </h1>
              <p className="text-xs text-slate-400 mt-1 flex items-center justify-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>Enterprise Observability & Gemini RAG Platform</span>
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                <span>Enterprise Email or Username</span>
                {errors.email && (
                  <span className="text-[11px] text-red-400 font-medium animate-in fade-in">
                    {errors.email.message}
                  </span>
                )}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  {...register('email')}
                  type="text"
                  placeholder="name@enterprise.corp"
                  className={`w-full bg-[#050505] border ${
                    errors.email ? 'border-red-500 focus:ring-red-500' : 'border-slate-800 focus:border-cyan-500 focus:ring-cyan-500/20'
                  } text-slate-100 text-xs rounded-xl pl-9 pr-3 py-2.5 outline-none focus:ring-2 transition-all placeholder:text-slate-600 font-mono`}
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">Password</label>
                <button
                  type="button"
                  onClick={() => setIsForgotPasswordOpen(true)}
                  className="text-[11px] text-cyan-400 hover:text-cyan-300 hover:underline transition-colors cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  className={`w-full bg-[#050505] border ${
                    errors.password ? 'border-red-500 focus:ring-red-500' : 'border-slate-800 focus:border-cyan-500 focus:ring-cyan-500/20'
                  } text-slate-100 text-xs rounded-xl pl-9 pr-9 py-2.5 outline-none focus:ring-2 transition-all placeholder:text-slate-600 font-mono`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-[11px] text-red-400 font-medium animate-in fade-in">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Remember Me & SS0 Check */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center space-x-2 text-xs text-slate-400 cursor-pointer select-none">
                <input
                  {...register('rememberMe')}
                  type="checkbox"
                  className="w-4 h-4 rounded border-slate-800 bg-[#050505] text-cyan-500 focus:ring-cyan-500/20 cursor-pointer"
                />
                <span>Remember session (24h JWT)</span>
              </label>

              <div className="flex items-center text-[10px] text-emerald-400 font-mono gap-1">
                <ShieldCheck className="w-3 h-3" />
                <span>mTLS Secured</span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || !isValid}
              className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition-all shadow-lg cursor-pointer ${
                isSubmitting || !isValid
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
                  : 'bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-cyan-600/25 active:scale-[0.99]'
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-cyan-200" />
                  <span>Authenticating with SSO API...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Admin Console</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Create Account Button */}
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={onNavigateToRegister}
                className="w-full py-2.5 rounded-xl font-bold text-xs border border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-900/60 text-cyan-200 transition-all cursor-pointer flex items-center justify-center space-x-2"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Create Account / Register</span>
              </button>
            </div>
          </form>

          {/* Footer Info */}
          <div className="mt-6 pt-4 border-t border-slate-800/80 text-[10px] text-slate-500 flex items-center justify-between">
            <span>Enterprise Log Anomaly Explainer v2.4</span>
            <span className="font-mono text-cyan-400/80">PROD-US-EAST</span>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal Dialog */}
      {isForgotPasswordOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-[#0a0a0a] border border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl relative space-y-4">
            <button
              onClick={() => {
                setIsForgotPasswordOpen(false);
                setResetEmailSent(false);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-800/80 flex items-center justify-center text-cyan-400">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-100">Reset Account Access</h3>
                <p className="text-xs text-slate-400">Enterprise SRE Credentials Recovery</p>
              </div>
            </div>

            {resetEmailSent ? (
              <div className="bg-emerald-950/60 border border-emerald-800/80 text-emerald-200 p-4 rounded-xl text-xs space-y-2">
                <div className="flex items-center space-x-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Reset Request Received</span>
                </div>
                <p className="text-slate-300">
                  If an active account exists for <span className="font-mono text-emerald-300">{resetEmail}</span>, an instruction payload has been dispatched to your administrator.
                </p>
                <button
                  type="button"
                  onClick={() => setIsForgotPasswordOpen(false)}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 py-1.5 rounded-lg font-bold text-xs mt-2 transition-colors cursor-pointer"
                >
                  Back to Login
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotPasswordSubmit} className="space-y-3">
                <p className="text-xs text-slate-300">
                  Enter your registered enterprise email address below to initiate token reset with SRE Security.
                </p>
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="engineer@enterprise.corp"
                  className="w-full bg-[#050505] border border-slate-800 text-slate-100 text-xs rounded-xl px-3 py-2 outline-none focus:border-cyan-500 font-mono"
                />
                <button
                  type="submit"
                  className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs py-2 rounded-xl transition-all shadow-md shadow-cyan-900/30 cursor-pointer"
                >
                  Send Reset Token
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
