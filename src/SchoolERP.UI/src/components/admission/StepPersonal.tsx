import React, { useEffect, useState } from 'react';
import axios from '@/lib/axios';

export default function StepPersonal({ data, update, errors }: any) {
    const [religions, setReligions] = useState<any[]>([]);
    const [casteCategories, setCasteCategories] = useState<any[]>([]);
    const [castes, setCastes] = useState<any[]>([]);
    const [filteredCastes, setFilteredCastes] = useState<any[]>([]);
    const [studentCategories, setStudentCategories] = useState<any[]>([]);
    // const [concessions, setConcessions] = useState<any[]>([]);

    useEffect(() => {
        loadMasters();
    }, []);

    const loadMasters = async () => {
        try {
            const [rel, cc, c, sc] = await Promise.all([
                axios.get('/Masters/religions'),
                axios.get('/Masters/caste-categories'),
                axios.get('/Masters/castes'),
                axios.get('/Masters/categories'), // Using generic categories for Student Category for now
            ]);
            setReligions(rel.data);
            setCasteCategories(cc.data);
            setCastes(c.data);
            setStudentCategories(sc.data);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        if (data.casteCategoryId) {
            // Filter castes by category
            const filtered = castes.filter((c: any) => c.categoryId === Number(data.casteCategoryId));
            setFilteredCastes(filtered);
        } else {
            setFilteredCastes(castes);
        }
    }, [data.casteCategoryId, castes]);

    const handleChange = (field: string, value: any) => {
        update({ [field]: value });
    };

    const hasError = (field: string) => errors && errors[field];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="md:col-span-2 text-lg font-semibold border-b pb-2 mb-2">Student Information</div>

            <div>
                <label className="block text-sm font-medium mb-1">First Name <span className="text-red-500">*</span></label>
                <input required className={`w-full p-2 rounded border ${hasError('firstName') ? 'border-red-500' : ''}`} value={data.firstName || ''} onChange={e => handleChange('firstName', e.target.value)} />
                {hasError('firstName') && <span className="text-xs text-red-500">{errors.firstName}</span>}
            </div>
            <div>
                <label className="block text-sm font-medium mb-1">Last Name <span className="text-red-500">*</span></label>
                <input required className={`w-full p-2 rounded border ${hasError('lastName') ? 'border-red-500' : ''}`} value={data.lastName || ''} onChange={e => handleChange('lastName', e.target.value)} />
                {hasError('lastName') && <span className="text-xs text-red-500">{errors.lastName}</span>}
            </div>
            <div>
                <label className="block text-sm font-medium mb-1">Date of Birth <span className="text-red-500">*</span></label>
                <input type="date" required className={`w-full p-2 rounded border ${hasError('dateOfBirth') ? 'border-red-500' : ''}`} value={data.dateOfBirth?.split('T')[0] || ''} onChange={e => handleChange('dateOfBirth', e.target.value)} />
                {hasError('dateOfBirth') && <span className="text-xs text-red-500">{errors.dateOfBirth}</span>}
            </div>
            <div>
                <label className="block text-sm font-medium mb-1">Gender <span className="text-red-500">*</span></label>
                <select className={`w-full p-2 rounded border bg-background ${hasError('gender') ? 'border-red-500' : ''}`} value={data.gender || ''} onChange={e => handleChange('gender', e.target.value)}>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                </select>
                {hasError('gender') && <span className="text-xs text-red-500">{errors.gender}</span>}
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Mobile</label>
                <input className="w-full p-2 rounded border" value={data.mobile || ''} onChange={e => handleChange('mobile', e.target.value)} />
            </div>
            <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input type="email" className="w-full p-2 rounded border" value={data.email || ''} onChange={e => handleChange('email', e.target.value)} />
            </div>

            <div className="md:col-span-2 text-lg font-semibold border-b pb-2 mb-2 mt-4">Parent Details</div>
            <div>
                <label className="block text-sm font-medium mb-1">Father Name</label>
                <input className="w-full p-2 rounded border" value={data.fatherName || ''} onChange={e => handleChange('fatherName', e.target.value)} />
            </div>
            <div>
                <label className="block text-sm font-medium mb-1">Mother Name</label>
                <input className="w-full p-2 rounded border" value={data.motherName || ''} onChange={e => handleChange('motherName', e.target.value)} />
            </div>

            <div className="md:col-span-2 text-lg font-semibold border-b pb-2 mb-2 mt-4">Social Details</div>

            <div>
                <label className="block text-sm font-medium mb-1">Religion <span className="text-red-500">*</span></label>
                <select className={`w-full p-2 rounded border bg-background ${hasError('religionId') ? 'border-red-500' : ''}`} value={data.religionId || ''} onChange={e => handleChange('religionId', Number(e.target.value))}>
                    <option value="">Select Religion</option>
                    {religions.map((r: any) => <option key={r.id} value={r.id}>{r.religionName}</option>)}
                </select>
                {hasError('religionId') && <span className="text-xs text-red-500">{errors.religionId}</span>}
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Caste Category <span className="text-red-500">*</span></label>
                <select className={`w-full p-2 rounded border bg-background ${hasError('casteCategoryId') ? 'border-red-500' : ''}`} value={data.casteCategoryId || ''} onChange={e => handleChange('casteCategoryId', Number(e.target.value))}>
                    <option value="">Select Category (SC/ST/OBC)</option>
                    {casteCategories.map((c: any) => <option key={c.id} value={c.id}>{c.categoryName}</option>)}
                </select>
                {hasError('casteCategoryId') && <span className="text-xs text-red-500">{errors.casteCategoryId}</span>}
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Caste</label>
                <select className="w-full p-2 rounded border bg-background" value={data.casteId || ''} onChange={e => handleChange('casteId', Number(e.target.value))}>
                    <option value="">Select Caste</option>
                    {filteredCastes.map((c: any) => <option key={c.id} value={c.id}>{c.casteName}</option>)}
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Student Category</label>
                <select className="w-full p-2 rounded border bg-background" value={data.studentCategoryId || ''} onChange={e => handleChange('studentCategoryId', Number(e.target.value))}>
                    <option value="">Select Type (RTE/Regular)</option>
                    {studentCategories.map((c: any) => <option key={c.id} value={c.id}>{c.categoryName}</option>)}
                </select>
            </div>
        </div>
    );
}
