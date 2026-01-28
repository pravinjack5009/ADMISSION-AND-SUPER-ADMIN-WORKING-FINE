
import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Calendar, CheckCircle, XCircle, Power } from 'lucide-react';
import { academicService } from '@/services/academicService';
import Modal from '@/components/common/Modal';
import Swal from 'sweetalert2';

export default function AcademicYearTab() {
    const [years, setYears] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingYear, setEditingYear] = useState<any>(null);
    const [formData, setFormData] = useState({
        yearName: '',
        startDate: '',
        endDate: '',
        isCurrent: false
    });

    useEffect(() => {
        fetchYears();
    }, []);

    const fetchYears = async () => {
        setLoading(true);
        try {
            const res = await academicService.getAcademicYears();
            setYears(res.data);
        } catch (error) {
            console.error("Failed to fetch years", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = () => {
        setEditingYear(null);
        setFormData({ yearName: '', startDate: '', endDate: '', isCurrent: false });
        setIsModalOpen(true);
    };

    const handleEdit = (year: any) => {
        setEditingYear(year);
        setFormData({
            yearName: year.yearName,
            startDate: year.startDate.split('T')[0],
            endDate: year.endDate.split('T')[0],
            isCurrent: year.isCurrent
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id: number) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "Delete this academic year?",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
            try {
                await academicService.deleteAcademicYear(id);
                fetchYears();
                Swal.fire('Deleted!', 'Academic Year has been deleted.', 'success');
            } catch (error) {
                console.error("Failed to delete year", error);
                Swal.fire('Error!', 'Failed to delete academic year.', 'error');
            }
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingYear) {
                await academicService.updateAcademicYear(editingYear.id, formData);
                Swal.fire('Success', 'Academic Year updated successfully', 'success');
            } else {
                await academicService.createAcademicYear(formData);
                Swal.fire('Success', 'Academic Year created successfully', 'success');
            }
            setIsModalOpen(false);
            fetchYears();
        } catch (error) {
            console.error("Failed to save year", error);
            Swal.fire('Error', 'Failed to save academic year', 'error');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-foreground">Academic Years</h3>
                <button
                    onClick={handleAdd}
                    className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
                >
                    <Plus size={18} />
                    Add New Year
                </button>
            </div>

            {loading ? (
                <div className="text-center py-10 text-muted-foreground">Loading...</div>
            ) : (
                <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
                    <div className="grid grid-cols-12 gap-4 p-4 border-b border-border bg-muted/50 text-sm font-medium text-muted-foreground">
                        <div className="col-span-4">Year Name</div>
                        <div className="col-span-3">Start Date</div>
                        <div className="col-span-3">End Date</div>
                        <div className="col-span-1 text-center">Status</div>
                        <div className="col-span-1 text-right">Actions</div>
                    </div>
                    {years.length === 0 ? (
                        <div className="p-8 text-center text-muted-foreground">No academic years found.</div>
                    ) : (
                        years.map((year) => (
                            <div key={year.id} className="grid grid-cols-12 gap-4 p-4 border-b border-border last:border-0 items-center hover:bg-muted/30 transition-colors">
                                <div className="col-span-4 font-medium text-foreground flex items-center gap-2">
                                    <Calendar size={16} className="text-primary" />
                                    {year.yearName}
                                    {year.isCurrent && <span className="text-xs bg-green-500/10 text-green-600 px-2 py-0.5 rounded-full border border-green-500/20">Current</span>}
                                </div>
                                <div className="col-span-3 text-sm text-foreground">{new Date(year.startDate).toLocaleDateString()}</div>
                                <div className="col-span-3 text-sm text-foreground">{new Date(year.endDate).toLocaleDateString()}</div>
                                <div className="col-span-1 text-center">
                                    {year.isActive ? <CheckCircle size={16} className="text-green-500 mx-auto" /> : <XCircle size={16} className="text-red-500 mx-auto" />}
                                </div>
                                <div className="col-span-1 flex items-center justify-end gap-2">
                                    <button
                                        onClick={async () => {
                                            const newStatus = !year.isActive;
                                            try {
                                                await academicService.updateAcademicYear(year.id, { ...year, isActive: newStatus });
                                                fetchYears();
                                                Swal.fire({
                                                    icon: 'success',
                                                    title: newStatus ? 'Activated!' : 'Deactivated!',
                                                    text: `Academic Year is now ${newStatus ? 'Active' : 'Inactive'}`,
                                                    timer: 1500,
                                                    showConfirmButton: false
                                                });
                                            } catch (error) {
                                                console.error("Failed to update status", error);
                                                Swal.fire('Error', 'Failed to update status', 'error');
                                            }
                                        }}
                                        className={`p-1.5 rounded-md transition-colors ${year.isActive ? 'hover:bg-red-500/10 text-green-500 hover:text-red-500' : 'hover:bg-green-500/10 text-gray-400 hover:text-green-500'}`}
                                        title={year.isActive ? "Deactivate" : "Activate"}
                                    >
                                        <Power size={16} />
                                    </button>
                                    <button onClick={() => handleEdit(year)} className="p-1.5 hover:bg-blue-500/10 text-blue-500 rounded-md transition-colors"><Edit2 size={16} /></button>
                                    <button onClick={() => handleDelete(year.id)} className="p-1.5 hover:bg-red-500/10 text-red-500 rounded-md transition-colors"><Trash2 size={16} /></button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingYear ? "Edit Academic Year" : "Add Academic Year"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Year Name</label>
                        <input
                            type="text"
                            required
                            placeholder="e.g. 2025-2026"
                            className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                            value={formData.yearName}
                            onChange={(e) => setFormData({ ...formData, yearName: e.target.value })}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1">Start Date</label>
                            <input
                                type="date"
                                required
                                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                                value={formData.startDate}
                                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1">End Date</label>
                            <input
                                type="date"
                                required
                                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                                value={formData.endDate}
                                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="isCurrent"
                            className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                            checked={formData.isCurrent}
                            onChange={(e) => setFormData({ ...formData, isCurrent: e.target.checked })}
                        />
                        <label htmlFor="isCurrent" className="text-sm font-medium text-foreground cursor-pointer">Set as Current Academic Year</label>
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-border mt-6">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="px-4 py-2 rounded-lg border border-border hover:bg-muted text-foreground transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                        >
                            {editingYear ? 'Update Year' : 'Create Year'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
