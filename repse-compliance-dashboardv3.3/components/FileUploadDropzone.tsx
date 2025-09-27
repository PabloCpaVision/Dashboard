import React, { useState } from 'react';

const UploadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
    </svg>
);

interface FileUploadDropzoneProps {
    onFileUpload: (files: File[]) => void;
}

const FileUploadDropzone: React.FC<FileUploadDropzoneProps> = ({ onFileUpload }) => {
    const [isDragging, setIsDragging] = useState(false);

    const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation(); // Necessary to allow drop
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            onFileUpload(Array.from(files));
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            onFileUpload(Array.from(files));
        }
        // Reset input to allow uploading the same file again
        if (e.target) {
            e.target.value = '';
        }
    };

    return (
        <div 
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={`relative flex flex-col items-center justify-center w-full h-full p-6 text-center bg-gray-800/40 border-2 border-dashed rounded-xl transition-colors duration-200 ease-in-out
            ${isDragging ? 'border-cyan-400 bg-gray-800/60' : 'border-gray-700/50 hover:border-gray-600'}`}
        >
            <div className="space-y-2">
                <UploadIcon />
                <p className="text-lg font-semibold text-gray-300">Arrastra y suelta archivos aquí</p>
                <p className="text-sm text-gray-500">o haz clic para seleccionar archivos</p>
            </div>
            <input 
              type="file" 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
              multiple 
              onChange={handleFileChange}
            />
        </div>
    );
};

export default FileUploadDropzone;
