import { useEffect, useState } from 'react';
import Layout from '@/components/layout/Layout';
import api from '@/lib/axios';
import { Loader2, ShieldAlert, Clock, User } from 'lucide-react';
import { motion } from 'framer-motion';

interface AuditLog {
    id: string;
    action: string;
    details: string;
    userName: string;
    timestamp: string;
}

export default function AuditLogs() {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const response = await api.get('/SuperAdmin/audit-logs');
                setLogs(response.data);
            } catch (err) {
                console.error("Failed to fetch logs", err);
            } finally {
                setLoading(false);
            }
        };

        fetchLogs();
    }, []);

    return (
        <Layout>
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <ShieldAlert className="text-indigo-600 dark:text-indigo-400" /> System Audit Logs
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">Track global system activities and security events.</p>
                </div>

                <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm dark:shadow-xl transition-colors duration-300">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-muted/50 border-b border-border text-muted-foreground text-sm">
                                    <th className="p-4 font-medium pl-6">Action</th>
                                    <th className="p-4 font-medium">User</th>
                                    <th className="p-4 font-medium">Details</th>
                                    <th className="p-4 font-medium text-right pr-6">Time</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={4} className="p-12 text-center text-muted-foreground">
                                            <Loader2 className="animate-spin h-6 w-6 mx-auto mb-2" />
                                            Loading audit trail...
                                        </td>
                                    </tr>
                                ) : logs.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="p-12 text-center text-muted-foreground">
                                            No logs found.
                                        </td>
                                    </tr>
                                ) : (
                                    logs.map((log, idx) => (
                                        <motion.tr
                                            key={log.id}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: idx * 0.05 }}
                                            className="border-b border-border hover:bg-muted/30 transition-colors"
                                        >
                                            <td className="p-4 pl-6">
                                                <span className="font-mono text-primary text-sm font-semibold">
                                                    {log.action}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-2 text-sm text-foreground">
                                                    <User size={14} className="text-muted-foreground" />
                                                    {log.userName}
                                                </div>
                                            </td>
                                            <td className="p-4 text-sm text-muted-foreground">
                                                {log.details}
                                            </td>
                                            <td className="p-4 text-right pr-6 text-xs text-muted-foreground font-mono">
                                                {new Date(log.timestamp).toLocaleString()}
                                            </td>
                                        </motion.tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
