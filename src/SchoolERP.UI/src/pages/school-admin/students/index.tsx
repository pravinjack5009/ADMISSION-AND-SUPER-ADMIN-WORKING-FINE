import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '@/components/layout/Layout';
import ModuleGuard from '@/components/auth/ModuleGuard';
import api from '@/lib/axios';
import { Search, Filter, User, ChevronRight, School } from 'lucide-react';

export default function StudentList() {
    const router = useRouter();
    const [students, setStudents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ totalStudents: 0, boys: 0, girls: 0 });

    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [classes, setClasses] = useState<any[]>([]);
    const [sections, setSections] = useState<any[]>([]);
    const [selectedClass, setSelectedClass] = useState('');
    const [selectedSection, setSelectedSection] = useState('');

    useEffect(() => {
        fetchClasses();
        fetchStats();
    }, []);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchStudents();
        }, 500);
        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm, selectedClass, selectedSection]);

    useEffect(() => {
        if (selectedClass) {
            fetchSections(selectedClass);
        } else {
            setSections([]);
            setSelectedSection('');
        }
    }, [selectedClass]);

    const fetchClasses = async () => {
        try {
            const res = await api.get('/Academic/classes');
            setClasses(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchSections = async (classId: string) => {
        try {
            const res = await api.get(`/Academic/sections/${classId}`);
            setSections(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchStats = async () => {
        try {
            const res = await api.get('/Student/stats');
            setStats(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchStudents = async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (searchTerm) params.search = searchTerm;
            if (selectedClass) params.classId = selectedClass;
            if (selectedSection) params.sectionId = selectedSection;

            const res = await api.get('/Student', { params });
            setStudents(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <ModuleGuard moduleName="Student Information">
            <Layout>
                <div className="max-w-6xl mx-auto space-y-6 pb-12">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-foreground">Students</h1>
                            <p className="text-muted-foreground text-sm">Manage student records and directory</p>
                        </div>
                        {/* Quick Stats */}
                        <div className="flex gap-4 text-sm">
                            <div className="px-4 py-2 bg-card border border-border rounded-lg shadow-sm">
                                <span className="text-muted-foreground block text-xs uppercase tracking-wider">Total</span>
                                <span className="font-bold text-xl">{stats.totalStudents}</span>
                            </div>
                            <div className="px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-lg shadow-sm">
                                <span className="text-blue-600 dark:text-blue-400 block text-xs uppercase tracking-wider">Boys</span>
                                <span className="font-bold text-xl text-blue-700 dark:text-blue-300">{stats.boys}</span>
                            </div>
                            <div className="px-4 py-2 bg-pink-500/10 border border-pink-500/20 rounded-lg shadow-sm">
                                <span className="text-pink-600 dark:text-pink-400 block text-xs uppercase tracking-wider">Girls</span>
                                <span className="font-bold text-xl text-pink-700 dark:text-pink-300">{stats.girls}</span>
                            </div>
                        </div>
                    </div>

                    {/* Filters */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-card p-4 rounded-xl border border-border shadow-sm">
                        <div className="md:col-span-2 relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                            <input
                                type="text"
                                placeholder="Search by name, admission no..."
                                className="w-full pl-10 pr-4 py-2 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div>
                            <select
                                className="w-full px-3 py-2 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                                value={selectedClass}
                                onChange={(e) => setSelectedClass(e.target.value)}
                            >
                                <option value="">All Classes</option>
                                {classes.map((c: any) => (
                                    <option key={c.classId} value={c.classId}>{c.className}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <select
                                className="w-full px-3 py-2 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                                value={selectedSection}
                                onChange={(e) => setSelectedSection(e.target.value)}
                                disabled={!selectedClass}
                            >
                                <option value="">All Sections</option>
                                {sections.map((s: any) => (
                                    <option key={s.sectionId} value={s.sectionId}>{s.sectionName}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* List */}
                    <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-muted/50 border-b border-border">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold text-muted-foreground">Student</th>
                                        <th className="px-6 py-4 font-semibold text-muted-foreground">Admission No</th>
                                        <th className="px-6 py-4 font-semibold text-muted-foreground">Class</th>
                                        <th className="px-6 py-4 font-semibold text-muted-foreground">Parent</th>
                                        <th className="px-6 py-4 font-semibold text-muted-foreground">Contact</th>
                                        <th className="px-6 py-4 font-semibold text-muted-foreground text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {loading ? (
                                        <tr><td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">Loading...</td></tr>
                                    ) : students.length === 0 ? (
                                        <tr><td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">No students found</td></tr>
                                    ) : (
                                        students.map((student) => (
                                            <tr key={student.studentId} className="hover:bg-muted/30 transition-colors group">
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
                                                <td className="px-6 py-4">
                                                    <p className="text-foreground">{student.fatherName}</p>
                                                    <p className="text-xs text-muted-foreground">Father</p>
                                                </td>
                                                <td className="px-6 py-4 text-muted-foreground">{student.mobile}</td>
                                                <td className="px-6 py-4 text-right">
                                                    <button
                                                        onClick={() => router.push(`/school-admin/students/${student.studentId}`)}
                                                        className="p-2 hover:bg-muted rounded-full text-muted-foreground group-hover:text-primary transition-colors"
                                                    >
                                                        <ChevronRight size={20} />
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
