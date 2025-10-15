
import { GoogleGenAI } from "@google/genai";

// Ensure the API key is available, otherwise throw an error.
if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const POLLING_INTERVAL_MS = 10000; // 10 seconds

export const generateVideoFromPrompt = async (prompt: string): Promise<string> => {
    try {
        console.log("Starting video generation for prompt:", prompt);
        let operation = await ai.models.generateVideos({
            model: 'veo-2.0-generate-001',
            prompt: prompt,
            config: {
                numberOfVideos: 1,
            },
        });

        console.log("Initial operation received:", operation);

        // Poll for the result
        while (!operation.done) {
            console.log("Operation not done, waiting...");
            await new Promise(resolve => setTimeout(resolve, POLLING_INTERVAL_MS));
            operation = await ai.operations.getVideosOperation({ operation: operation });
            console.log("Polling... Current operation status:", operation);
        }

        console.log("Operation finished:", operation);

        if (operation.error) {
             throw new Error(`Video generation failed with code ${operation.error.code}: ${operation.error.message}`);
        }

        const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;

        if (!videoUri) {
            throw new Error("Video URI not found in the response.");
        }

        console.log("Fetching video from URI:", videoUri);
        // The download link requires the API key.
        const response = await fetch(`${videoUri}&key=${process.env.API_KEY}`);

        if (!response.ok) {
            throw new Error(`Failed to fetch video file. Status: ${response.statusText}`);
        }

        const videoBlob = await response.blob();
        const videoUrl = URL.createObjectURL(videoBlob);
        
        console.log("Video URL created:", videoUrl);
        return videoUrl;

    } catch (error) {
        console.error("Error in generateVideoFromPrompt:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to generate video: ${error.message}`);
        }
        throw new Error("An unknown error occurred during video generation.");
    }
};
