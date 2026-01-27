import { useState, useEffect } from 'react';
import api from '@/lib/axios';
import { FileText, Upload, CheckCircle, XCircle, Trash2, Eye } from 'lucide-react';

interface Document {
    id: number;
    documentType: string;
    fileName: string;
    filePath: string;
    isVerified: boolean;
    uploadedAt: string;
}

export default function AdmissionDocuments({ admissionId, readOnly = false }: { admissionId: string; readOnly?: boolean }) {
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);

    // Upload State
    const [selectedType, setSelectedType] = useState('Birth Certificate');
    const [file, setFile] = useState<File | null>(null);

    const docTypes = [
        "Birth Certificate",
        "Aadhar Card",
        "Transfer Certificate",
        "Previous Marks Card",
        "Community Certificate",
        "Passport Photo"
    ];

    useEffect(() => {
        if (admissionId) fetchDocuments();
    }, [admissionId]);

    const fetchDocuments = async () => {
        try {
            const res = await api.get(`/Document/${admissionId}`);
            setDocuments(res.data);
        } catch (error) {
            console.error("Failed to fetch docs", error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpload = async () => {
        if (!file) return;
        setUploading(true);

        const formData = new FormData();
        formData.append('admissionId', admissionId);
        formData.append('documentType', selectedType);
        formData.append('file', file);

        try {
            await api.post('/Document/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setFile(null);
            fetchDocuments();
        } catch (error) {
            console.error("Upload failed", error);
            alert("Upload failed");
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this document?")) return;
        try {
            await api.delete(`/Document/${id}`);
            setDocuments(prev => prev.filter(d => d.id !== id));
        } catch (error) {
            console.error("Delete failed", error);
        }
    };

    const handleVerify = async (id: number, status: boolean) => {
        try {
            await api.patch(`/Document/${id}/verify`, status, { headers: { 'Content-Type': 'application/json' } });
            setDocuments(prev => prev.map(d => d.id === id ? { ...d, isVerified: status } : d));
        } catch (error) {
            console.error("Verification failed", error);
        }
    };

    const openDocument = (path: string) => {
        // Assume API url is base
        // If path starts with /uploads, append to base URL or if in public, direct
        // For dev: http://localhost:5000 + path
        const url = `http://localhost:5000${path}`;
        window.open(url, '_blank');
    };

    return (
        <div className="space-y-6">
            {/* Upload Section */}
            {!readOnly && (
                <div className="bg-muted/30 border border-border rounded-xl p-4">
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Upload size={18} /> Upload New Document
                    </h3>
                    <div className="flex flex-col md:flex-row gap-3 items-end">
                        <div className="w-full md:w-1/3">
                            <label className="text-xs text-muted-foreground block mb-1">Document Type</label>
                            <select
                                value={selectedType}
                                onChange={(e) => setSelectedType(e.target.value)}
                                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm"
                            >
                                {docTypes.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                        <div className="w-full md:w-1/3">
                            <label className="text-xs text-muted-foreground block mb-1">Select File</label>
                            <input
                                type="file"
                                onChange={(e) => setFile(e.target.files?.[0] || null)}
                                className="w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                            />
                        </div>
                        <button
                            onClick={handleUpload}
                            disabled={!file || uploading}
                            className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
                        >
                            {uploading ? 'Uploading...' : 'Upload'}
                        </button>
                    </div>
                </div>
            )}

            {/* Document List */}
            <div className="space-y-3">
                <h3 className="font-semibold text-sm text-foreground">Uploaded Documents ({documents.length})</h3>

                {loading ? (
                    <p className="text-sm text-muted-foreground">Loading documents...</p>
                ) : documents.length === 0 ? (
                    <div className="text-center py-8 border-2 border-dashed border-border rounded-xl text-muted-foreground text-sm">
                        No documents uploaded yet.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-3">
                        {documents.map((doc) => (
                            <div key={doc.id} className="flex items-center justify-between p-3 bg-card border border-border rounded-xl group hover:border-primary/30 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-500/10 text-blue-600 rounded-lg">
                                        <FileText size={20} />
                                    </div>
                                    <div>
                                        <p className="font-medium text-sm text-foreground">{doc.documentType}</p>
                                        <p className="text-xs text-muted-foreground flex items-center gap-2">
                                            {doc.fileName} • {new Date(doc.uploadedAt).toLocaleDateString()}
                                            {doc.isVerified ? (
                                                <span className="text-green-600 flex items-center gap-1"><CheckCircle size={10} /> Verified</span>
                                            ) : (
                                                <span className="text-amber-600 flex items-center gap-1">Pending Verification</span>
                                            )}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => openDocument(doc.filePath)}
                                        className="p-2 text-muted-foreground hover:text-primary hover:bg-muted rounded-lg transition-colors"
                                        title="View"
                                    >
                                        <Eye size={16} />
                                    </button>

                                    {!readOnly && (
                                        <>
                                            <button
                                                onClick={() => handleVerify(doc.id, !doc.isVerified)}
                                                className={`p-2 rounded-lg transition-colors ${doc.isVerified ? 'text-green-600 hover:bg-green-50' : 'text-gray-400 hover:text-green-600 hover:bg-green-50'}`}
                                                title={doc.isVerified ? "Mark Unverified" : "Mark Verified"}
                                            >
                                                <CheckCircle size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(doc.id)}
                                                className="p-2 text-muted-foreground hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
