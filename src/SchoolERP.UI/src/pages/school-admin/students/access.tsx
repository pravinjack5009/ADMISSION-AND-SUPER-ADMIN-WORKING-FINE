import React, { useEffect, useState } from 'react';
import SchoolLayout from '@/components/layout/Layout'; // Fixed import path
import { academicService } from '@/services/academicService';
import { userAccessService } from '@/services/userAccessService';
import { Key, RotateCcw, Shield } from 'lucide-react';
import Swal from 'sweetalert2';

export default function ManageStudentAccess() {
    const [classes, setClasses] = useState<any[]>([]);
    const [sections, setSections] = useState<any[]>([]);
    const [selectedClass, setSelectedClass] = useState<number | null>(null);
    const [selectedSection, setSelectedSection] = useState<number | null>(null);

    interface StudentCredential {
        studentId: string;
        name: string;
        admissionNo: string;
        rollNo: string;
        hasLogin: boolean;
        username?: string;
    }
    const [students, setStudents] = useState<StudentCredential[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadClasses();
    }, []);

    const loadClasses = async () => {
        const res = await academicService.getClasses();
        setClasses(res.data);
    };

    const handleClassChange = (classId: number) => {
        setSelectedClass(classId);
        const cls = classes.find(c => c.id === classId);
        setSections(cls?.sections || []);
        setSelectedSection(null);
    };

    const loadStudents = async () => {
        if (!selectedClass) return;
        setLoading(true);
        try {
            const res = await userAccessService.getStudentCredentials(selectedClass, selectedSection || undefined);
            setStudents(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // Auto-load when filter changes
    useEffect(() => {
        if (selectedClass) loadStudents();
    }, [selectedClass, selectedSection]);

    const handleGenerate = async (student: StudentCredential) => {
        if (student.hasLogin) return;

        try {
            const res = await userAccessService.generateStudentCredentials(student.studentId);
            Swal.fire({
                icon: 'success',
                title: 'Credentials Generated',
                html: `Username: <b>${res.data.username}</b><br/>Password: <b>${res.data.password}</b>`,
            });
            loadStudents();
        } catch (error: any) {
            Swal.fire('Error', error.response?.data || 'Failed', 'error');
        }
    };

    const handleReset = async (student: StudentCredential) => {
        Swal.fire({
            title: 'Reset Password?',
            text: `This will reset password to default (Pass@DOB) for ${student.name}`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, Reset',
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    const res = await userAccessService.resetPassword(student.studentId);
                    Swal.fire('Reset!', `New Password: ${res.data.password}`, 'success');
                } catch (error) {
                    Swal.fire('Error', 'Failed to reset', 'error');
                }
            }
        });
    };

    return (
        <SchoolLayout>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Shield className="text-primary" /> Manage Student Access
                </h1>
            </div>

            {/* Filters */}
            <div className="bg-card p-4 rounded shadow mb-6 flex gap-4">
                <select className="border p-2 rounded" onChange={e => handleClassChange(Number(e.target.value))}>
                    <option value="">Select Class</option>
                    {classes.map(c => <option key={c.id} value={c.id}>{c.className}</option>)}
                </select>
                <select className="border p-2 rounded" onChange={e => setSelectedSection(Number(e.target.value))}>
                    <option value="">All Sections</option>
                    {sections.map(s => <option key={s.id} value={s.id}>{s.sectionName}</option>)}
                </select>
                <button onClick={loadStudents} className="bg-primary text-primary-foreground px-4 py-2 rounded">
                    Refresh
                </button>
            </div>

            {/* List */}
            <div className="bg-card rounded shadow overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-muted/50">
                        <tr>
                            <th className="p-3">Adm No</th>
                            <th className="p-3">Name</th>
                            <th className="p-3">Username</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? <tr><td colSpan={5} className="p-4 text-center">Loading...</td></tr> :
                            students.map(student => (
                                <tr key={student.studentId} className="border-t hover:bg-muted/20">
                                    <td className="p-3">{student.admissionNo}</td>
                                    <td className="p-3 font-medium">{student.name}</td>
                                    <td className="p-3 font-mono text-blue-600">{student.username || '-'}</td>
                                    <td className="p-3">
                                        {student.hasLogin ?
                                            <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">Active</span> :
                                            <span className="bg-gray-100 text-gray-500 px-2 py-1 rounded text-xs">Not Created</span>
                                        }
                                    </td>
                                    <td className="p-3 flex gap-2">
                                        {!student.hasLogin ? (
                                            <button onClick={() => handleGenerate(student)} className="text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700">
                                                Generate
                                            </button>
                                        ) : (
                                            <button onClick={() => handleReset(student)} className="text-xs border border-red-200 text-red-600 px-3 py-1 rounded hover:bg-red-50 flex items-center gap-1">
                                                <RotateCcw size={12} /> Reset Pass
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        {!loading && students.length === 0 && (
                            <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">Select a class to view students</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </SchoolLayout>
    );
}
