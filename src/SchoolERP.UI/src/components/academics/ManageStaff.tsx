import React, { useState, useEffect } from 'react';
import { Plus, User, Search, Save } from 'lucide-react';
import { staffService } from '@/services/staffService';
import Swal from 'sweetalert2';

export default function ManageStaff() {
    const [staffList, setStaffList] = useState<any[]>([]);
    const [isAdding, setIsAdding] = useState(false);
    const [formData, setFormData] = useState({
        staffName: '',
        staffCode: '',
        designation: '',
        mobile: '',
        email: ''
    });

    useEffect(() => {
        loadStaff();
    }, []);

    const loadStaff = async () => {
        const res = await staffService.getAllStaff();
        setStaffList(res.data);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await staffService.createStaff(formData);
            Swal.fire('Success', 'Staff Added', 'success');
            setIsAdding(false);
            setFormData({ staffName: '', staffCode: '', designation: '', mobile: '', email: '' });
            loadStaff();
        } catch (error: any) {
            Swal.fire('Error', error.response?.data || 'Failed', 'error');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">Staff Directory</h2>
                <button onClick={() => setIsAdding(!isAdding)} className="bg-primary text-primary-foreground px-4 py-2 rounded flex items-center gap-2">
                    {isAdding ? 'Cancel' : <><Plus size={18} /> Add New Staff</>}
                </button>
            </div>

            {isAdding && (
                <form onSubmit={handleSubmit} className="bg-muted/20 p-4 rounded-lg grid grid-cols-2 md:grid-cols-5 gap-4 items-end">
                    <div>
                        <label className="text-xs font-medium">Name</label>
                        <input required className="w-full p-2 rounded border" value={formData.staffName} onChange={e => setFormData({ ...formData, staffName: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-xs font-medium">Emp Code</label>
                        <input required className="w-full p-2 rounded border" value={formData.staffCode} onChange={e => setFormData({ ...formData, staffCode: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-xs font-medium">Designation</label>
                        <input required className="w-full p-2 rounded border" value={formData.designation} onChange={e => setFormData({ ...formData, designation: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-xs font-medium">Mobile</label>
                        <input required className="w-full p-2 rounded border" value={formData.mobile} onChange={e => setFormData({ ...formData, mobile: e.target.value })} />
                    </div>
                    <button type="submit" className="bg-green-600 text-white p-2 rounded flex justify-center items-center gap-2">
                        <Save size={18} /> Save
                    </button>
                </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {staffList.map((staff: any) => (
                    <div key={staff.id} className="p-4 border rounded flex items-center gap-4 bg-card">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                            <User size={20} />
                        </div>
                        <div>
                            <div className="font-semibold">{staff.staffName}</div>
                            <div className="text-sm text-muted-foreground">{staff.designation} ({staff.staffCode})</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
