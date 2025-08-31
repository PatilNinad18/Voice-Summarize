"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

interface PastUploadsProps {
  onSelectTranscript: (transcript: string) => void;
  savedTranscripts: SavedTranscript[];
  setSavedTranscripts: React.Dispatch<React.SetStateAction<SavedTranscript[]>>;
}

interface SavedTranscript {
  id: string;
  timestamp: string;
  transcript: string;
}

export function PastUploads({ onSelectTranscript, savedTranscripts, setSavedTranscripts }: PastUploadsProps) {

  // useEffect to load from localStorage is now in app/page.tsx

  const clearTranscripts = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("voice_summa_transcripts");
      setSavedTranscripts([]);
      alert("Past uploads cleared.");
    }
  };

  return (
    <Card className="mt-4">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Past Uploads</CardTitle>
        <Button variant="outline" size="sm" onClick={clearTranscripts} disabled={savedTranscripts.length === 0}>
          Clear All
        </Button>
      </CardHeader>
      <CardContent>
        {savedTranscripts.length > 0 ? (
          <ScrollArea className="h-[150px] w-full rounded-md border p-4">
            <div className="space-y-2">
              {savedTranscripts.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between items-center p-2 border rounded-md cursor-pointer hover:bg-accent hover:text-accent-foreground"
                  onClick={() => onSelectTranscript(item.transcript)}
                >
                  <span className="text-sm">{item.timestamp}</span>
                  <Button variant="ghost" size="sm">Load</Button>
                </div>
              ))}
            </div>
          </ScrollArea>
        ) : (
          <p className="text-sm text-muted-foreground">No past uploads found.</p>
        )}
      </CardContent>
    </Card>
  );
}
