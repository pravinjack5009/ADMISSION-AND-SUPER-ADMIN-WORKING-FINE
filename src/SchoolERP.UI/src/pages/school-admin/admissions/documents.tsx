import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '@/components/layout/Layout';
import ModuleGuard from '@/components/auth/ModuleGuard';
import api from '@/lib/axios';
import { Search, User, FileText, CheckCircle, AlertCircle } from 'lucide-react';

export default function DocumentManagement() {
    const router = useRouter();
    const [admissions, setAdmissions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchAdmissions();
        }, 500);
        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    const fetchAdmissions = async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (searchTerm) params.search = searchTerm;

            // Reusing Admission List API
            const res = await api.get('/Admission', { params });
            // Filter only submitted or verified applications for document management
            const relevantAdmissions = res.data.filter((a: any) => a.status >= 0); // Draft onwards
            setAdmissions(relevantAdmissions);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <ModuleGuard moduleName="Admissions">
            <Layout>
                <div className="max-w-6xl mx-auto space-y-6 pb-12">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-foreground">Document Management</h1>
                            <p className="text-muted-foreground text-sm">Upload and verify admission documents</p>
                        </div>
                    </div>

                    {/* Search */}
                    <div className="bg-card p-4 rounded-xl border border-border shadow-sm">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                            <input
                                type="text"
                                placeholder="Search applicant by name or application no..."
                                className="w-full pl-10 pr-4 py-3 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* List */}
                    <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-muted/50 border-b border-border">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold text-muted-foreground">Applicant</th>
                                        <th className="px-6 py-4 font-semibold text-muted-foreground">Application No</th>
                                        <th className="px-6 py-4 font-semibold text-muted-foreground">Status</th>
                                        <th className="px-6 py-4 font-semibold text-muted-foreground text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {loading ? (
                                        <tr><td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">Loading...</td></tr>
                                    ) : admissions.length === 0 ? (
                                        <tr><td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">No applications found</td></tr>
                                    ) : (
                                        admissions.map((admission) => (
                                            <tr key={admission.admissionId} className="hover:bg-muted/30 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center overflow-hidden">
                                                            {admission.studentPhotoUrl ? (
                                                                <img src={admission.studentPhotoUrl} alt="" className="w-full h-full object-cover" />
                                                            ) : (
                                                                <User size={18} className="text-muted-foreground" />
                                                            )}
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-foreground">{admission.firstName} {admission.lastName}</p>
                                                            <p className="text-xs text-muted-foreground">Class {admission.classApplied}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 font-mono text-muted-foreground">{admission.applicationNo}</td>
                                                <td className="px-6 py-4">
                                                    {admission.status === 2 ? (
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                                                            <CheckCircle size={12} /> Verified
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                                                            <AlertCircle size={12} /> Pending Verification
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button
                                                        onClick={() => router.push(`/school-admin/admissions/${admission.admissionId}?view=documents`)}
                                                        className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg text-xs font-medium transition-colors"
                                                    >
                                                        <FileText size={16} /> Manage Documents
                                                    </button>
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
        </ModuleGuard>
    );
}
