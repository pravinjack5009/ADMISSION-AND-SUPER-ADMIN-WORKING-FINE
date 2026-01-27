import { useEffect, useState } from 'react';
import Layout from '@/components/layout/Layout';
import api from '@/lib/axios';
import { Users, GraduationCap, BookOpen, Clock, Loader2, TrendingUp, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SchoolAdminDashboard() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await api.get('/SchoolAdmin/stats');
            setStats(response.data);
        } catch (err) {
            console.error("Failed to fetch dashboard stats", err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Layout>
                <div className="flex h-[80vh] items-center justify-center">
                    <Loader2 className="animate-spin text-indigo-500" size={32} />
                </div>
            </Layout>
        );
    }

    const StatCard = ({ title, value, icon: Icon, color, delay }: any) => (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay }}
            className="p-6 rounded-2xl bg-card border border-border relative overflow-hidden group hover:border-ring/30 transition-all duration-300 shadow-sm dark:shadow-none"
        >
            <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity ${color}`}>
                <Icon size={48} />
            </div>
            <div className="relative z-10">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${color} bg-opacity-10 dark:bg-opacity-20`}>
                    <Icon size={24} className={color.replace('bg-', 'text-')} />
                </div>
                <h3 className="text-muted-foreground text-sm font-medium">{title}</h3>
                <p className="text-3xl font-bold text-foreground mt-1">{value}</p>
            </div>
        </motion.div>
    );

    return (
        <Layout>
            <div className="space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">
                            {stats?.schoolName ? stats.schoolName : 'School Dashboard'}
                        </h1>
                        <p className="text-muted-foreground text-sm">Welcome back, Administrator.</p>
                    </div>
                    <div className="flex items-center gap-2 bg-card border border-border rounded-xl px-4 py-2 shadow-sm dark:shadow-none">
                        <Clock size={16} className="text-primary" />
                        <span className="text-sm text-foreground">{new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard
                        title="Total Students"
                        value={stats?.studentCount || 0}
                        icon={GraduationCap}
                        color="text-blue-400 bg-blue-500"
                        delay={0.1}
                    />
                    <StatCard
                        title="Total Staff"
                        value={stats?.staffCount || 0}
                        icon={Users}
                        color="text-purple-400 bg-purple-500"
                        delay={0.2}
                    />
                    <StatCard
                        title="Active Classes"
                        value={stats?.totalClasses || 0}
                        icon={BookOpen}
                        color="text-emerald-400 bg-emerald-500"
                        delay={0.3}
                    />
                    <StatCard
                        title="Admissions Pending"
                        value={stats?.pendingAdmissions || 0}
                        icon={TrendingUp}
                        color="text-orange-400 bg-orange-500"
                        delay={0.4}
                    />
                </div>

                {/* Quick Actions & Recent Activity (Placeholder for Phase 17b) */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Welcome / Quick Actions */}
                    {/* Welcome / Quick Actions */}
                    <div className="lg:col-span-2 bg-card border border-border rounded-2xl p-6 shadow-sm dark:shadow-none">
                        <h2 className="text-lg font-bold text-foreground mb-4">Quick Actions</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {['New Admission', 'Add Staff', 'Collect Fees', 'Create Class', 'Send Notification', 'Download Report'].map((action, i) => (
                                <button key={i} className="flex flex-col items-center justify-center p-4 rounded-xl bg-background hover:bg-muted border border-border transition-colors gap-2 group">
                                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                        <AlertCircle size={20} />
                                    </div>
                                    <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">{action}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Notice Board */}
                    {/* Notice Board */}
                    <div className="bg-card border border-border rounded-2xl p-6 shadow-sm dark:shadow-none">
                        <h2 className="text-lg font-bold text-foreground mb-4">Notice Board</h2>
                        <div className="space-y-4">
                            <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                                <span className="text-xs text-yellow-500 font-bold px-2 py-0.5 rounded bg-yellow-500/20 mb-2 inline-block">Important</span>
                                <p className="text-sm text-foreground">Staff meeting scheduled for Friday at 3 PM.</p>
                            </div>
                            <div className="p-3 rounded-lg bg-background border border-border">
                                <span className="text-xs text-primary font-bold px-2 py-0.5 rounded bg-primary/10 mb-2 inline-block">System</span>
                                <p className="text-sm text-foreground">Monthly attendance report is ready for download.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
