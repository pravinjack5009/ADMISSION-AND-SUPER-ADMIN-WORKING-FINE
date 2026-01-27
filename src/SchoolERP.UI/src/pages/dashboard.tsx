import { useEffect, useState } from 'react';
import Layout from '@/components/layout/Layout';
import api from '@/lib/axios';
import { Loader2, School, Users, TrendingUp, Activity } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

interface DashboardStats {
    totalSchools: number;
    activeSchools: number;
    totalUsers: number;
    revenue: number;
    recentSchools: {
        schoolName: string;
        schoolCode: string;
        createdAt: string;
        isActive: boolean;
    }[];
}

export default function Dashboard() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/SuperAdmin/stats');
                setStats(response.data);
            } catch (err: any) {
                console.error("Failed to fetch stats", err);
                if (err.response?.status === 403) {
                    // Optional: You could set a specific UI state here if not redirecting immediately
                    // But the axios interceptor will handle the redirect.
                }
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const cards = [
        { title: 'Total Schools', value: stats?.totalSchools || 0, icon: School, color: 'text-blue-400', bg: 'bg-blue-400/10' },
        { title: 'Active Schools', value: stats?.activeSchools || 0, icon: Activity, color: 'text-green-400', bg: 'bg-green-400/10' },
        { title: 'Total Users', value: stats?.totalUsers || 0, icon: Users, color: 'text-purple-400', bg: 'bg-purple-400/10' },
        { title: 'Est. Revenue', value: `$${stats?.revenue || 0}`, icon: TrendingUp, color: 'text-indigo-400', bg: 'bg-indigo-400/10' },
    ];

    return (
        <Layout>
            <div className="space-y-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {cards.map((card, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="bg-card border border-border p-6 rounded-2xl shadow-sm dark:shadow-lg relative overflow-hidden group transition-colors duration-300"
                        >
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-muted-foreground text-sm font-medium">{card.title}</p>
                                    <h3 className="text-3xl font-bold mt-2 text-foreground">
                                        {loading ? <Loader2 className="animate-spin h-6 w-6" /> : card.value}
                                    </h3>
                                </div>
                                <div className={`p-3 rounded-xl ${card.bg.replace('400/10', '100 dark:bg-opacity-10')}`}>
                                    <card.icon className={`h-6 w-6 ${card.color.replace('400', '600 dark:text-400')}`} />
                                </div>
                            </div>
                            {/* Glow Effect */}
                            <div className={`absolute -right-4 -bottom-4 h-24 w-24 rounded-full ${card.bg} blur-2xl opacity-50 group-hover:opacity-100 transition-opacity`}></div>
                        </motion.div>
                    ))}
                </div>

                {/* Recent Schools Table */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 bg-card border border-border rounded-2xl overflow-hidden shadow-sm transition-colors duration-300">
                        <div className="p-6 border-b border-border flex justify-between items-center bg-muted/30">
                            <h2 className="text-lg font-bold text-foreground">Recent Schools</h2>
                            <Link href="/schools">
                                <span className="text-xs text-indigo-400 hover:text-indigo-300 font-medium transition-colors cursor-pointer">View All</span>
                            </Link>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="text-left text-xs text-muted-foreground uppercase tracking-wider bg-muted/20">
                                        <th className="px-6 py-4 font-medium">School Name</th>
                                        <th className="px-6 py-4 font-medium">Code</th>
                                        <th className="px-6 py-4 font-medium">Date</th>
                                        <th className="px-6 py-4 font-medium">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {stats?.recentSchools && stats.recentSchools.length > 0 ? (
                                        stats.recentSchools.map((school, idx) => (
                                            <tr key={idx} className="hover:bg-muted/30 transition-colors group">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xs group-hover:scale-110 transition-transform">
                                                            <School size={16} />
                                                        </div>
                                                        <span className="font-medium text-foreground text-sm">{school.schoolName}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-muted-foreground font-mono text-xs">{school.schoolCode}</td>
                                                <td className="px-6 py-4 text-muted-foreground text-sm">{new Date(school.createdAt).toLocaleDateString()}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${school.isActive ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                                                        {school.isActive ? 'ACTIVE' : 'SUSPENDED'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={4} className="p-8 text-center text-muted-foreground text-sm">
                                                No schools registered yet.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-indigo-900/20 to-purple-900/20 border border-indigo-500/20 rounded-2xl p-6">
                        <h3 className="text-lg font-bold mb-2">Quick Actions</h3>
                        <p className="text-gray-400 text-sm mb-6">Manage your platform efficiently.</p>

                        <div className="space-y-6">
                            <Link href="/schools/new">
                                <button className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-colors shadow-lg shadow-indigo-500/20">
                                    + Add New School
                                </button>
                            </Link>

                            <Link href="/audit">
                                <button className="w-full py-3 bg-card hover:bg-accent text-foreground rounded-xl font-medium transition-colors border border-border">
                                    View Audit Logs
                                </button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
