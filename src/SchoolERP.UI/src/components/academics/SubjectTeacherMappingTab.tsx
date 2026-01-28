import React, { useState, useEffect } from 'react';
import { Book, UserCheck } from 'lucide-react';
import { academicService } from '@/services/academicService';
import { staffService } from '@/services/staffService';
import { subjectService } from '@/services/subjectService';
import { teacherMappingService } from '@/services/teacherMappingService';
import Swal from 'sweetalert2';

export default function SubjectTeacherMappingTab() {
    const [years, setYears] = useState<any[]>([]);
    const [classes, setClasses] = useState<any[]>([]);
    const [sections, setSections] = useState<any[]>([]);
    const [subjects, setSubjects] = useState<any[]>([]);
    const [staffList, setStaffList] = useState<any[]>([]);

    const [selectedYear, setSelectedYear] = useState('');
    const [selectedClass, setSelectedClass] = useState('');
    const [selectedSection, setSelectedSection] = useState('');

    const [mappings, setMappings] = useState<any[]>([]);

    useEffect(() => {
        loadInitialData();
    }, []);

    const loadInitialData = async () => {
        const [yRes, cRes, subRes, staffRes] = await Promise.all([
            academicService.getAcademicYears(),
            academicService.getClasses(),
            subjectService.getAllSubjects(),
            staffService.getAllStaff()
        ]);
        setYears(yRes.data);
        setClasses(cRes.data);
        setSubjects(subRes.data);
        setStaffList(staffRes.data);

        const active = yRes.data.find((y: any) => y.isActive);
        if (active) setSelectedYear(active.id);
    };

    useEffect(() => {
        if (selectedClass) {
            const cls = classes.find((c: any) => c.id === Number(selectedClass));
            setSections(cls?.sections || []);
        } else {
            setSections([]);
        }
    }, [selectedClass]);

    useEffect(() => {
        if (selectedClass && selectedSection && selectedYear) {
            loadMappings();
        } else {
            setMappings([]);
        }
    }, [selectedClass, selectedSection, selectedYear]);

    const loadMappings = async () => {
        try {
            const res = await teacherMappingService.getSubjectTeachers(
                Number(selectedYear),
                Number(selectedClass),
                Number(selectedSection)
            );
            setMappings(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleAssign = async (subjectId: number, staffId: string) => {
        if (!staffId) return;
        try {
            await teacherMappingService.assignSubjectTeacher({
                academicYearId: Number(selectedYear),
                classId: Number(selectedClass),
                sectionId: Number(selectedSection),
                subjectId: subjectId,
                staffId: Number(staffId)
            });
            loadMappings();
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'success',
                title: 'Subject Teacher Updated',
                showConfirmButton: false,
                timer: 1000
            });
        } catch (error) {
            Swal.fire('Error', 'Failed to assign', 'error');
        }
    };

    const getAssignedStaffId = (subjectId: number) => {
        const mapping = mappings.find(m => m.subjectId === subjectId);
        return mapping ? mapping.staffId : '';
    };

    return (
        <div className="space-y-6">
            <div className="flex gap-4 items-end bg-muted/20 p-4 rounded-lg">
                <div className="w-1/4">
                    <label className="text-sm font-medium">Academic Year</label>
                    <select value={selectedYear} onChange={e => setSelectedYear(e.target.value)} className="w-full p-2 rounded border bg-background">
                        {years.map((y: any) => <option key={y.id} value={y.id}>{y.yearName}</option>)}
                    </select>
                </div>
                <div className="w-1/4">
                    <label className="text-sm font-medium">Class</label>
                    <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className="w-full p-2 rounded border bg-background">
                        <option value="">Select Class</option>
                        {classes.map((c: any) => <option key={c.id} value={c.id}>{c.className}</option>)}
                    </select>
                </div>
                <div className="w-1/4">
                    <label className="text-sm font-medium">Section</label>
                    <select value={selectedSection} onChange={e => setSelectedSection(e.target.value)} className="w-full p-2 rounded border bg-background">
                        <option value="">Select Section</option>
                        {sections.map((s: any) => <option key={s.id} value={s.id}>{s.sectionName}</option>)}
                    </select>
                </div>
            </div>

            {selectedClass && selectedSection && (
                <div className="border rounded-lg overflow-hidden">
                    <div className="bg-muted p-3 text-sm font-medium text-muted-foreground flex justify-between items-center">
                        <span>Assign Teachers for each Subject in this Section</span>
                        <span className="text-xs">Changes are saved automatically</span>
                    </div>
                    <table className="w-full">
                        <thead className="bg-card border-b text-left">
                            <tr>
                                <th className="p-4 font-medium w-1/3">Subject</th>
                                <th className="p-4 font-medium">Teacher</th>
                            </tr>
                        </thead>
                        <tbody>
                            {subjects.map((sub: any) => {
                                const currentStaffId = getAssignedStaffId(sub.id);
                                return (
                                    <tr key={sub.id} className="border-t hover:bg-muted/30">
                                        <td className="p-4">
                                            <div className="font-semibold flex items-center gap-2">
                                                <Book size={16} className="text-muted-foreground" />
                                                {sub.subjectName}
                                            </div>
                                            <div className="text-xs text-muted-foreground pl-6">{sub.subjectCode}</div>
                                        </td>
                                        <td className="p-4">
                                            <select
                                                value={currentStaffId}
                                                onChange={(e) => handleAssign(sub.id, e.target.value)}
                                                className="w-full max-w-sm p-2 border rounded bg-background focus:ring-2 ring-primary"
                                            >
                                                <option value="">-- Select Subject Teacher --</option>
                                                {staffList.map((s: any) => (
                                                    <option key={s.id} value={s.id}>{s.staffName} ({s.staffCode})</option>
                                                ))}
                                            </select>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
