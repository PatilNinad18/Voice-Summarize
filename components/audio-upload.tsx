"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface AudioUploadProps {
  onTranscriptionComplete: (transcript: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export function AudioUpload({ onTranscriptionComplete, setLoading, setError }: AudioUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setSelectedFile(event.target.files[0]);
    } else {
      setSelectedFile(null);
    }
  };

  const handleUpload = async () => {
    if (selectedFile) {
      setLoading(true);
      setError(null);
      const formData = new FormData();
      formData.append("audio", selectedFile);

      try {
        const response = await fetch("/api/transcribe", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Transcription failed.");
        }

        const data = await response.json();
        onTranscriptionComplete(data.transcript);
      } catch (err: any) {
        console.error("Error uploading file:", err);
        setError(err.message || "Failed to transcribe audio.");
      } finally {
        setLoading(false);
        setSelectedFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    } else {
      setError("Please select an audio file to upload.");
    }
  };

  return (
    <div className="flex flex-col space-y-4">
      <Input
        type="file"
        accept=".mp3,.wav"
        onChange={handleFileChange}
        ref={fileInputRef}
      />
      <Button onClick={handleUpload} disabled={!selectedFile}>
        Upload Audio
      </Button>
    </div>
  );
}
