import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

interface ModuleGuardProps {
    moduleName: string;
    children: React.ReactNode;
}

export default function ModuleGuard({ moduleName, children }: ModuleGuardProps) {
    const router = useRouter();
    const [authorized, setAuthorized] = useState(false);

    // We need to access the user from localStorage or Context
    useEffect(() => {
        const checkAccess = () => {
            const userStr = localStorage.getItem('user');
            if (!userStr) {
                router.push('/login');
                return;
            }

            const user = JSON.parse(userStr);

            // Super Admin Bypass
            if (user.userType === 'SuperAdmin') {
                setAuthorized(true);
                return;
            }

            // Check Module
            // enabledModules might be in user object directly or we might need to fetch it
            // Based on previous implementation, it's in user.enabledModules
            const enabledModules: string[] = user.enabledModules || [];

            // 'Exam' vs 'Exams' mismatch handling? 
            // We used 'Exam' in Sidebar. key must match exactly.
            // Support comma separated moduleNames for OR logic
            const requiredModules = moduleName.split(',').map(m => m.trim());
            const hasAccess = requiredModules.some(m => enabledModules.includes(m));

            if (enabledModules.includes("All") || hasAccess) {
                setAuthorized(true);
            } else {
                // Not authorized
                console.warn(`Access denied to module: ${moduleName}`);
                router.push('/school-admin/dashboard');
            }
        };

        checkAccess();
    }, [moduleName, router]);

    if (!authorized) {
        return null; // Or a loading spinner
    }

    return <>{children}</>;
}
