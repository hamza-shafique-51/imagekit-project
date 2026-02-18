'use client';

// Import React hooks
import { useState, useEffect } from 'react';
import axios from 'axios';
// Import ImageKit Image component for optimized image display
import { Image } from '@imagekit/next';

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

export default function MediaGallery() {
    // State variables
    const [files, setFiles] = useState([]);      // List of files from ImageKit
    const [loading, setLoading] = useState(true); // Is data loading?
    const [error, setError] = useState(null);     // Any error message

    // This function fetches files from our API
    const fetchFiles = async () => {
        try {
            setLoading(true);   // Show loading state
            setError(null);     // Clear any previous errors

            // Call our API route using axios
            const response = await axios.get('/api/files');
            setFiles(response.data);     // Save files to state
        } catch (err) {
            if (axios.isAxiosError && axios.isAxiosError(err)) {
                setError(err.response?.data?.error || err.message || 'Failed to fetch files');
            } else {
                setError(err.message || 'Failed to fetch files');
            }
        } finally {
            setLoading(false);  // Hide loading state
        }
    };

    // This runs when component first loads
    // useEffect runs code after component is displayed on screen
    useEffect(() => {
        fetchFiles(); // Fetch files when page loads
    }, []);

    // Helper function: Convert file size from bytes to KB
    const formatFileSize = (bytes) => {
        if (!bytes) return '0 KB';
        return (bytes / 1024).toFixed(2);
    };

    // Helper function: Format date to readable format
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString();
    };

    // Show loading spinner while fetching data
    if (loading) {
        return (
            <div className="w-full max-w-6xl mx-auto p-6">
                <div className="text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <p className="mt-4 text-gray-600">Loading files...</p>
                </div>
            </div>
        );
    }

    // Show error message if something went wrong
    if (error) {
        return (
            <div className="w-full max-w-6xl mx-auto p-6">
                <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
                    <p className="font-medium">Error:</p>
                    <p className="text-sm">{error}</p>
                </div>
            </div>
        );
    }

    // Main gallery display
    return (
        <div className="w-full max-w-6xl mx-auto p-6 space-y-6">
            {/* Header with title and refresh button */}
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold text-gray-800">
                    Media Gallery ({files.length} files)
                </h2>
                <button
                    onClick={fetchFiles} // Refresh files when clicked
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                >
                    Refresh
                </button>
            </div>

            {/* Show message if no files found */}
            {files.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-gray-600">No files found in ImageKit</p>
                    <p className="text-sm text-gray-500 mt-2">
                        Upload some files to see them here
                    </p>
                </div>
            ) : (
                /* Display files in a grid */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {files.map((file) => (
                        <div
                            key={file.fileId} // Unique key for each file
                            className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                        >
                            {/* Preview section */}
                            <div className="aspect-video bg-gray-100 flex items-center justify-center overflow-hidden">
                                {/* Show image if file is an image (by extension or type) */}
                                {isImage(file.name, file.fileType) ? (
                                    <Image
                                        src={file.url}
                                        alt={file.name}
                                        width={400}
                                        height={300}
                                        className="w-full h-full object-cover"
                                    />
                                ) : /* Show video player if file is a video (by extension or type) */
                                    isVideo(file.name, file.fileType) ? (
                                        <video
                                            src={file.url}
                                            className="w-full h-full object-cover"
                                            controls
                                        >
                                            Your browser does not support the video tag.
                                        </video>
                                    ) : (
                                        /* Show placeholder for other file types */
                                        <div className="text-center p-4">
                                            <svg
                                                className="w-12 h-12 text-gray-400 mx-auto"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                                />
                                            </svg>
                                            <p className="text-sm text-gray-500 mt-2">
                                                {file.fileType || 'Unknown'}
                                            </p>
                                        </div>
                                    )}
                            </div>

                            {/* File information section */}
                            <div className="p-4 space-y-2">
                                <h3 className="font-medium text-gray-800 truncate" title={file.name}>
                                    {file.name}
                                </h3>
                                <div className="text-xs text-gray-500 space-y-1">
                                    <p>
                                        <span className="font-medium">Size:</span>{' '}
                                        {formatFileSize(file.size)} KB
                                    </p>
                                    <p>
                                        <span className="font-medium">Uploaded:</span>{' '}
                                        {formatDate(file.createdAt)}
                                    </p>
                                    {file.filePath && (
                                        <p className="truncate" title={file.filePath}>
                                            <span className="font-medium">Path:</span>{' '}
                                            {file.filePath}
                                        </p>
                                    )}
                                </div>
                                {/* Link to view full-size file */}
                                <a
                                    href={file.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-block mt-2 text-sm text-blue-600 hover:text-blue-800 font-medium"
                                >
                                    View Full Size →
                                </a>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
