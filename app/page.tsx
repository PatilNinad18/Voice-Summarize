"use client";

import { useState, useEffect } from "react";
import { AudioUpload } from "@/components/audio-upload";
import { AudioRecorder } from "@/components/audio-recorder";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button"; // Import Button component
import { Spinner } from "@/components/ui/spinner"; // Import Spinner component
import { Skeleton } from "@/components/ui/skeleton"; // Import Skeleton component
import { PastUploads } from "@/components/past-uploads"; // Import PastUploads component
import { ThemeToggle } from "@/components/theme-toggle"; // Import ThemeToggle component

interface SavedTranscript {
  id: string;
  timestamp: string;
  transcript: string;
}

export default function Home() {
  const [transcript, setTranscript] = useState<string | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [savedTranscripts, setSavedTranscripts] = useState<SavedTranscript[]>([]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedTranscripts = localStorage.getItem("voice_summa_transcripts");
      if (storedTranscripts) {
        setSavedTranscripts(JSON.parse(storedTranscripts));
      }
    }
  }, []);

  const saveTranscript = (newTranscript: string) => {
    if (typeof window !== "undefined") {
      const newSavedTranscript: SavedTranscript = {
        id: Date.now().toString(),
        timestamp: new Date().toLocaleString(),
        transcript: newTranscript,
      };
      const updatedTranscripts = [newSavedTranscript, ...savedTranscripts].slice(0, 5); // Keep last 5
      setSavedTranscripts(updatedTranscripts);
      localStorage.setItem("voice_summa_transcripts", JSON.stringify(updatedTranscripts));
    }
  };

  const handleTranscriptionComplete = (newTranscript: string) => {
    setTranscript(newTranscript);
    setSummary(null); // Clear previous summary when new transcript arrives
    setError(null);
    saveTranscript(newTranscript);
  };

  const handleSelectPastTranscript = (selectedTranscript: string) => {
    setTranscript(selectedTranscript);
    setSummary(null);
    setError(null);
  };

  const summarizeTranscript = async () => {
    if (!transcript) {
      setError("No transcript to summarize.");
      return;
    }

    setLoading(true);
    setError(null);
    setSummary(null); // Clear previous summary

    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ transcript }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Summarization failed.");
      }

      const data = await response.json();
      setSummary(data.summary);
    } catch (err: any) {
      console.error("Error summarizing transcript:", err);
      setError(err.message || "Failed to summarize transcript.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row w-full">
      <header className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-3xl font-bold">Voice Note Summarizer</h1>
        <ThemeToggle />
      </header>
      {/* Left Section: Audio upload/record form + buttons */}
      <div className="w-full md:w-1/2 p-4 border-r border-gray-200 dark:border-gray-700">
        <h2 className="text-2xl font-bold mb-4">Audio Input</h2>
        <AudioUpload onTranscriptionComplete={handleTranscriptionComplete} setLoading={setLoading} setError={setError} />
        <div className="my-4 text-center">OR</div>
        <AudioRecorder onTranscriptionComplete={handleTranscriptionComplete} setLoading={setLoading} setError={setError} />
        {loading && (
          <div className="flex items-center space-x-2 mt-4">
            <Spinner className="h-5 w-5" />
            <p>Processing audio...</p>
          </div>
        )}
        {error && <p className="text-red-500 mt-4">Error: {error}</p>}

        <PastUploads onSelectTranscript={handleSelectPastTranscript} savedTranscripts={savedTranscripts} setSavedTranscripts={setSavedTranscripts} />
      </div>

      {/* Right Section: Transcript + Summary display */}
      <div className="w-full md:w-1/2 p-4">
        <h2 className="text-2xl font-bold mb-4">Results</h2>
        <div className="grid gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Transcript</CardTitle>
            </CardHeader>
            <CardContent>
              {loading && !transcript ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-[250px]" />
                  <Skeleton className="h-4 w-[200px]" />
                </div>
              ) : transcript ? (
                <div className="flex flex-col space-y-4">
                  <p>{transcript}</p>
                  <Button onClick={summarizeTranscript} disabled={loading}>
                    Summarize Transcript
                  </Button>
                </div>
              ) : (
                <p>No transcript available.</p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent>
              {loading && !summary ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-[250px]" />
                  <Skeleton className="h-4 w-[200px]" />
                  <Skeleton className="h-4 w-[150px]" />
                </div>
              ) : summary ? (
                <p>{summary}</p>
              ) : (
                <p>No summary available.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
