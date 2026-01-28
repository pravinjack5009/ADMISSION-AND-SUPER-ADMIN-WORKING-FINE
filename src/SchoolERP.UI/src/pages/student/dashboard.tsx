import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { LogOut, Book, Calendar, CreditCard, User } from 'lucide-react';

export default function StudentDashboard() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const stored = localStorage.getItem('user');
        if (stored) {
            setUser(JSON.parse(stored));
        } else {
            router.push('/login');
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Header */}
            <header className="bg-white shadow px-6 py-4 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold">
                        {user.username?.substring(0, 1)}
                    </div>
                    <div>
                        <h1 className="font-bold text-lg">Student Portal</h1>
                        <p className="text-xs text-muted-foreground">Welcome, {user.username}</p>
                    </div>
                </div>
                <button onClick={handleLogout} className="text-red-500 hover:bg-red-50 p-2 rounded-full">
                    <LogOut size={20} />
                </button>
            </header>

            {/* Content */}
            <main className="flex-1 p-6 max-w-5xl mx-auto w-full">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Profile Card */}
                    <div className="bg-white p-6 rounded-lg shadow border-l-4 border-indigo-500">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h2 className="text-lg font-bold">My Profile</h2>
                                <p className="text-sm text-gray-500">Personal Details</p>
                            </div>
                            <User className="text-indigo-500" />
                        </div>
                        <div className="space-y-2 text-sm">
                            <p><span className="font-semibold">Admission:</span> {user.username?.substring(1)}</p>
                            <p><span className="font-semibold">Class:</span> 10 A</p>
                        </div>
                    </div>

                    {/* Attendance */}
                    <div className="bg-white p-6 rounded-lg shadow border-l-4 border-green-500">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h2 className="text-lg font-bold">Attendance</h2>
                                <p className="text-sm text-gray-500">Today: Present</p>
                            </div>
                            <Calendar className="text-green-500" />
                        </div>
                        <div className="text-2xl font-bold text-green-600">92%</div>
                        <p className="text-xs text-gray-400">Total Attendance</p>
                    </div>

                    {/* Fees */}
                    <div className="bg-white p-6 rounded-lg shadow border-l-4 border-orange-500">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h2 className="text-lg font-bold">Fee Status</h2>
                                <p className="text-sm text-gray-500">Next Due: 10th Feb</p>
                            </div>
                            <CreditCard className="text-orange-500" />
                        </div>
                        <div className="text-2xl font-bold text-orange-600">₹ 15,000</div>
                        <p className="text-xs text-gray-400">Pending Amount</p>
                    </div>
                </div>

                {/* Recent Notices Placeholder */}
                <div className="mt-8 bg-white p-6 rounded-lg shadow">
                    <h3 className="font-bold mb-4 flex items-center gap-2">
                        <Book size={20} /> Recent Homework & Notices
                    </h3>
                    <div className="p-4 border rounded bg-gray-50 text-center text-gray-500">
                        No new notices today.
                    </div>
                </div>
            </main>
        </div>
    );
}
