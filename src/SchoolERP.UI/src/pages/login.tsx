import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/router';
import { Loader2, ArrowRight, Building2, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '@/lib/axios';

export default function LoginPage() {
    const router = useRouter();
    const { register, handleSubmit, formState: { errors } } = useForm();
    const [isLoading, setIsLoading] = useState(false);
    const [serverError, setServerError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [showDeactivatedModal, setShowDeactivatedModal] = useState(false);

    const onSubmit = async (data: any) => {
        setIsLoading(true);
        setServerError('');
        await new Promise(resolve => setTimeout(resolve, 800)); // Animation delay

        try {
            const response = await api.post('/Auth/login', data);
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data));
            const userType = response.data.userType.toString();
            // Role-Based Redirection
            if (userType === 'SuperAdmin' || userType === '0') {
                router.push('/dashboard');
            } else if (userType === 'SchoolAdmin' || userType === '1') {
                router.push('/school-admin/dashboard');
            } else if (userType === 'Student') {
                router.push('/student/dashboard');
            } else {
                router.push('/dashboard');
            }
        } catch (err: any) {
            console.error(err);
            if (err.response && err.response.status === 403) {
                setShowDeactivatedModal(true);
            } else if (err.response && err.response.status === 401) {
                setServerError('Invalid credentials');
            } else {
                setServerError('Connection error. Please try again.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (

        <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4 font-sans selection:bg-primary/30 transition-colors duration-300">
            {/* Deactivated Modal */}
            {showDeactivatedModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-card border border-destructive/30 p-8 rounded-3xl max-w-md w-full shadow-2xl relative transition-colors duration-300"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-6 text-destructive border border-destructive/20">
                            <Building2 size={32} />
                        </div>
                        <h3 className="text-2xl font-bold text-center text-foreground mb-2">Account Deactivated</h3>
                        <p className="text-gray-400 text-center mb-8">
                            This school account has been suspended by the platform administrator. Access is currently restricted.
                        </p>
                        <button
                            onClick={() => window.location.reload()}
                            className="w-full py-3 bg-destructive hover:bg-destructive/90 text-destructive-foreground font-bold rounded-xl transition-colors shadow-lg shadow-destructive/20 active:scale-95 transform duration-100"
                        >
                            Understood
                        </button>
                    </motion.div>
                </div>
            )}

            <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="max-w-[1200px] w-full grid grid-cols-1 lg:grid-cols-2 bg-card rounded-3xl overflow-hidden shadow-2xl dark:shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-border transition-colors duration-300"
            >
                {/* Left Panel - Branding */}
                <div className="relative p-12 lg:p-16 flex flex-col justify-between overflow-hidden group">
                    {/* Dynamic Background */}
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-[#0F0F16] to-[#0F0F16] z-0"></div>
                    <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-indigo-600/20 blur-[120px] rounded-full mix-blend-screen animate-blob"></div>
                    <div className="absolute bottom-[-20%] right-[-20%] w-[80%] h-[80%] bg-blue-600/10 blur-[120px] rounded-full mix-blend-screen animate-blob animation-delay-2000"></div>

                    {/* Content */}
                    <div className="relative z-10">
                        <motion.div
                            initial={{ x: -20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="flex items-center gap-3 mb-20"
                        >
                            <div className="h-10 w-10 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/10">
                                <Building2 className="text-indigo-400 h-6 w-6" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg tracking-tight text-white leading-tight">Future Wisdom</h3>
                                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold">International School</p>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.3 }}
                        >
                            <h1 className="text-5xl font-bold mb-4 leading-tight">
                                Welcome to <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-blue-400">School ERP</span>
                            </h1>
                            <p className="text-gray-400 text-lg max-w-sm leading-relaxed">
                                A seamless, secure, and smart platform for modern education management.
                            </p>
                        </motion.div>
                    </div>

                    <div className="relative z-10 text-sm text-gray-500 flex gap-6 mt-12">
                        <a href="#" className="hover:text-indigo-400 transition-colors">Privacy Policy</a>
                        <a href="#" className="hover:text-indigo-400 transition-colors">Terms of User</a>
                        <span className="ml-auto opacity-50">&copy; 2026</span>
                    </div>
                </div>

                {/* Right Panel - Login Form */}
                <div className="p-12 lg:p-24 flex flex-col justify-center bg-card relative transition-colors duration-300">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                    >
                        <div className="mb-10">
                            <h2 className="text-3xl font-bold mb-2 text-foreground">Sign In</h2>
                            <p className="text-muted-foreground">Access your administrative dashboard</p>
                        </div>

                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                            {/* Username */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-foreground ml-1">Username or Email</label>
                                <input
                                    {...register("username", { required: "Username is required" })}
                                    type="text"
                                    className="w-full bg-input border border-border rounded-xl px-5 py-4 text-foreground placeholder-muted-foreground focus:outline-none focus:border-ring focus:ring-1 focus:ring-ring transition-all duration-300"
                                    placeholder="Enter your username"
                                    autoComplete="off"
                                />
                                {errors.username && <p className="text-xs text-destructive ml-1">{errors.username?.message as string}</p>}
                            </div>

                            {/* Password */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-foreground ml-1">Password</label>
                                <div className="relative">
                                    <input
                                        {...register("password", { required: "Password is required" })}
                                        type={showPassword ? "text" : "password"}
                                        className="w-full bg-input border border-border rounded-xl px-5 py-4 text-foreground placeholder-muted-foreground focus:outline-none focus:border-ring focus:ring-1 focus:ring-ring transition-all duration-300 pr-12"
                                        placeholder="Enter your password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                                {errors.password && <p className="text-xs text-destructive ml-1">{errors.password?.message as string}</p>}
                            </div>

                            {/* Error Message */}
                            {serverError && (
                                <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-xl text-destructive text-sm text-center">
                                    {serverError}
                                </div>
                            )}

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_30px_rgba(79,70,229,0.5)] disabled:opacity-70 disabled:cursor-not-allowed group"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        <span>Signing In...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Log In</span>
                                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>
                        </form>

                        <p className="text-center text-muted-foreground mt-8 text-sm">
                            Don't have an account? <a href="#" className="text-primary hover:underline decoration-primary/30 underline-offset-4">Contact Support</a>
                        </p>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
}
