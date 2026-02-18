"use client";

import { useState } from "react";
import { parsePdf, generateAudio, getJobStatus } from "../lib/api";

export default function Home() {
  const [pdfUrl, setPdfUrl] = useState("");
  const [pdfFile, setPdfFile] = useState("");
  const [jobId, setJobId] = useState(null);
  const [jobData, setJobData] = useState(null);

  const [parsing, setParsing] = useState(false);
  const [generating, setGenerating] = useState(false);

  const handleParse = async () => {
    setloading(true);

	let result;

      if (pdfFile) {
        const formData = new FormData();
	formData.append("pdf", pdfFile);

      const res = await fetch('$(BASE_URL)/parse', {
	method: "POST",
	body: formData,
  });

      result = await res.json();
    } else {
      result = await parsePDF(pdfUrl);
    }

      if (result.ok) {
	setJobId(result.job_id);
    } else {
    }

    setloading(false);
};

  const handleGenerateAudio = async () => {
    if (!jobId) return;

    setGenerating(true);

    await generateAudio(jobId);
    pollStatus();
  };

  const pollStatus = async () => {
    const interval = setInterval(async () => {
      const status = await getJobStatus(jobId);

      if (status.ok) {
        setJobData(status);

        if (status.job.status === "audio_ready") {
          clearInterval(interval);
          setGenerating(false);
        }
      }
    }, 3000);
  };

  return (
    <div style={{ padding: 40, maxWidth: 800 }}>
      <h1>Book to Podcast</h1>

<label htmlFor="pdfUrl" style={{ display: "block", marginBottom: 8 }}>
  Public PDF URL
</label>

<input
	type="file"
	accept="application/pdf"
	onChange={(e) => setPdfFile(e.target.files[0])}
/>

      <button onClick={handleParse} disabled={parsing}>
        {parsing ? "Parsing..." : "Parse PDF"}
      </button>

      {jobId && (
        <>
          <p><strong>Job ID:</strong> {jobId}</p>

          <button
            onClick={handleGenerateAudio}
            disabled={generating}
            style={{ marginTop: 10 }}
          >
            {generating ? "Generating Audio..." : "Generate Audio"}
          </button>
        </>
      )}

      {jobData && (
        <div style={{ marginTop: 30 }}>
          <h2>Status: {jobData.job.status}</h2>

          {jobData.chapters.map((chapter) => (
            <div key={chapter.chapter_index} style={{ marginBottom: 20 }}>
              <h3>{chapter.title}</h3>

              {chapter.audio_url ? (
                <audio controls src={chapter.audio_url}></audio>
              ) : (
                <p>Generating...</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
