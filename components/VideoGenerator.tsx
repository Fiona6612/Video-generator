import React, { useState, useEffect, useCallback, useRef } from 'react';
import { generateVideoFromPrompt } from '../services/geminiService';
import { MagicWandIcon, DownloadIcon, AlertTriangleIcon } from './Icons';
import Spinner from './Spinner';

const LOADING_MESSAGES = [
  "Warming up the digital canvas...",
  "Gathering stardust and pixels...",
  "Choreographing the digital actors...",
  "Directing the cinematic flow...",
  "Rendering the final cut, frame by frame...",
  "Applying HD realistic finishing...",
  "This can take a few minutes, please wait..."
];

const VideoGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>(LOADING_MESSAGES[0]);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Fix: Use ReturnType<typeof setInterval> for browser compatibility instead of NodeJS.Timeout.
    let interval: ReturnType<typeof setInterval>;
    if (isLoading) {
      interval = setInterval(() => {
        setLoadingMessage(prev => {
          const currentIndex = LOADING_MESSAGES.indexOf(prev);
          const nextIndex = (currentIndex + 1) % LOADING_MESSAGES.length;
          return LOADING_MESSAGES[nextIndex];
        });
      }, 4000);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleSubmit = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setGeneratedVideoUrl(null);
    setError(null);
    setLoadingMessage(LOADING_MESSAGES[0]);

    // Add instructions about duration to the prompt
    const enhancedPrompt = `${prompt}. The video should be between 10 to 30 seconds long, cinematic, and photorealistic.`;

    try {
      const videoUrl = await generateVideoFromPrompt(enhancedPrompt);
      setGeneratedVideoUrl(videoUrl);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [prompt, isLoading]);

  useEffect(() => {
    if (generatedVideoUrl && videoRef.current) {
        videoRef.current.load();
        videoRef.current.play().catch(e => console.error("Autoplay was prevented:", e));
    }
  }, [generatedVideoUrl]);

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm p-6 sm:p-8 rounded-2xl shadow-2xl border border-slate-700 w-full">
      <form onSubmit={handleSubmit}>
        <div className="flex flex-col gap-4">
          <label htmlFor="prompt" className="text-lg font-medium text-slate-300">
            Describe the video you want to create
          </label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., An epic cinematic shot of a knight riding a futuristic motorcycle on a highway on Mars, photorealistic, 8k"
            className="w-full h-32 p-4 bg-slate-900/70 border border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors duration-300 resize-none placeholder-slate-500"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !prompt.trim()}
            className="group inline-flex items-center justify-center px-6 py-3 h-12 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg shadow-lg transition-all duration-300 ease-in-out hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-pink-500 disabled:opacity-50 disabled:cursor-not-allowed disabled:saturate-50"
          >
            {isLoading ? (
              <Spinner />
            ) : (
              <MagicWandIcon className="w-5 h-5 mr-2 transition-transform duration-300 group-hover:rotate-12" />
            )}
            <span>{isLoading ? 'Generating...' : 'Generate Video'}</span>
          </button>
        </div>
      </form>

      <div className="mt-8 min-h-[300px] flex items-center justify-center bg-slate-900/50 rounded-lg border border-slate-700 p-4">
        {isLoading && (
          <div className="text-center">
             <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-pink-500 mx-auto"></div>
            <p className="mt-4 text-lg text-slate-300">{loadingMessage}</p>
          </div>
        )}
        {error && (
          <div className="text-center text-red-400 flex flex-col items-center">
            <AlertTriangleIcon className="w-12 h-12 mb-2" />
            <p className="font-semibold">Generation Failed</p>
            <p className="text-sm">{error}</p>
          </div>
        )}
        {generatedVideoUrl && (
          <div className="w-full flex flex-col gap-4 items-center">
            <video
              ref={videoRef}
              key={generatedVideoUrl}
              controls
              autoPlay
              loop
              muted
              playsInline
              className="w-full max-w-full rounded-lg shadow-lg"
            >
              <source src={generatedVideoUrl} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
             <a
              href={generatedVideoUrl}
              download={`fionas_video_${Date.now()}.mp4`}
              className="group inline-flex items-center justify-center px-5 py-2 bg-slate-700 text-white font-medium rounded-lg transition-colors hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-purple-500"
            >
              <DownloadIcon className="w-5 h-5 mr-2" />
              Download Video
            </a>
          </div>
        )}
        {!isLoading && !error && !generatedVideoUrl && (
            <div className="text-center text-slate-500">
                <p>Your generated video will appear here.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default VideoGenerator;