import React, { useState, useEffect } from 'react';
import { Search, UserPlus, CheckSquare, Square } from 'lucide-react';
import { academicService } from '@/services/academicService';
import { studentService } from '@/services/studentService'; // Assuming we can search students
import { sectionAllotmentService } from '@/services/sectionAllotmentService';
import Swal from 'sweetalert2';

export default function AllocationTab() {
    const [years, setYears] = useState<any[]>([]);
    const [classes, setClasses] = useState<any[]>([]);
    const [sections, setSections] = useState<any[]>([]);

    const [selectedYear, setSelectedYear] = useState('');
    const [selectedClass, setSelectedClass] = useState('');
    const [targetSection, setTargetSection] = useState('');

    const [students, setStudents] = useState<any[]>([]);
    const [selectedStudents, setSelectedStudents] = useState<Set<string>>(new Set());
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadInitialData();
    }, []);

    const loadInitialData = async () => {
        const [yRes, cRes] = await Promise.all([
            academicService.getAcademicYears(),
            academicService.getClasses()
        ]);
        setYears(yRes.data);
        setClasses(cRes.data);
        const active = yRes.data.find((y: any) => y.isActive);
        if (active) setSelectedYear(active.id);
    };

    // When Class changes, load Sections
    useEffect(() => {
        if (selectedClass) {
            const cls = classes.find((c: any) => c.id === Number(selectedClass));
            setSections(cls?.sections || []);
        } else {
            setSections([]);
        }
    }, [selectedClass, classes]);

    const handleSearch = async () => {
        if (!selectedYear || !selectedClass) return;
        setLoading(true);
        try {
            // We need an endpoint to get "Unallocated Students" for a Class/Year
            // or just get all students in class and filter on client where sectionId is null
            // using existing student search?
            const res = await studentService.searchStudents({
                academicYearId: Number(selectedYear),
                classId: Number(selectedClass),
                // sectionId: null // If API supports filtering by null section
            });

            // Filter client side for now if API doesn't support "Unallocated Only"
            const unallocated = res.data.filter((s: any) => !s.sectionId);
            setStudents(unallocated);
            setSelectedStudents(new Set());
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const toggleSelect = (id: string) => {
        const newSet = new Set(selectedStudents);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setSelectedStudents(newSet);
    };

    const toggleSelectAll = () => {
        if (selectedStudents.size === students.length) {
            setSelectedStudents(new Set());
        } else {
            const newSet = new Set(students.map(s => s.studentId));
            setSelectedStudents(newSet);
        }
    };

    const handleAllocate = async () => {
        if (!targetSection) {
            Swal.fire('Error', 'Please select a Target Section', 'error');
            return;
        }
        if (selectedStudents.size === 0) {
            Swal.fire('Error', 'Please select students', 'error');
            return;
        }

        try {
            await sectionAllotmentService.allocateSection({
                classId: Number(selectedClass),
                sectionId: Number(targetSection),
                studentIds: Array.from(selectedStudents)
            });
            Swal.fire('Success', 'Students Allocated Successfully', 'success');
            handleSearch(); // Refresh
            setTargetSection('');
        } catch (error) {
            Swal.fire('Error', 'Allocation Failed', 'error');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex gap-4 items-end bg-muted/20 p-4 rounded-lg">
                <div>
                    <label className="text-sm font-medium">Academic Year</label>
                    <select value={selectedYear} onChange={e => setSelectedYear(e.target.value)} className="w-full p-2 rounded border bg-background">
                        {years.map((y: any) => <option key={y.id} value={y.id}>{y.yearName}</option>)}
                    </select>
                </div>
                <div>
                    <label className="text-sm font-medium">Class</label>
                    <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className="w-full p-2 rounded border bg-background">
                        <option value="">Select Class</option>
                        {classes.map((c: any) => <option key={c.id} value={c.id}>{c.className}</option>)}
                    </select>
                </div>
                <button onClick={handleSearch} className="bg-primary text-primary-foreground px-4 py-2 rounded flex items-center gap-2">
                    <Search size={16} /> Find Unallocated
                </button>
            </div>

            <div className="flex justify-between items-center bg-card p-4 border rounded-lg">
                <div className="flex items-center gap-2">
                    <span className="font-semibold text-lg">{selectedStudents.size} Selected</span>
                    <span className="text-muted-foreground">of {students.length} unallocated</span>
                </div>

                <div className="flex gap-4 items-center">
                    <select value={targetSection} onChange={e => setTargetSection(e.target.value)} className="p-2 border rounded w-48 bg-background">
                        <option value="">Target Section</option>
                        {sections.map((s: any) => <option key={s.id} value={s.id}>{s.sectionName}</option>)}
                    </select>
                    <button onClick={handleAllocate} className="bg-green-600 text-white px-6 py-2 rounded flex items-center gap-2 hover:bg-green-700">
                        <UserPlus size={18} /> Allocate
                    </button>
                </div>
            </div>

            <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                    <thead className="bg-muted text-left">
                        <tr>
                            <th className="p-3 w-12">
                                <button onClick={toggleSelectAll}>
                                    {students.length > 0 && selectedStudents.size === students.length ? <CheckSquare size={18} /> : <Square size={18} />}
                                </button>
                            </th>
                            <th className="p-3">Admission No</th>
                            <th className="p-3">Student Name</th>
                            <th className="p-3">Father Name</th>
                            <th className="p-3">Mobile</th>
                        </tr>
                    </thead>
                    <tbody>
                        {students.map((s: any) => (
                            <tr key={s.studentId} className={`border-t hover:bg-muted/50 ${selectedStudents.has(s.studentId) ? 'bg-primary/5' : ''}`}>
                                <td className="p-3">
                                    <button onClick={() => toggleSelect(s.studentId)}>
                                        {selectedStudents.has(s.studentId) ? <CheckSquare size={18} className="text-primary" /> : <Square size={18} className="text-muted-foreground" />}
                                    </button>
                                </td>
                                <td className="p-3 font-mono">{s.admissionNo}</td>
                                <td className="p-3 font-medium">{s.firstName} {s.lastName}</td>
                                <td className="p-3">{s.fatherName}</td>
                                <td className="p-3">{s.mobile}</td>
                            </tr>
                        ))}
                        {students.length === 0 && !loading && (
                            <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No unallocated students found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
