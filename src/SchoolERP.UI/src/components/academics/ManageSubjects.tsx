import React, { useState, useEffect } from 'react';
import { Plus, BookOpen, Save } from 'lucide-react';
import { subjectService } from '@/services/subjectService';
import Swal from 'sweetalert2';

export default function ManageSubjects() {
    const [subjects, setSubjects] = useState<any[]>([]);
    const [isAdding, setIsAdding] = useState(false);
    const [formData, setFormData] = useState({
        subjectName: '',
        subjectCode: ''
    });

    useEffect(() => {
        loadSubjects();
    }, []);

    const loadSubjects = async () => {
        const res = await subjectService.getAllSubjects();
        setSubjects(res.data);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await subjectService.createSubject(formData);
            Swal.fire('Success', 'Subject Added', 'success');
            setIsAdding(false);
            setFormData({ subjectName: '', subjectCode: '' });
            loadSubjects();
        } catch (error: any) {
            Swal.fire('Error', error.response?.data || 'Failed', 'error');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">Subjects</h2>
                <button onClick={() => setIsAdding(!isAdding)} className="bg-primary text-primary-foreground px-4 py-2 rounded flex items-center gap-2">
                    {isAdding ? 'Cancel' : <><Plus size={18} /> Add Subject</>}
                </button>
            </div>

            {isAdding && (
                <form onSubmit={handleSubmit} className="bg-muted/20 p-4 rounded-lg flex gap-4 items-end">
                    <div className="flex-1">
                        <label className="text-xs font-medium">Subject Name</label>
                        <input required className="w-full p-2 rounded border" placeholder="e.g. Mathematics" value={formData.subjectName} onChange={e => setFormData({ ...formData, subjectName: e.target.value })} />
                    </div>
                    <div className="w-48">
                        <label className="text-xs font-medium">Code</label>
                        <input required className="w-full p-2 rounded border" placeholder="e.g. MAT" value={formData.subjectCode} onChange={e => setFormData({ ...formData, subjectCode: e.target.value })} />
                    </div>
                    <button type="submit" className="bg-green-600 text-white p-2 rounded px-6 flex items-center gap-2">
                        <Save size={18} /> Save
                    </button>
                </form>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {subjects.map((sub: any) => (
                    <div key={sub.id} className="p-4 border rounded bg-card flex items-center gap-3">
                        <BookOpen size={20} className="text-blue-600" />
                        <div>
                            <div className="font-medium">{sub.subjectName}</div>
                            <div className="text-xs text-muted-foreground">{sub.subjectCode}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
