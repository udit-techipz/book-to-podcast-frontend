"use client";

import { useState, useEffect } from "react";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export default function Home() {
  const [pdfUrl, setPdfUrl] = useState("");
  const [file, setFile] = useState(null);
  const [jobId, setJobId] = useState(null);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  // =========================
  // PARSE (URL or FILE)
  // =========================

  const handleParse = async () => {
    try {
      setLoading(true);

      const formData = new FormData();

      if (file) {
        formData.append("pdf", file);
      } else if (pdfUrl) {
        formData.append("pdf_url", pdfUrl);
      } else {
        alert("Please provide a PDF URL or upload a file.");
        setLoading(false);
        return;
      }

      const res = await fetch(`${BASE_URL}/parse`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!data.ok) {
        alert(data.error || "Parse failed");
        setLoading(false);
        return;
      }

      setJobId(data.job_id);
      setLoading(false);
    } catch (err) {
      alert("Parse error");
      setLoading(false);
    }
  };

  // =========================
  // GENERATE AUDIO
  // =========================

  const handleGenerateAudio = async () => {
    if (!jobId) return;

    setGenerating(true);

    await fetch(`${BASE_URL}/generate-audio`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ job_id: jobId }),
    });

    pollStatus();
  };

  // =========================
  // POLL JOB STATUS
  // =========================

  const pollStatus = () => {
    const interval = setInterval(async () => {
      const res = await fetch(`${BASE_URL}/job-status/${jobId}`);
      const data = await res.json();

      if (data.ok) {
        setJob(data.job);

        if (
          data.job.status === "audio_ready" ||
          data.job.status === "failed"
        ) {
          clearInterval(interval);
          setGenerating(false);
        }
      }
    }, 3000);
  };

  // =========================
  // UI
  // =========================

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0f172a",
        color: "white",
        padding: "40px",
        fontFamily: "sans-serif",
      }}
    >
      <h1 style={{ fontSize: 28, marginBottom: 30 }}>
        Executive AI Briefing
      </h1>

      {/* PDF URL */}
      <div style={{ marginBottom: 20 }}>
        <input
          type="text"
          placeholder="Paste public PDF URL"
          value={pdfUrl}
          onChange={(e) => setPdfUrl(e.target.value)}
          style={{
            width: "100%",
            padding: 12,
            borderRadius: 8,
            border: "1px solid #334155",
            background: "#1e293b",
            color: "white",
          }}
        />
      </div>

      {/* OR Divider */}
      <p style={{ opacity: 0.6, marginBottom: 10 }}>— OR —</p>

      {/* File Upload */}
      <div style={{ marginBottom: 30 }}>
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files[0])}
        />
      </div>

      {/* Parse Button */}
      <button
        onClick={handleParse}
        disabled={loading}
        style={{
          padding: "12px 24px",
          borderRadius: 8,
          border: "none",
          background: "#2563eb",
          color: "white",
          cursor: "pointer",
        }}
      >
        {loading ? "Processing..." : "Generate Executive Script"}
      </button>

      {/* After Parse */}
      {jobId && (
        <div style={{ marginTop: 40 }}>
          <p>Job ID: {jobId}</p>

          {!job && (
            <button
              onClick={handleGenerateAudio}
              style={{
                marginTop: 20,
                padding: "10px 20px",
                borderRadius: 8,
                border: "none",
                background: "#10b981",
                color: "white",
                cursor: "pointer",
              }}
            >
              Generate Audio
            </button>
          )}
        </div>
      )}

      {/* Status */}
      {job && (
        <div style={{ marginTop: 40 }}>
          <h3>Status: {job.status}</h3>

          {job.status === "audio_generating" && (
            <p>Generating audio... please wait</p>
          )}

          {job.status === "audio_ready" && (
            <audio
              controls
              src={job.audio_url}
              style={{ marginTop: 20, width: "100%" }}
            />
          )}

          {job.status === "failed" && (
            <p style={{ color: "red" }}>Audio generation failed.</p>
          )}
        </div>
      )}
    </div>
  );
}
