import { useState, useEffect } from 'react';
import Link from 'next/link';
import Layout from '@/components/layout/Layout';
import { UserPlus, Search, Filter, FileText, CheckCircle, Clock, XCircle, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import ModuleGuard from '@/components/auth/ModuleGuard';
import api from '@/lib/axios';

interface AdmissionStats {
    totalApplications: number;
    pendingReview: number;
    admitted: number;
    drafts: number;
    rejected: number;
}

interface Admission {
    admissionId: string;
    applicationNo: string;
    firstName: string;
    lastName: string;
    classApplied: string;
    status: number; // Enum
    createdAt: string;
}

const STATUS_MAP: Record<number, { label: string, color: string }> = {
    0: { label: 'Draft', color: 'bg-gray-100 text-gray-700' },
    1: { label: 'Submitted', color: 'bg-blue-100 text-blue-700' },
    2: { label: 'UnderReview', color: 'bg-orange-100 text-orange-700' },
    3: { label: 'Approved', color: 'bg-green-100 text-green-700' },
    4: { label: 'Rejected', color: 'bg-red-100 text-red-700' }
};

export default function AdmissionsDashboard() {
    const [stats, setStats] = useState<AdmissionStats>({ totalApplications: 0, pendingReview: 0, admitted: 0, drafts: 0, rejected: 0 });
    const [admissions, setAdmissions] = useState<Admission[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [statsRes, listRes] = await Promise.all([
                api.get('/Admission/stats'),
                api.get('/Admission')
            ]);
            setStats(statsRes.data);
            setAdmissions(listRes.data);
        } catch (error) {
            console.error("Failed to fetch dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredAdmissions = admissions.filter(adm =>
        (adm.firstName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (adm.lastName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (adm.applicationNo?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (adm.classApplied?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );

    return (
        <ModuleGuard moduleName="Admissions">
            <Layout>
                <div className="space-y-8">
                    {/* Header */}
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-foreground">Admissions</h1>
                            <p className="text-muted-foreground text-sm">Manage new student enrollments and enquiries.</p>
                        </div>
                        <Link href="/school-admin/admissions/new">
                            <button className="px-6 py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-bold shadow-lg shadow-primary/20 flex items-center gap-2 transition-all">
                                <UserPlus size={20} />
                                New Admission
                            </button>
                        </Link>
                    </div>

                    {/* Stats Overview */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        {[
                            { title: 'Total Applications', value: stats.totalApplications, icon: FileText, color: 'text-blue-400', bg: 'bg-blue-500/10' },
                            { title: 'Pending Review', value: stats.pendingReview, icon: Clock, color: 'text-orange-400', bg: 'bg-orange-500/10' },
                            { title: 'Admitted', value: stats.admitted, icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                            { title: 'Drafts', value: stats.drafts, icon: AlertCircle, color: 'text-gray-400', bg: 'bg-gray-500/10' },
                        ].map((stat, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                className="bg-card border border-border p-6 rounded-2xl relative overflow-hidden"
                            >
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-muted-foreground text-sm font-medium">{stat.title}</p>
                                        <h3 className="text-3xl font-bold text-foreground mt-2">{loading ? '-' : stat.value}</h3>
                                    </div>
                                    <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                                        <stat.icon size={24} />
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Recent Applications List (Placeholder) */}
                    <div className="bg-card border border-border rounded-2xl overflow-hidden">
                        <div className="p-6 border-b border-border flex justify-between items-center">
                            <h2 className="text-lg font-bold text-foreground">Recent Applications</h2>
                            <div className="flex gap-2">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                                    <input
                                        type="text"
                                        placeholder="Search student..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="bg-input border border-border rounded-lg pl-10 pr-4 py-2 text-sm text-foreground focus:outline-none focus:border-ring"
                                    />
                                </div>
                                <button className="p-2 bg-input border border-border rounded-lg text-muted-foreground hover:text-foreground transition-colors">
                                    <Filter size={18} />
                                </button>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold">Application No</th>
                                        <th className="px-6 py-4 font-semibold">Student Name</th>
                                        <th className="px-6 py-4 font-semibold">Class</th>
                                        <th className="px-6 py-4 font-semibold">Date</th>
                                        <th className="px-6 py-4 font-semibold">Status</th>
                                        <th className="px-6 py-4 font-semibold">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border text-sm">
                                    {loading ? (
                                        <tr><td colSpan={6} className="text-center py-8 text-muted-foreground">Loading...</td></tr>
                                    ) : filteredAdmissions.length === 0 ? (
                                        <tr><td colSpan={6} className="text-center py-8 text-muted-foreground">No applications found.</td></tr>
                                    ) : (
                                        filteredAdmissions.map((adm) => (
                                            <tr key={adm.admissionId} className="hover:bg-muted/10 transition-colors">
                                                <td className="px-6 py-4 font-mono text-xs">{adm.applicationNo}</td>
                                                <td className="px-6 py-4 font-medium text-foreground">{adm.firstName} {adm.lastName}</td>
                                                <td className="px-6 py-4 text-muted-foreground">{adm.classApplied}</td>
                                                <td className="px-6 py-4 text-muted-foreground">{new Date(adm.createdAt).toLocaleDateString()}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${STATUS_MAP[adm.status]?.color || 'bg-gray-100 text-gray-500'}`}>
                                                        {STATUS_MAP[adm.status]?.label || 'Unknown'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <Link href={`/school-admin/admissions/${adm.admissionId}`}>
                                                        <span className="text-primary hover:underline cursor-pointer">View</span>
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </Layout>
        </ModuleGuard >
    );
}
