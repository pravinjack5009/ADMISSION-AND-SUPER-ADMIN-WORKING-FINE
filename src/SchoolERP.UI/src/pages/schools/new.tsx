import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/router';
import { ArrowLeft, Loader2, Building2, UserCircle, MapPin, Mail, ShieldCheck } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import api from '@/lib/axios';
import { motion } from 'framer-motion';

export default function CreateSchool() {
    const router = useRouter();
    const { register, handleSubmit, formState: { errors } } = useForm();
    const [isLoading, setIsLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

    const onSubmit = async (data: any) => {
        setIsLoading(true);
        setStatusMessage({ type: '', text: '' });

        try {
            await api.post('/SuperAdmin/schools', data);
            setStatusMessage({ type: 'success', text: 'School created successfully!' });
            setTimeout(() => router.push('/schools'), 1500);
        } catch (err: any) {
            setStatusMessage({
                type: 'error',
                text: err.response?.data?.error || 'Failed to create school.'
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Layout>
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex items-center gap-4 mb-8">
                    <button
                        onClick={() => router.back()}
                        className="p-2 bg-card hover:bg-muted rounded-xl transition-colors border border-border"
                    >
                        <ArrowLeft size={20} className="text-foreground" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">Onboard New School</h1>
                        <p className="text-muted-foreground text-sm">Create a new tenant and assign an administrator.</p>
                    </div>
                </div>

                {/* Form Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-card border border-border rounded-2xl p-8 shadow-xl"
                >
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">

                        {/* School Details Section */}
                        <div className="space-y-6">
                            <h3 className="text-lg font-bold text-primary flex items-center gap-2">
                                <Building2 size={20} /> School Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">School Name</label>
                                    <input
                                        {...register("schoolName", { required: "School Name is required" })}
                                        className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:border-ring"
                                        placeholder="e.g. Future Wisdom High"
                                    />
                                    {errors.schoolName && <span className="text-xs text-red-400">{errors.schoolName.message as string}</span>}
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">School Code (Unique)</label>
                                    <input
                                        {...register("schoolCode", { required: "School Code is required" })}
                                        className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:border-ring uppercase"
                                        placeholder="e.g. FWIS01"
                                    />
                                    {errors.schoolCode && <span className="text-xs text-red-400">{errors.schoolCode.message as string}</span>}
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <label className="text-sm font-medium text-muted-foreground">Address</label>
                                    <div className="relative">
                                        <MapPin className="absolute left-4 top-3.5 text-muted-foreground" size={18} />
                                        <input
                                            {...register("address")}
                                            className="w-full bg-input border border-border rounded-xl pl-12 pr-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:border-ring"
                                            placeholder="123 Education Lane, Smart City"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="h-px bg-border w-full"></div>

                        {/* Admin Details Section */}
                        <div className="space-y-6">
                            <h3 className="text-lg font-bold text-green-500 flex items-center gap-2">
                                <ShieldCheck size={20} /> Primary Administrator
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">Admin Username</label>
                                    <div className="relative">
                                        <UserCircle className="absolute left-4 top-3.5 text-muted-foreground" size={18} />
                                        <input
                                            {...register("adminUsername", { required: "Admin Username is required" })}
                                            className="w-full bg-input border border-border rounded-xl pl-12 pr-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:border-ring"
                                            placeholder="admin_fwis"
                                        />
                                    </div>
                                    {errors.adminUsername && <span className="text-xs text-red-400">{errors.adminUsername.message as string}</span>}
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">Contact Email</label>
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-3.5 text-muted-foreground" size={18} />
                                        <input
                                            {...register("primaryContactEmail", { required: "Email is required" })}
                                            type="email"
                                            className="w-full bg-input border border-border rounded-xl pl-12 pr-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:border-ring"
                                            placeholder="principal@school.com"
                                        />
                                    </div>
                                    {errors.primaryContactEmail && <span className="text-xs text-red-400">{errors.primaryContactEmail.message as string}</span>}
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <label className="text-sm font-medium text-muted-foreground">Initial Password</label>
                                    <input
                                        {...register("adminPassword", { required: "Password is required", minLength: { value: 6, message: "Min 6 chars" } })}
                                        type="text"
                                        className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:border-ring"
                                        placeholder="Set a strong temporary password"
                                    />
                                    {errors.adminPassword && <span className="text-xs text-red-400">{errors.adminPassword.message as string}</span>}
                                </div>
                            </div>
                        </div>

                        {/* Status Message */}
                        {statusMessage.text && (
                            <div className={`p-4 rounded-xl text-center text-sm font-medium ${statusMessage.type === 'success' ? 'bg-green-500/10 text-green-500' : 'bg-destructive/10 text-destructive'}`}>
                                {statusMessage.text}
                            </div>
                        )}

                        {/* Submit Actions */}
                        <div className="flex justify-end gap-4 pt-4">
                            <button
                                type="button"
                                onClick={() => router.back()}
                                className="px-6 py-3 rounded-xl hover:bg-muted text-muted-foreground font-medium transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="px-8 py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-bold shadow-lg shadow-primary/20 flex items-center gap-2 transition-all disabled:opacity-50"
                            >
                                {isLoading ? <Loader2 className="animate-spin h-5 w-5" /> : 'Create School'}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </div>
        </Layout>
    );
}
