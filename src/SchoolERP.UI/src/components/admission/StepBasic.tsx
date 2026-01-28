import React, { useEffect, useState } from 'react';
import { academicService } from '@/services/academicService';

export default function StepBasic({ data, update, errors }: any) {
    const [years, setYears] = useState<any[]>([]);
    const [classes, setClasses] = useState<any[]>([]);
    const [sections, setSections] = useState<any[]>([]);

    useEffect(() => {
        loadMasters();
    }, []);

    const loadMasters = async () => {
        const [yRes, cRes] = await Promise.all([
            academicService.getAcademicYears(),
            academicService.getClasses()
        ]);
        setYears(yRes.data);
        setClasses(cRes.data);

        // Auto select active year if not set
        if (!data.academicYearId) {
            const active = yRes.data.find((y: any) => y.isActive);
            if (active) update({ academicYearId: active.id });
        }
    };

    useEffect(() => {
        if (data.classId) {
            const cls = classes.find((c: any) => c.id === Number(data.classId));
            setSections(cls?.sections || []);
        } else {
            setSections([]);
        }
    }, [data.classId, classes]);

    const handleChange = (field: string, value: any) => {
        update({ [field]: value });
    };

    const hasError = (field: string) => errors && errors[field];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="md:col-span-2 text-lg font-semibold border-b pb-2 mb-2">Academic Placement</div>

            <div>
                <label className="block text-sm font-medium mb-1">Academic Year <span className="text-red-500">*</span></label>
                <select
                    className={`w-full p-2 rounded border bg-background ${hasError('academicYearId') ? 'border-red-500' : ''}`}
                    value={data.academicYearId || ''}
                    onChange={e => handleChange('academicYearId', Number(e.target.value))}
                >
                    <option value="">Select Year</option>
                    {years.map((y: any) => <option key={y.id} value={y.id}>{y.yearName}</option>)}
                </select>
                {hasError('academicYearId') && <span className="text-xs text-red-500">{errors.academicYearId}</span>}
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Class <span className="text-red-500">*</span></label>
                <select
                    className={`w-full p-2 rounded border bg-background ${hasError('classId') ? 'border-red-500' : ''}`}
                    value={data.classId || ''}
                    onChange={e => handleChange('classId', Number(e.target.value))}
                >
                    <option value="">Select Class</option>
                    {classes.map((c: any) => <option key={c.id} value={c.id}>{c.className}</option>)}
                </select>
                {hasError('classId') && <span className="text-xs text-red-500">{errors.classId}</span>}
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Section <span className="text-red-500">*</span></label>
                <select
                    className={`w-full p-2 rounded border bg-background ${hasError('sectionId') ? 'border-red-500' : ''}`}
                    value={data.sectionId || ''}
                    onChange={e => handleChange('sectionId', Number(e.target.value))}
                >
                    <option value="">Select Section</option>
                    {sections.map((s: any) => <option key={s.id} value={s.id}>{s.sectionName}</option>)}
                </select>
                {hasError('sectionId') && <span className="text-xs text-red-500">{errors.sectionId}</span>}
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Roll No (Optional)</label>
                <input
                    type="number"
                    className="w-full p-2 rounded border"
                    value={data.rollNo || ''}
                    onChange={e => handleChange('rollNo', e.target.value)}
                    placeholder="Auto-generated if empty"
                />
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Admission Date <span className="text-red-500">*</span></label>
                <input
                    type="date"
                    className={`w-full p-2 rounded border ${hasError('enrollmentDate') ? 'border-red-500' : ''}`}
                    value={data.enrollmentDate ? data.enrollmentDate.split('T')[0] : ''}
                    onChange={e => handleChange('enrollmentDate', e.target.value)}
                />
                {hasError('enrollmentDate') && <span className="text-xs text-red-500">{errors.enrollmentDate}</span>}
            </div>

        </div>
    );
}
