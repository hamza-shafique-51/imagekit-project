import axios from 'axios';

// This API route fetches all files from ImageKit
// GET request: Returns list of files stored in ImageKit

export async function GET() {
    try {
        // Configuration: Where to look for files in ImageKit
        const folder = '/practice-uploads';  // Folder path in ImageKit
        const limit = '100';                 // Maximum number of files to fetch

        // Build the ImageKit API URL
        // ImageKit provides an API to list files: https://api.imagekit.io/v1/files
        const apiUrl = new URL('https://api.imagekit.io/v1/files');
        apiUrl.searchParams.append('path', folder);  // Which folder to search
        apiUrl.searchParams.append('limit', limit);  // How many files to get

        // Make request to ImageKit API using axios
        const response = await axios.get(apiUrl.toString(), {
            headers: {
                // Basic authentication: Convert private key to base64 format
                // Format: "privateKey:" encoded in base64
                Authorization: `Basic ${Buffer.from(
                    process.env.IMAGEKIT_PRIVATE_KEY + ':'
                ).toString('base64')}`,
            },
        });

        // Return files to frontend
        return Response.json(response.data);
    } catch (error) {
        console.error('Error fetching files:', error);

        // Try to forward ImageKit error if present
        const message =
            axios.isAxiosError && axios.isAxiosError(error)
                ? error.response?.data?.message || error.message
                : error.message || 'Failed to fetch files from ImageKit';

        return Response.json(
            { error: message },
            { status: 500 }
        );
    }
}
