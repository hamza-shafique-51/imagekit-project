// Import ImageKit function to generate secure upload authentication
// This must be imported from '/server' because it uses private keys
import { getUploadAuthParams } from '@imagekit/next/server';

// This API route provides secure authentication for file uploads
// GET request: Returns authentication tokens needed to upload files
export async function GET() {
    // Generate secure authentication parameters
    // These are needed to prove we have permission to upload to ImageKit
    const { token, expire, signature } = getUploadAuthParams({
        privateKey: process.env.IMAGEKIT_PRIVATE_KEY,   // Secret key (never expose to frontend!)
        publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY, // Public key (safe to share)
        // expire: 30 * 60,  // Optional: How long token is valid (in seconds, max 1 hour)
    });

    // Return authentication data to the frontend
    return Response.json({
        token,      // Security token
        expire,     // When token expires
        signature,  // Security signature
        publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY // Public key
    });
}
