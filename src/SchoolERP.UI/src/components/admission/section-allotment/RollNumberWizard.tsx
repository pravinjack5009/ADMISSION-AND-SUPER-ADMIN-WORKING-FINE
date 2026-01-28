import React, { useState, useEffect } from 'react';
import { Search, ListOrdered, Save } from 'lucide-react';
import { academicService } from '@/services/academicService';
import { studentService } from '@/services/studentService';
import { sectionAllotmentService } from '@/services/sectionAllotmentService';
import Swal from 'sweetalert2';

export default function RollNumberWizard() {
    const [years, setYears] = useState<any[]>([]);
    const [classes, setClasses] = useState<any[]>([]);
    const [sections, setSections] = useState<any[]>([]);

    const [selectedYear, setSelectedYear] = useState('');
    const [selectedClass, setSelectedClass] = useState('');
    const [selectedSection, setSelectedSection] = useState('');

    const [students, setStudents] = useState<any[]>([]);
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

    useEffect(() => {
        if (selectedClass) {
            const cls = classes.find((c: any) => c.id === Number(selectedClass));
            setSections(cls?.sections || []);
        }
    }, [selectedClass]);

    const handleSearch = async () => {
        if (!selectedYear || !selectedClass || !selectedSection) return;
        setLoading(true);
        try {
            const res = await studentService.searchStudents({
                academicYearId: Number(selectedYear),
                classId: Number(selectedClass),
                sectionId: Number(selectedSection)
            });
            // Client side sort preview
            const sorted = res.data.sort((a: any, b: any) => a.firstName.localeCompare(b.firstName));
            setStudents(sorted);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAutoGenerate = async () => {
        const confirm = await Swal.fire({
            title: 'Generate Roll Numbers?',
            text: 'This will assign Roll Numbers 1...N alphabetically to all students in this section. Existing roll numbers will be overwritten.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, Generate',
            confirmButtonColor: '#059669'
        });

        if (!confirm.isConfirmed) return;

        setLoading(true);
        try {
            await sectionAllotmentService.autoGenerateRollNumbers({
                academicYearId: Number(selectedYear),
                classId: Number(selectedClass),
                sectionId: Number(selectedSection)
            });
            Swal.fire('Success', 'Roll Numbers Updated', 'success');
            handleSearch(); // Reload
        } catch (error) {
            Swal.fire('Error', 'Failed to generate', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex gap-4 items-end bg-muted/20 p-4 rounded-lg">
                <div className="w-48">
                    <label className="text-sm font-medium">Academic Year</label>
                    <select value={selectedYear} onChange={e => setSelectedYear(e.target.value)} className="w-full p-2 rounded border bg-background">
                        {years.map((y: any) => <option key={y.id} value={y.id}>{y.yearName}</option>)}
                    </select>
                </div>
                <div className="w-48">
                    <label className="text-sm font-medium">Class</label>
                    <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className="w-full p-2 rounded border bg-background">
                        <option value="">Select Class</option>
                        {classes.map((c: any) => <option key={c.id} value={c.id}>{c.className}</option>)}
                    </select>
                </div>
                <div className="w-48">
                    <label className="text-sm font-medium">Section</label>
                    <select value={selectedSection} onChange={e => setSelectedSection(e.target.value)} className="w-full p-2 rounded border bg-background">
                        <option value="">Select Section</option>
                        {sections.map((s: any) => <option key={s.id} value={s.id}>{s.sectionName}</option>)}
                    </select>
                </div>
                <button onClick={handleSearch} className="bg-primary text-primary-foreground px-4 py-2 rounded flex items-center gap-2">
                    <Search size={16} /> Load List
                </button>
            </div>

            {students.length > 0 && (
                <div className="bg-card border rounded-lg p-4">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-semibold">Student List (Alphabetical Preview)</h3>
                        <button onClick={handleAutoGenerate} className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-blue-700">
                            <ListOrdered size={18} /> Generate Roll Numbers
                        </button>
                    </div>
                    <div className="max-h-[500px] overflow-y-auto border rounded">
                        <table className="w-full text-sm">
                            <thead className="bg-muted sticky top-0">
                                <tr>
                                    <th className="p-3 text-left">Proposed Roll No</th>
                                    <th className="p-3 text-left">Admission No</th>
                                    <th className="p-3 text-left">Name</th>
                                    <th className="p-3 text-left">Gender</th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.map((s: any, index) => (
                                    <tr key={s.studentId} className="border-t">
                                        <td className="p-3 font-mono font-bold text-blue-600">{index + 1}</td>
                                        <td className="p-3 font-mono text-muted-foreground">{s.admissionNo}</td>
                                        <td className="p-3 font-medium">{s.firstName} {s.lastName}</td>
                                        <td className="p-3">{s.gender}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
