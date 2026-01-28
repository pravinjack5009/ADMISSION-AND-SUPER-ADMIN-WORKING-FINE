import React, { useEffect, useState } from 'react';
import axios from '@/lib/axios';
import { Upload, Check, Trash2, FileText } from 'lucide-react';
import { admissionService } from '@/services/admissionService';

export default function StepDocuments({ data, update }: any) {
    const [docTypes, setDocTypes] = useState<any[]>([]);
    // Documents state: array of { documentTypeId, documentPath, isVerified }

    useEffect(() => {
        loadDocTypes();
    }, []);

    const loadDocTypes = async () => {
        const res = await axios.get('/Masters/documents');
        setDocTypes(res.data);
    };

    const handleUpload = async (file: File, typeId: number) => {
        try {
            const res = await admissionService.uploadDocument(file);
            const path = res.data.path;

            const currentDocs = data.documents || [];
            // Replace if exists
            const existingIndex = currentDocs.findIndex((d: any) => d.documentTypeId === typeId);
            let newDocs;

            const docObj = { documentTypeId: typeId, documentPath: path, isVerified: false };

            if (existingIndex >= 0) {
                newDocs = [...currentDocs];
                newDocs[existingIndex] = docObj;
            } else {
                newDocs = [...currentDocs, docObj];
            }

            update({ documents: newDocs });
        } catch (error) {
            console.error('Upload failed', error);
        }
    };

    const removeDoc = (typeId: number) => {
        const newDocs = (data.documents || []).filter((d: any) => d.documentTypeId !== typeId);
        update({ documents: newDocs });
    };

    const getUploadedDoc = (typeId: number) => {
        return (data.documents || []).find((d: any) => d.documentTypeId === typeId);
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="text-lg font-semibold border-b pb-2 mb-2">Document Uploads</div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {docTypes.map((type: any) => {
                    const uploaded = getUploadedDoc(type.id);
                    return (
                        <div key={type.id} className={`p-4 border rounded-lg flex items-center justify-between ${uploaded ? 'bg-green-50 border-green-200' : 'bg-card'}`}>
                            <div className="flex items-center gap-3">
                                <div className={`h-10 w-10 rounded-full flex items-center justify-center ${uploaded ? 'bg-green-100 text-green-600' : 'bg-muted text-muted-foreground'}`}>
                                    {uploaded ? <Check size={20} /> : <FileText size={20} />}
                                </div>
                                <div>
                                    <div className="font-medium">{type.documentName}</div>
                                    <div className="text-xs text-muted-foreground">{type.isMandatory ? 'Required' : 'Optional'}</div>
                                </div>
                            </div>

                            <div>
                                {uploaded ? (
                                    <div className="flex items-center gap-2">
                                        <a href={'http://localhost:5000' + uploaded.documentPath} target="_blank" rel="noreferrer" className="text-sm text-blue-600 underline">View</a>
                                        <button onClick={() => removeDoc(type.id)} className="text-red-500 hover:bg-red-50 p-1 rounded">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ) : (
                                    <label className="cursor-pointer bg-primary text-primary-foreground px-3 py-1.5 rounded text-sm flex items-center gap-2 hover:bg-primary/90">
                                        <Upload size={14} /> Upload
                                        <input type="file" className="hidden" onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0], type.id)} />
                                    </label>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
