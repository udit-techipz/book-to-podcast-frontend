const BASE_URL = "https://pdf-parser-service-production-ed79.up.railway.app";

export async function parsePdf(pdfUrl) {
  const res = await fetch(`${BASE_URL}/parse`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pdf_url: pdfUrl }),
  });

  return res.json();
}

export async function generateAudio(jobId) {
  const res = await fetch(`${BASE_URL}/generate-audio`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ job_id: jobId }),
  });

  return res.json();
}

export async function getJobStatus(jobId) {
  const res = await fetch(`${BASE_URL}/job-status/${jobId}`);
  return res.json();
}
