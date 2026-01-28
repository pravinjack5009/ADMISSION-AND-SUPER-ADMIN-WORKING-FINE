import React, { useState, useEffect } from 'react';
import { Search, TrendingUp, CheckSquare, Square, AlertTriangle } from 'lucide-react';
import { academicService } from '@/services/academicService';
import { studentService } from '@/services/studentService';
import { sectionAllotmentService } from '@/services/sectionAllotmentService';
import Swal from 'sweetalert2';

export default function PromotionTab() {
    const [years, setYears] = useState<any[]>([]);
    const [classes, setClasses] = useState<any[]>([]);
    const [sections, setSections] = useState<any[]>([]);

    // Source
    const [sourceYear, setSourceYear] = useState('');
    const [sourceClass, setSourceClass] = useState('');
    const [sourceSection, setSourceSection] = useState('');

    // Target
    const [targetYear, setTargetYear] = useState('');
    const [targetClass, setTargetClass] = useState('');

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
    };

    // Filter sections for Source Class
    useEffect(() => {
        if (sourceClass) {
            const cls = classes.find((c: any) => c.id === Number(sourceClass));
            setSections(cls?.sections || []);
        }
    }, [sourceClass]);


    const handleSearch = async () => {
        if (!sourceYear || !sourceClass || !sourceSection) {
            Swal.fire('Warning', 'Select Source Year, Class and Section', 'warning');
            return;
        }
        setLoading(true);
        try {
            const res = await studentService.searchStudents({
                academicYearId: Number(sourceYear),
                classId: Number(sourceClass),
                sectionId: Number(sourceSection)
            });
            setStudents(res.data);
            setSelectedStudents(new Set()); // Reset selection
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const toggleSelectAll = () => {
        if (selectedStudents.size === students.length) setSelectedStudents(new Set());
        else setSelectedStudents(new Set(students.map(s => s.studentId)));
    };

    const handlePromote = async () => {
        if (!targetYear || !targetClass) {
            Swal.fire('Error', 'Please select Target Academic Year and Class', 'error');
            return;
        }
        if (selectedStudents.size === 0) {
            Swal.fire('Error', 'No students selected', 'error');
            return;
        }

        const confirm = await Swal.fire({
            title: 'Confirm Promotion?',
            text: `Promoting ${selectedStudents.size} students. This action will archive current status and move them to the new class.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, Promote',
            confirmButtonColor: '#059669'
        });

        if (!confirm.isConfirmed) return;

        setLoading(true);
        try {
            const targetYearObj = years.find(y => y.id === Number(targetYear));
            const targetClassObj = classes.find(c => c.id === Number(targetClass));

            await sectionAllotmentService.promoteStudents({
                studentIds: Array.from(selectedStudents),
                targetAcademicYearId: Number(targetYear),
                targetAcademicYearName: targetYearObj?.yearName || '',
                targetClassId: Number(targetClass),
                targetClassName: targetClassObj?.className || ''
            });

            Swal.fire('Success', 'Students Promoted Successfully', 'success');
            setStudents([]); // Clear list
            setSelectedStudents(new Set());
        } catch (error: any) {
            Swal.fire('Error', error.response?.data || 'Promotion Failed', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 gap-8">
                {/* Source Selection */}
                <div className="bg-red-50/50 p-4 rounded-lg border border-red-100">
                    <h3 className="text-sm font-semibold text-red-800 mb-3 uppercase tracking-wide">From (Current State)</h3>
                    <div className="grid grid-cols-3 gap-2">
                        <select value={sourceYear} onChange={e => setSourceYear(e.target.value)} className="p-2 text-sm rounded border bg-white">
                            <option value="">Year</option>
                            {years.map(y => <option key={y.id} value={y.id}>{y.yearName}</option>)}
                        </select>
                        <select value={sourceClass} onChange={e => setSourceClass(e.target.value)} className="p-2 text-sm rounded border bg-white">
                            <option value="">Class</option>
                            {classes.map(c => <option key={c.id} value={c.id}>{c.className}</option>)}
                        </select>
                        <select value={sourceSection} onChange={e => setSourceSection(e.target.value)} className="p-2 text-sm rounded border bg-white">
                            <option value="">Section</option>
                            {sections.map((s: any) => <option key={s.id} value={s.id}>{s.sectionName}</option>)}
                        </select>
                    </div>
                </div>

                {/* Target Selection */}
                <div className="bg-green-50/50 p-4 rounded-lg border border-green-100">
                    <h3 className="text-sm font-semibold text-green-800 mb-3 uppercase tracking-wide">To (New State)</h3>
                    <div className="grid grid-cols-2 gap-2">
                        <select value={targetYear} onChange={e => setTargetYear(e.target.value)} className="p-2 text-sm rounded border bg-white">
                            <option value="">Next Year</option>
                            {years.map(y => <option key={y.id} value={y.id}>{y.yearName}</option>)}
                        </select>
                        <select value={targetClass} onChange={e => setTargetClass(e.target.value)} className="p-2 text-sm rounded border bg-white">
                            <option value="">Next Class</option>
                            {classes.map(c => <option key={c.id} value={c.id}>{c.className}</option>)}
                        </select>
                    </div>
                </div>
            </div>

            <div className="flex justify-between items-center">
                <button onClick={handleSearch} className="bg-muted text-foreground px-4 py-2 rounded flex items-center gap-2 border hover:bg-muted/80">
                    <Search size={16} /> Load Students
                </button>

                {selectedStudents.size > 0 && (
                    <button onClick={handlePromote} className="bg-green-600 text-white px-6 py-2 rounded flex items-center gap-2 hover:bg-green-700 shadow-sm animate-pulse">
                        <TrendingUp size={18} /> Promote {selectedStudents.size} Students
                    </button>
                )}
            </div>

            {/* Student List */}
            {students.length > 0 && (
                <div className="border rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-muted text-left">
                            <tr>
                                <th className="p-3 w-12">
                                    <button onClick={toggleSelectAll}>
                                        {selectedStudents.size === students.length ? <CheckSquare size={18} /> : <Square size={18} />}
                                    </button>
                                </th>
                                <th className="p-3">Admission No</th>
                                <th className="p-3">Name</th>
                                <th className="p-3">Current Roll</th>
                                <th className="p-3">Result</th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.map((s: any) => (
                                <tr key={s.studentId} className={`border-t hover:bg-muted/50 ${selectedStudents.has(s.studentId) ? 'bg-green-50' : ''}`}>
                                    <td className="p-3">
                                        <button onClick={() => {
                                            const newSet = new Set(selectedStudents);
                                            if (newSet.has(s.studentId)) newSet.delete(s.studentId);
                                            else newSet.add(s.studentId);
                                            setSelectedStudents(newSet);
                                        }}>
                                            {selectedStudents.has(s.studentId) ? <CheckSquare size={18} className="text-green-600" /> : <Square size={18} className="text-muted-foreground" />}
                                        </button>
                                    </td>
                                    <td className="p-3 font-mono">{s.admissionNo}</td>
                                    <td className="p-3 font-medium">{s.firstName} {s.lastName}</td>
                                    <td className="p-3">{s.rollNo || '-'}</td>
                                    <td className="p-3 text-green-600 font-medium">Pass</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
