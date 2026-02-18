'use client';

import { useState, useRef } from 'react';
import axios from 'axios';
// Import ImageKit functions for uploading and displaying images
import { upload, Image } from '@imagekit/next';
// Import error types to handle different upload errors
import {
    ImageKitAbortError,
    ImageKitInvalidRequestError,
    ImageKitUploadNetworkError,
    ImageKitServerError,
} from '@imagekit/next';

// Helper: get file extension like "png", "jpg", "mp4" from name or MIME type
const getFileExtension = (fileName, fileType) => {
    if (fileName) {
        const parts = fileName.split('.');
        if (parts.length > 1) {
            return parts[parts.length - 1].toLowerCase();
        }
    }
    if (fileType) {
        const parts = fileType.split('/');
        if (parts.length > 1) {
            return parts[1].toLowerCase();
        }
    }
    return null;
};

// Helper: is this image? (checks extension first, then MIME type)
const isImage = (fileName, fileType) => {
    const ext = getFileExtension(fileName, fileType);
    const imageExts = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp', 'ico', 'avif'];
    return (
        (ext && imageExts.includes(ext)) ||
        (fileType && fileType.toLowerCase().startsWith('image/'))
    );
};

// Helper: is this video? (checks extension first, then MIME type)
const isVideo = (fileName, fileType) => {
    const ext = getFileExtension(fileName, fileType);
    const videoExts = ['mp4', 'webm', 'ogg', 'mov', 'avi', 'mkv'];
    return (
        (ext && videoExts.includes(ext)) ||
        (fileType && fileType.toLowerCase().startsWith('video/'))
    );
};

