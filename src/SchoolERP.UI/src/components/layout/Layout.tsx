import { useEffect, useState } from 'react';
import Sidebar from './Sidebar';
import { useRouter } from 'next/router';
import { useTheme } from '@/context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

export default function Layout({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<any>(null);
    const router = useRouter();
    const { theme, toggleTheme } = useTheme();

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        const token = localStorage.getItem('token');

        if (!token || !userStr) {
            router.push('/login');
            return;
        }

        setUser(JSON.parse(userStr));
    }, [router]);

    if (!user) return null; // Or a loading spinner

    // Map API UserType to Sidebar Role
    const getRoleName = (type: any) => {
        const t = type.toString();
        if (t === '1' || t === 'SuperAdmin') return 'SuperAdmin';
        if (t === '2' || t === 'SchoolAdmin' || t === 'Admin') return 'SchoolAdmin';
        return 'User';
    };

    return (
        <div className="flex min-h-screen bg-gray-50 dark:bg-[#05050A] text-gray-900 dark:text-white font-sans transition-colors duration-300">
            <Sidebar
                userRole={getRoleName(user.userType)}
                schoolName={user.schoolName}
                enabledModules={user.enabledModules}
            />

            <main className="flex-1 ml-64 p-8 overflow-y-auto w-full max-w-[calc(100vw-16rem)]">
                {/* Header Area */}
                <header className="flex justify-between items-center mb-8 bg-white/80 dark:bg-[#05050A]/80 backdrop-blur-sm sticky top-0 z-10 py-4 border-b border-gray-200 dark:border-white/5 -mx-8 px-8 transition-colors duration-300">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h2>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">Welcome back, {user.userName}</p>
                    </div>
                    <div className="flex items-center gap-4">
                        {/* Theme Toggle */}
                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors text-gray-600 dark:text-gray-400"
                            title="Toggle Theme"
                        >
                            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                        </button>

                        <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-sm font-bold text-white shadow-lg shadow-indigo-500/20 ring-2 ring-white/10">
                            {user.userName?.substring(0, 2).toUpperCase()}
                        </div>
                    </div>
                </header>

                <div className="max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}
