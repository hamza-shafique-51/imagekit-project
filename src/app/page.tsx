// Import components
import MediaUploader from "@/components/MediaUploader";
import MediaGallery from "@/components/MediaGallery";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full flex-col items-center justify-center py-8 px-4">
        <div className="w-full max-w-6xl space-y-12">
          {/* Page title */}
          <h1 className="text-3xl font-semibold text-center mb-8 text-black dark:text-zinc-50">
            ImageKit Media Manager
          </h1>
          
          <div className="space-y-8">
            {/* Upload section */}
            <div>
              <h2 className="text-xl font-semibold mb-4 text-black dark:text-zinc-50">
                Upload New Media
              </h2>
              <MediaUploader />
            </div>
            
            {/* Gallery section */}
            <div className="border-t border-gray-200 pt-8">
              <MediaGallery />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