export default function MediaUploader() {
    // State variables to track different things in our component
    const [file, setFile] = useState(null);              // Selected file from user
    const [uploading, setUploading] = useState(false);    // Is upload in progress?
    const [progress, setProgress] = useState(0);          // Upload progress (0-100)
    const [uploadedFile, setUploadedFile] = useState(null); // File data after successful upload
    const [error, setError] = useState(null);            // Any error message

    // Refs to access DOM elements and control upload cancellation
    const abortControllerRef = useRef(null);  // Used to cancel upload if needed
    const fileInputRef = useRef(null);        // Reference to file input element

    // This function runs when user selects a file
    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0]; // Get the first selected file
        if (selectedFile) {
            setFile(selectedFile);           // Save the selected file
            setError(null);                  // Clear any previous errors
            setUploadedFile(null);           // Clear previous upload result
            setProgress(0);                  // Reset progress
        }
    };

    // This function runs when user clicks "Upload" button
    const handleUpload = async () => {
        if (!file) return; // Don't do anything if no file is selected

        // Start upload process
        setUploading(true);
        setProgress(0);
        setError(null);
        abortControllerRef.current = new AbortController(); // Allow cancellation

        try {
            // Step 1: Get authentication data from our API using axios
            // This is needed to securely upload to ImageKit
            const authResponse = await axios.get('/api/upload-auth');
            const authData = authResponse.data;

            // Step 2: Upload the file to ImageKit
            const result = await upload({
                file: file,                    // The file to upload
                fileName: file.name,           // Name of the file
                folder: '/practice-uploads',   // Folder in ImageKit where file will be saved
                useUniqueFileName: true,       // Add unique ID to filename to avoid conflicts
                tags: ['practice'],            // Tags for organizing files
                publicKey: authData.publicKey, // Public key from API
                signature: authData.signature, // Security signature from API
                token: authData.token,         // Security token from API
                expire: authData.expire,       // When token expires
                // This function runs as file uploads to show progress
                onProgress: (progressEvent) => {
                    const percentCompleted = Math.round(
                        (progressEvent.loaded * 100) / progressEvent.total
                    );
                    setProgress(percentCompleted);
                },
                signal: abortControllerRef.current.signal, // Allow cancellation
            });

            // Step 3: Save the result and reset form
            setUploadedFile(result);  // Save uploaded file data
            setFile(null);            // Clear selected file
            if (fileInputRef.current) {
                fileInputRef.current.value = ''; // Reset file input
            }
        } catch (err) {
            // Handle different types of errors
            if (err instanceof ImageKitAbortError) {
                setError('Upload was cancelled');
            } else if (err instanceof ImageKitInvalidRequestError) {
                setError(`Invalid request: ${err.message}`);
            } else if (err instanceof ImageKitUploadNetworkError) {
                setError(`Network error: ${err.message}`);
            } else if (err instanceof ImageKitServerError) {
                setError(`Server error: ${err.message}`);
            } else if (axios.isAxiosError && axios.isAxiosError(err)) {
                setError(err.response?.data?.error || err.message || 'Upload failed');
            } else {
                setError(`Upload failed: ${err.message || 'Unknown error'}`);
            }
        } finally {
            // Always run this, whether upload succeeded or failed
            setUploading(false);
            abortControllerRef.current = null;
        }
    };

    // This function cancels an ongoing upload
    const handleCancel = () => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort(); // Stop the upload
            setUploading(false);
            setProgress(0);
            abortControllerRef.current = null;
        }
    };

    // Helper function: Convert file size from bytes to KB
    const formatFileSize = (bytes) => {
        return (bytes / 1024).toFixed(2);
    };

    // Helper function: Check if file is an image
    const isImage = (fileType) => {
        return fileType?.startsWith('image/');
    };

    // Helper function: Check if file is a video
    const isVideo = (fileType) => {
        return fileType?.startsWith('video/');
    };

    return (
        <div className="w-full max-w-2xl mx-auto p-6 space-y-6">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors">
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleFileChange}
                    disabled={uploading}
                    className="hidden"
                    id="file-upload"
                />
                <label
                    htmlFor="file-upload"
                    className="cursor-pointer flex flex-col items-center space-y-2"
                >
                    <svg
                        className="w-12 h-12 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                        />
                    </svg>
                    <span className="text-gray-600 font-medium">
                        {file ? file.name : 'Choose an image or video to upload'}
                    </span>
                    <span className="text-sm text-gray-500">
                        {file && `Size: ${formatFileSize(file.size)} KB`}
                    </span>
                </label>
            </div>

            {file && !uploading && !uploadedFile && (
                <button
                    onClick={handleUpload}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Upload File
                </button>
            )}

            {uploading && (
                <div className="space-y-4">
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div
                            className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">
                            Uploading... {progress}%
                        </span>
                        <button
                            onClick={handleCancel}
                            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
                    <p className="font-medium">Error:</p>
                    <p className="text-sm">{error}</p>
                </div>
            )}

            {uploadedFile && (
                <div className="space-y-4">
                    <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">
                        <p className="font-medium">Upload successful!</p>
                    </div>

                    <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                        <div className="space-y-2">
                            <p className="text-sm text-gray-600">
                                <span className="font-medium">File ID:</span> {uploadedFile.fileId}
                            </p>
                            <p className="text-sm text-gray-600">
                                <span className="font-medium">File Name:</span> {uploadedFile.name}
                            </p>
                            <p className="text-sm text-gray-600">
                                <span className="font-medium">File Size:</span>{' '}
                                {formatFileSize(uploadedFile.size)} KB
                            </p>
                        </div>

                        <div className="mt-4">
                            {isImage(uploadedFile.name, uploadedFile.fileType) && (
                                <div className="rounded-lg overflow-hidden border border-gray-200">
                                    <Image
                                        src={uploadedFile.url}
                                        alt={uploadedFile.name}
                                        width={800}
                                        height={600}
                                        className="w-full h-auto"
                                    />
                                </div>
                            )}

                            {isVideo(uploadedFile.name, uploadedFile.fileType) && (
                                <div className="rounded-lg overflow-hidden border border-gray-200">
                                    <video
                                        src={uploadedFile.url}
                                        controls
                                        className="w-full h-auto"
                                    >
                                        Your browser does not support the video tag.
                                    </video>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
