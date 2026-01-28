import React from 'react';

export default function StepReview({ data }: any) {
    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="text-lg font-semibold border-b pb-2 text-center">Review & Submit</div>

            <div className="bg-muted/20 p-6 rounded-lg space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <span className="text-sm text-muted-foreground block">Student Name</span>
                        <span className="font-medium">{data.firstName} {data.lastName}</span>
                    </div>
                    <div>
                        <span className="text-sm text-muted-foreground block">Class</span>
                        <span className="font-medium">Class {data.classId} - Section {data.sectionId}</span>
                    </div>
                    <div>
                        <span className="text-sm text-muted-foreground block">DOB / Gender</span>
                        <span className="font-medium">{data.dateOfBirth} / {data.gender}</span>
                    </div>
                    <div>
                        <span className="text-sm text-muted-foreground block">Parent</span>
                        <span className="font-medium">{data.fatherName}</span>
                    </div>
                </div>

                <div className="border-t pt-4">
                    <span className="text-sm text-muted-foreground block mb-2">Documents Uploaded</span>
                    <div className="flex gap-2 flex-wrap">
                        {data.documents?.length > 0 ? (
                            data.documents.map((d: any, i: number) => (
                                <span key={i} className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">Document Type {d.documentTypeId}</span>
                            ))
                        ) : <span className="text-red-500 text-sm">No Documents Uploaded</span>}
                    </div>
                </div>
            </div>

            <div className="bg-yellow-50 text-yellow-800 p-4 rounded text-sm">
                <strong>Declaration:</strong> I hereby declare that the information provided is true and correct.
            </div>
        </div>
    );
}
