"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";

interface AudioRecorderProps {
  onTranscriptionComplete: (transcript: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export function AudioRecorder({ onTranscriptionComplete, setLoading, setError }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    if (typeof window !== "undefined" && navigator.mediaDevices) {
      setError(null); // Clear any previous errors
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        mediaRecorderRef.current = new MediaRecorder(stream);
        audioChunksRef.current = [];

        mediaRecorderRef.current.ondataavailable = (event) => {
          audioChunksRef.current.push(event.data);
        };

        mediaRecorderRef.current.onstop = () => {
          const audioBlob = new Blob(audioChunksRef.current, {
            type: "audio/webm",
          });
          const url = URL.createObjectURL(audioBlob);
          setAudioURL(url);
        };

        mediaRecorderRef.current.start();
        setIsRecording(true);
      } catch (err: any) {
        console.error("Error accessing microphone:", err);
        setError("Could not access microphone. Please ensure it's connected and permissions are granted.");
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleUploadRecording = async () => {
    if (audioURL) {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(audioURL);
        const audioBlob = await response.blob();

        const formData = new FormData();
        formData.append("audio", audioBlob, "recorded_audio.webm");

        const transcribeResponse = await fetch("/api/transcribe", {
          method: "POST",
          body: formData,
        });

        if (!transcribeResponse.ok) {
          const errorData = await transcribeResponse.json();
          throw new Error(errorData.error || "Transcription failed.");
        }

        const data = await transcribeResponse.json();
        onTranscriptionComplete(data.transcript);
      } catch (err: any) {
        console.error("Error uploading recorded audio:", err);
        setError(err.message || "Failed to transcribe recorded audio.");
      } finally {
        setLoading(false);
        setAudioURL(null); // Clear recorded audio after processing
      }
    } else {
      setError("No audio recorded to upload.");
    }
  };

  return (
    <div className="flex flex-col space-y-4">
      <Button onClick={isRecording ? stopRecording : startRecording}>
        {isRecording ? "Stop Recording" : "Start Recording"}
      </Button>
      {audioURL && (
        <div className="flex flex-col space-y-2">
          <audio src={audioURL} controls className="w-full" />
          <Button onClick={handleUploadRecording}>Upload Recording</Button>
        </div>
      )}
    </div>
  );
}
