import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '@/components/layout/Layout';
import ModuleGuard from '@/components/auth/ModuleGuard';
import api from '@/lib/axios';
import { Search, User, FileText, Award } from 'lucide-react';

export default function CertificatesPage() {
    const router = useRouter();
    const [students, setStudents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchStudents();
        }, 500);
        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    const fetchStudents = async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (searchTerm) params.search = searchTerm;

            // Reusing Student Search API
            const res = await api.get('/Student', { params });
            setStudents(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const [selectedStudent, setSelectedStudent] = useState<any>(null);

    const handleIssueClick = (student: any) => {
        setSelectedStudent(student);
    };

    const handleTypeSelect = (type: string) => {
        if (!selectedStudent) return;
        router.push(`/school-admin/students/${selectedStudent.studentId}?view=certificates&type=${type}&autoprint=true`);
    };

    return (
        <ModuleGuard moduleName="Admissions">
            <Layout>
                <div className="max-w-6xl mx-auto space-y-6 pb-12 relative">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-foreground">Certificate Management</h1>
                            <p className="text-muted-foreground text-sm">Issue Transfer, Bonafide, and Study Certificates</p>
                        </div>
                    </div>

                    {/* Search */}
                    <div className="bg-card p-4 rounded-xl border border-border shadow-sm">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                            <input
                                type="text"
                                placeholder="Search student by name or admission no to issue certificate..."
                                className="w-full pl-10 pr-4 py-3 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Student List for Certificates */}
                    <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-muted/50 border-b border-border">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold text-muted-foreground">Student</th>
                                        <th className="px-6 py-4 font-semibold text-muted-foreground">Admission No</th>
                                        <th className="px-6 py-4 font-semibold text-muted-foreground">Class</th>
                                        <th className="px-6 py-4 font-semibold text-muted-foreground text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {loading ? (
                                        <tr><td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">Loading...</td></tr>
                                    ) : students.length === 0 ? (
                                        <tr><td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">No students found</td></tr>
                                    ) : (
                                        students.map((student) => (
                                            <tr key={student.studentId} className="hover:bg-muted/30 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center overflow-hidden">
                                                            {student.studentPhotoUrl ? (
                                                                <img src={student.studentPhotoUrl} alt="" className="w-full h-full object-cover" />
                                                            ) : (
                                                                <User size={18} className="text-muted-foreground" />
                                                            )}
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-foreground">{student.firstName} {student.lastName}</p>
                                                            <p className="text-xs text-muted-foreground">{student.gender}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 font-mono text-muted-foreground">{student.admissionNo}</td>
                                                <td className="px-6 py-4">
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                                                        {student.className} - {student.sectionName}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button
                                                        onClick={() => handleIssueClick(student)}
                                                        className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium transition-colors shadow-sm shadow-indigo-200"
                                                    >
                                                        <Award size={16} /> Issue Certificate
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Selection Modal */}
                    {selectedStudent && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                            <div className="bg-white dark:bg-[#1a1a24] rounded-2xl shadow-2xl w-full max-w-md p-6 animate-in zoom-in-95 duration-200 border border-gray-200 dark:border-white/10">
                                <h2 className="text-xl font-bold mb-2">Select Certificate Type</h2>
                                <p className="text-muted-foreground text-sm mb-6">Choose the type of certificate to issue for <span className="font-semibold text-foreground">{selectedStudent.firstName}</span>.</p>

                                <div className="space-y-3">
                                    <button onClick={() => handleTypeSelect('Study')} className="w-full flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-white/10 hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-all group">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-indigo-100 dark:bg-indigo-500/20 rounded-lg text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
                                                <FileText size={20} />
                                            </div>
                                            <div className="text-left">
                                                <span className="block font-semibold text-foreground">Study Certificate</span>
                                                <span className="text-xs text-muted-foreground">Proof of current study</span>
                                            </div>
                                        </div>
                                        <Award size={18} className="text-muted-foreground group-hover:text-indigo-600 transition-colors" />
                                    </button>

                                    <button onClick={() => handleTypeSelect('Bonafide')} className="w-full flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-white/10 hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-all group">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-blue-100 dark:bg-blue-500/20 rounded-lg text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
                                                <Award size={20} />
                                            </div>
                                            <div className="text-left">
                                                <span className="block font-semibold text-foreground">Bonafide Certificate</span>
                                                <span className="text-xs text-muted-foreground">Proof of student status</span>
                                            </div>
                                        </div>
                                        <Award size={18} className="text-muted-foreground group-hover:text-blue-600 transition-colors" />
                                    </button>

                                    <button onClick={() => handleTypeSelect('TC')} className="w-full flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-white/10 hover:border-orange-500 hover:bg-orange-50 dark:hover:bg-orange-500/10 transition-all group">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-orange-100 dark:bg-orange-500/20 rounded-lg text-orange-600 dark:text-orange-400 group-hover:scale-110 transition-transform">
                                                <FileText size={20} />
                                            </div>
                                            <div className="text-left">
                                                <span className="block font-semibold text-foreground">Transfer Certificate (TC)</span>
                                                <span className="text-xs text-muted-foreground">For leaving school</span>
                                            </div>
                                        </div>
                                        <Award size={18} className="text-muted-foreground group-hover:text-orange-600 transition-colors" />
                                    </button>
                                </div>

                                <button onClick={() => setSelectedStudent(null)} className="mt-6 w-full py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </Layout>
        </ModuleGuard>
    );
}
