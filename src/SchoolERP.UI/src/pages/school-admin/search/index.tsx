
import React, { useState } from 'react';
import Layout from '@/components/layout/Layout';
import { Search, User, Phone, MapPin, Calendar, BookOpen, Loader2 } from 'lucide-react';
import { studentService } from '@/services/studentService';
import { motion, AnimatePresence } from 'framer-motion';

export default function StudentSearchPage() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);

    const handleSearch = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!query.trim()) return;

        setLoading(true);
        setHasSearched(true);
        try {
            const res = await studentService.searchStudents({ query });
            setResults(res.data);
        } catch (error) {
            console.error("Search failed", error);
            setResults([]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout>
            <div className="space-y-6 max-w-5xl mx-auto">
                <div className="text-center space-y-2 py-8">
                    <h1 className="text-3xl font-bold text-foreground">Student Search</h1>
                    <p className="text-muted-foreground">Find students by Name, Admission No, or Mobile Number</p>
                </div>

                {/* Search Bar */}
                <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                        <input
                            type="text"
                            placeholder="Enter Name, Admission No, or Mobile..."
                            className="w-full bg-card border border-border rounded-full pl-12 pr-4 py-4 shadow-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-lg"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            autoFocus
                        />
                        <button
                            type="submit"
                            disabled={loading || !query.trim()}
                            className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary text-primary-foreground px-6 py-2 rounded-full hover:bg-primary/90 transition-colors disabled:opacity-50"
                        >
                            {loading ? <Loader2 className="animate-spin" size={20} /> : 'Search'}
                        </button>
                    </div>
                </form>

                {/* Results */}
                <div className="mt-8 space-y-4">
                    {hasSearched && !loading && results.length === 0 && (
                        <div className="text-center py-12 text-muted-foreground bg-card border border-border rounded-xl">
                            No students found matching "{query}"
                        </div>
                    )}

                    <AnimatePresence mode="popLayout">
                        {results.map((student) => (
                            <motion.div
                                key={student.studentId}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="bg-card border border-border rounded-xl p-4 flex items-center gap-4 hover:shadow-md transition-shadow group"
                            >
                                <div className="w-16 h-16 rounded-full bg-muted overflow-hidden flex-shrink-0 border border-border">
                                    {student.studentPhotoUrl ? (
                                        <img src={student.studentPhotoUrl} alt={student.firstName} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                            <User size={32} />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="text-lg font-semibold text-foreground truncate">
                                            {student.firstName} {student.lastName}
                                        </h3>
                                        <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium border border-primary/20">
                                            {student.admissionNo}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                        <span className="flex items-center gap-1"><BookOpen size={14} /> Class {student.className} - {student.sectionName}</span>
                                        <span className="flex items-center gap-1"><User size={14} /> {student.fatherName}</span>
                                        <span className="flex items-center gap-1"><Phone size={14} /> {student.mobile}</span>
                                    </div>
                                </div>
                                <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button className="px-4 py-2 rounded-lg border border-border hover:bg-muted text-foreground transition-colors">
                                        View Profile
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            </div>
        </Layout>
    );
}
