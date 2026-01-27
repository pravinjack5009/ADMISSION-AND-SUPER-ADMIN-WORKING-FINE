import { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import ModuleGuard from '@/components/auth/ModuleGuard';
import api from '@/lib/axios';
import { BarChart, PieChart, Users, FileText, CheckCircle, Clock } from 'lucide-react';

export default function ReportsDashboard() {
    const [stats, setStats] = useState<any>(null);
    const [admissionStats, setAdmissionStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [studentRes, admissionRes] = await Promise.all([
                    api.get('/Student/stats'),
                    api.get('/Admission/stats')
                ]);
                setStats(studentRes.data);
                setAdmissionStats(admissionRes.data);
            } catch (error) {
                console.error("Failed to fetch reports", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <Layout><div className="p-8 text-center">Loading Reports...</div></Layout>;

    return (
        <ModuleGuard moduleName="Admissions">
            <Layout>
                <div className="max-w-7xl mx-auto space-y-8 pb-12">
                    <h1 className="text-2xl font-bold text-foreground">Admission & Student Reports</h1>

                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <StatCard label="Total Applications" value={admissionStats?.totalApplications || 0} icon={FileText} color="blue" />
                        <StatCard label="Admitted Students" value={admissionStats?.admitted || 0} icon={CheckCircle} color="green" />
                        <StatCard label="Pending Review" value={admissionStats?.pendingReview || 0} icon={Clock} color="orange" />
                        <StatCard label="Active Students" value={stats?.totalStudents || 0} icon={Users} color="indigo" />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Gender Distribution */}
                        <div className="bg-card border border-border rounded-xl p-6">
                            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                                <PieChart size={20} className="text-primary" /> Gender Distribution
                            </h3>
                            <div className="flex items-center justify-center gap-8 h-48">
                                <div className="space-y-2 text-center">
                                    <div className="w-16 h-40 bg-muted rounded-t-lg relative overflow-hidden mx-auto">
                                        <div
                                            className="absolute bottom-0 left-0 w-full bg-blue-500 transition-all duration-1000"
                                            style={{ height: `${(stats?.boys / stats?.totalStudents * 100) || 0}%` }}
                                        ></div>
                                    </div>
                                    <p className="font-bold text-blue-600">{stats?.boys} Boys</p>
                                </div>
                                <div className="space-y-2 text-center">
                                    <div className="w-16 h-40 bg-muted rounded-t-lg relative overflow-hidden mx-auto">
                                        <div
                                            className="absolute bottom-0 left-0 w-full bg-pink-500 transition-all duration-1000"
                                            style={{ height: `${(stats?.girls / stats?.totalStudents * 100) || 0}%` }}
                                        ></div>
                                    </div>
                                    <p className="font-bold text-pink-500">{stats?.girls} Girls</p>
                                </div>
                            </div>
                        </div>

                        {/* Admission Funnel */}
                        <div className="bg-card border border-border rounded-xl p-6">
                            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                                <BarChart size={20} className="text-primary" /> Admission Status
                            </h3>
                            <div className="space-y-4">
                                <FunnelBar label="Draft" count={admissionStats?.drafts} total={admissionStats?.totalApplications} color="bg-gray-400" />
                                <FunnelBar label="Submitted" count={admissionStats?.pendingReview} total={admissionStats?.totalApplications} color="bg-yellow-500" />
                                <FunnelBar label="Approved / Admitted" count={admissionStats?.admitted} total={admissionStats?.totalApplications} color="bg-green-500" />
                                <FunnelBar label="Rejected" count={admissionStats?.rejected} total={admissionStats?.totalApplications} color="bg-red-500" />
                            </div>
                        </div>
                    </div>

                    {/* Class Wise Strength */}
                    <div className="bg-card border border-border rounded-xl p-6">
                        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                            <Users size={20} className="text-primary" /> Class-wise Student Strength
                        </h3>
                        <div className="overflow-x-auto">
                            <div className="flex items-end gap-4 h-64 min-w-[600px] p-4 border-b border-border">
                                {stats?.classWise?.map((c: any) => (
                                    <div key={c.className} className="flex-1 flex flex-col items-center gap-2 group">
                                        <div className="relative w-full bg-muted rounded-t-lg h-full flex items-end overflow-hidden group-hover:bg-muted/80">
                                            <div
                                                className="w-full bg-primary/80 group-hover:bg-primary transition-all duration-700 rounded-t-lg relative"
                                                style={{ height: `${(c.count / (stats.totalStudents || 1) * 300)}%`, minHeight: '4px' }} // amplified scale
                                            >
                                                <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold text-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                                                    {c.count}
                                                </span>
                                            </div>
                                        </div>
                                        <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">Class {c.className}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </Layout>
        </ModuleGuard>
    );
}

function StatCard({ label, value, icon: Icon, color }: any) {
    const colorClasses: any = {
        blue: 'bg-blue-500/10 text-blue-600',
        green: 'bg-green-500/10 text-green-600',
        orange: 'bg-orange-500/10 text-orange-600',
        indigo: 'bg-indigo-500/10 text-indigo-600',
    };

    return (
        <div className="bg-card border border-border rounded-xl p-6 flex items-center gap-4">
            <div className={`p-3 rounded-full ${colorClasses[color]}`}>
                <Icon size={24} />
            </div>
            <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="text-2xl font-bold text-foreground">{value}</p>
            </div>
        </div>
    );
}

function FunnelBar({ label, count, total, color }: any) {
    const percent = total > 0 ? (count / total) * 100 : 0;
    return (
        <div className="space-y-1">
            <div className="flex justify-between text-xs">
                <span className="font-medium text-foreground">{label}</span>
                <span className="text-muted-foreground">{count} ({Math.round(percent)}%)</span>
            </div>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                <div className={`h-full ${color} transition-all duration-1000`} style={{ width: `${percent}%` }}></div>
            </div>
        </div>
    );
}
