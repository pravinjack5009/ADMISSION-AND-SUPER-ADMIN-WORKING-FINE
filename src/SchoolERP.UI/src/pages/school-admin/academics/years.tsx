import { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import ModuleGuard from '@/components/auth/ModuleGuard';
import api from '@/lib/axios';
import { Calendar, Plus, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import Swal from 'sweetalert2';
import { useForm } from 'react-hook-form';

interface AcademicYear {
    academicYearId: string;
    yearName: string;
    startDate: string;
    endDate: string;
    isCurrent: boolean;
    isActive: boolean;
}

export default function AcademicYears() {
    const [years, setYears] = useState<AcademicYear[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const { register, handleSubmit, reset, formState: { errors } } = useForm<{ yearName: string, startDate: string, endDate: string }>();

    useEffect(() => {
        fetchYears();
    }, []);

    const fetchYears = async () => {
        try {
            const res = await api.get('/Academic/years?activeOnly=false');
            setYears(res.data);
        } catch (error) {
            console.error("Failed to fetch years", error);
        } finally {
            setLoading(false);
        }
    };

    const onSubmit = async (data: any) => {
        try {
            await api.post('/Academic/year', { ...data, isActive: true, isCurrent: false });
            Swal.fire("Success", "Academic Year Created", "success");
            setIsModalOpen(false);
            reset();
            fetchYears();
        } catch (error: any) {
            Swal.fire("Error", error.response?.data?.message || "Failed to create year", "error");
        }
    };

    const setCurrentYear = async (id: string) => {
        try {
            await api.post(`/Academic/year/${id}/set-current`);
            fetchYears();
            Swal.fire({
                title: 'Updated!',
                text: 'Current Academic Year has been changed.',
                icon: 'success',
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000
            });
        } catch (error) {
            Swal.fire("Error", "Failed to update current year", "error");
        }
    };

    return (
        <ModuleGuard moduleName="Admissions">
            <Layout>
                <div className="max-w-5xl mx-auto space-y-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-foreground">Academic Years</h1>
                            <p className="text-muted-foreground">Manage academic sessions and set the current year.</p>
                        </div>
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                        >
                            <Plus size={18} /> Add Year
                        </button>
                    </div>

                    {loading ? (
                        <div className="text-center py-10">Loading...</div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {years.map(year => (
                                <div key={year.academicYearId} className={`p-6 rounded-xl border transition-all ${year.isCurrent ? 'bg-primary/5 border-primary shadow-md' : 'bg-card border-border hover:border-primary/50'}`}>
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
                                                <Calendar className="w-5 h-5 text-primary" />
                                                {year.yearName}
                                            </h3>
                                            <p className="text-sm text-muted-foreground mt-1">
                                                {new Date(year.startDate).toLocaleDateString()} - {new Date(year.endDate).toLocaleDateString()}
                                            </p>
                                        </div>
                                        {year.isCurrent ? (
                                            <span className="px-3 py-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-xs font-bold rounded-full flex items-center gap-1">
                                                <CheckCircle size={12} /> Current
                                            </span>
                                        ) : (
                                            <button
                                                onClick={() => setCurrentYear(year.academicYearId)}
                                                className="px-3 py-1 bg-muted hover:bg-muted/80 text-foreground text-xs font-medium rounded-full transition-colors flex items-center gap-1"
                                            >
                                                <Clock size={12} /> Set as Current
                                            </button>
                                        )}
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className={`px-2 py-0.5 rounded text-xs ${year.isActive ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                                            {year.isActive ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Modal */}
                    {isModalOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                            <div className="bg-card w-full max-w-md rounded-2xl shadow-xl border border-border p-6 animate-in fade-in zoom-in-95 duration-200">
                                <h2 className="text-xl font-bold text-foreground mb-4">Add Academic Year</h2>
                                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-foreground mb-1">Year Name (e.g. 2024-2025)</label>
                                        <input {...register('yearName', { required: true })} className="w-full bg-input border border-border rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-primary" placeholder="2024-2025" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-foreground mb-1">Start Date</label>
                                            <input type="date" {...register('startDate', { required: true })} className="w-full bg-input border border-border rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-primary" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-foreground mb-1">End Date</label>
                                            <input type="date" {...register('endDate', { required: true })} className="w-full bg-input border border-border rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-primary" />
                                        </div>
                                    </div>
                                    <div className="flex justify-end gap-3 mt-6">
                                        <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-muted-foreground hover:bg-muted rounded-lg transition-colors">Cancel</button>
                                        <button type="submit" className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">Create Year</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}
                </div>
            </Layout>
        </ModuleGuard>
    );
}
