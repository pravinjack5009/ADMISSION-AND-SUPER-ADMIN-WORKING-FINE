import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import { LayoutDashboard, School, Users, Settings, LogOut, Shield, GraduationCap, BookOpen, PieChart, UserPlus, FileCheck, Calendar, ChevronDown, ChevronRight, FileText, Briefcase } from 'lucide-react';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

export default function Sidebar({ userRole, schoolName, enabledModules = [] }: { userRole: string; schoolName?: string; enabledModules?: string[] }) {
    const router = useRouter();
    const [openSubMenus, setOpenSubMenus] = useState<Record<string, boolean>>({});

    const menuItems = [
        // Super Admin Items
        { name: 'Dashboard', icon: LayoutDashboard, href: '/dashboard', roles: ['SuperAdmin'] },
        { name: 'Manage Schools', icon: School, href: '/schools', roles: ['SuperAdmin'] },
        { name: 'Audit Logs', icon: Shield, href: '/audit', roles: ['SuperAdmin'] },

        // School Admin Items
        { name: 'Dashboard', icon: LayoutDashboard, href: '/school-admin/dashboard', roles: ['Admin', 'SchoolAdmin'] },

        // Admission Module
        {
            name: 'Admission',
            icon: UserPlus,
            href: '#',
            roles: ['Admin', 'SchoolAdmin'],
            // module: 'Admission',
            subItems: [
                { name: 'New Admission', href: '/school-admin/admission/new', icon: UserPlus },
                { name: 'Student Search', href: '/school-admin/search', icon: Users },
                { name: 'Section Allotment', href: '/school-admin/admission/section-allotment', icon: Users },
                { name: 'Admission Reports', href: '/school-admin/reports', icon: FileText, roles: ['Admin', 'SchoolAdmin'] },
                // Configuration Links (Deep linking to tabs)
                { name: 'Academic Years', href: '/school-admin/masters?tab=academic', icon: Calendar },
                { name: 'Classes & Sections', href: '/school-admin/masters?tab=classes', icon: BookOpen },
                { name: 'Common Masters', href: '/school-admin/masters?tab=common', icon: Settings },
                { name: 'Dependent Mapping', href: '/school-admin/masters?tab=dependent', icon: FileCheck },
                { name: 'Working Days', href: '/school-admin/masters?tab=working-days', icon: Calendar },
            ]
        },

        {
            name: 'Students',
            icon: GraduationCap,
            href: '#',
            roles: ['Admin', 'SchoolAdmin'],
            module: 'Student Information',
            subItems: [
                { name: 'Student List', href: '/school-admin/students', icon: Users },
                { name: 'Student Access', href: '/school-admin/students/access', icon: Shield },
                { name: 'TC Management', href: '/school-admin/students/tc', icon: FileText },
            ]
        },

        // Academics Module
        {
            name: 'Academics',
            icon: BookOpen,
            href: '#',
            roles: ['Admin', 'SchoolAdmin'],
            subItems: [
                { name: 'Subjects', href: '/school-admin/academics/configuration?tab=subjects', icon: BookOpen },
                { name: 'Staff Directory', href: '/school-admin/academics/configuration?tab=staff', icon: Users },
                { name: 'Class Teachers', href: '/school-admin/academics/configuration?tab=class-teacher', icon: GraduationCap },
                { name: 'Subject Teachers', href: '/school-admin/academics/configuration?tab=subject-teacher', icon: Briefcase },
            ]
        },


        {
            name: 'Human Resource',
            icon: Users,
            href: '#',
            roles: ['Admin', 'SchoolAdmin'],
            // module: 'Human Resource', // Temporarily disabled to ensure visibility until DB modules are updated
            subItems: [
                { name: 'HR Masters', href: '/school-admin/hrms/masters', icon: Settings },
                { name: 'Staff Directory', href: '/school-admin/staff', icon: Users },
            ]
        },

        { name: 'Finance', icon: PieChart, href: '/school-admin/finance', roles: ['Admin', 'SchoolAdmin'], module: 'Finance' },

        // Shared
        { name: 'Settings', icon: Settings, href: '/settings', roles: ['SuperAdmin', 'Admin', 'SchoolAdmin'] },
    ];

    // Auto-expand menu if sub-item is active
    useEffect(() => {
        menuItems.forEach(item => {
            if (item.subItems) {
                const isChildActive = item.subItems.some((sub: any) => router.pathname === sub.href);
                if (isChildActive) {
                    setOpenSubMenus(prev => ({ ...prev, [item.name]: true }));
                }
            }
        });
    }, [router.pathname]);

    const hasAccess = (item: any) => {
        if (!item.roles.includes(userRole)) return false;
        if (userRole === 'SuperAdmin') return true;
        if (item.module) {
            if (!enabledModules || !enabledModules.includes(item.module)) return false;
        }
        return true;
    };

    const toggleSubMenu = (name: string) => {
        setOpenSubMenus(prev => ({ ...prev, [name]: !prev[name] }));
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
    };

    return (
        <div className="h-screen w-64 bg-white dark:bg-[#0F0F16] border-r border-gray-200 dark:border-white/5 flex flex-col fixed left-0 top-0 z-20 transition-colors duration-300">
            {/* Branding */}
            <div className="h-16 flex items-center px-6 border-b border-gray-200 dark:border-white/5 gap-3">
                <div className="h-8 w-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
                    <Shield className="h-5 w-5 text-white" />
                </div>
                <div>
                    <h1 className="text-gray-900 dark:text-white font-bold text-base tracking-tight leading-tight whitespace-nowrap overflow-hidden text-ellipsis max-w-[160px]">{schoolName || 'Future Wisdom'}</h1>
                    <p className="text-[10px] text-gray-500 capitalize tracking-wider mt-1">{userRole === 'SuperAdmin' ? 'Platform Admin' : 'School Portal'}</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                {menuItems.filter(hasAccess).map((item: any) => {
                    const isActive = router.pathname === item.href || (item.subItems && item.subItems.some((sub: any) => router.pathname === sub.href));
                    const isOpen = openSubMenus[item.name];

                    if (item.subItems) {
                        return (
                            <div key={item.name} className="space-y-1">
                                <button
                                    onClick={() => toggleSubMenu(item.name)}
                                    className={clsx(
                                        "w-full flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200 group relative overflow-hidden",
                                        isActive
                                            ? "bg-indigo-50 dark:bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-600/20"
                                            : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5"
                                    )}
                                >
                                    <div className="flex items-center gap-3">
                                        <item.icon size={18} className={clsx("transition-transform group-hover:scale-110", isActive && "text-indigo-600 dark:text-indigo-400")} />
                                        <span className="font-medium text-sm">{item.name}</span>
                                    </div>
                                    {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                </button>

                                <AnimatePresence>
                                    {isOpen && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="overflow-hidden pl-4 space-y-1"
                                        >
                                            {item.subItems.map((sub: any) => {
                                                const isSubActive = router.pathname === sub.href;
                                                return (
                                                    <Link href={sub.href} key={sub.name} passHref>
                                                        <motion.div
                                                            initial={{ x: -10 }}
                                                            animate={{ x: 0 }}
                                                            className={clsx(
                                                                "flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-all duration-200",
                                                                isSubActive
                                                                    ? "text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-600/5 font-medium"
                                                                    : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                                                            )}
                                                        >
                                                            {sub.icon && <sub.icon size={14} />}
                                                            <span className="text-sm">{sub.name}</span>
                                                        </motion.div>
                                                    </Link>
                                                )
                                            })}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        );
                    }

                    return (
                        <Link href={item.href} key={item.name} passHref>
                            <motion.div
                                whileHover={{ x: 4 }}
                                className={clsx(
                                    "flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200 group relative overflow-hidden",
                                    isActive
                                        ? "bg-indigo-50 dark:bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-600/20"
                                        : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5"
                                )}
                            >
                                <item.icon size={18} className={clsx("transition-transform group-hover:scale-110", isActive && "text-indigo-600 dark:text-indigo-400")} />
                                <span className="font-medium text-sm">{item.name}</span>
                            </motion.div>
                        </Link>
                    );
                })}
            </nav>

            {/* User Profile & Logout */}
            <div className="p-4 border-t border-gray-200 dark:border-white/5 bg-gray-50 dark:bg-[#0F0F16]">
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-300 transition-colors border border-transparent hover:border-red-200 dark:hover:border-red-500/20"
                >
                    <LogOut size={18} />
                    <span className="font-medium text-sm">Sign Out</span>
                </button>
            </div>
        </div>
    );
}
