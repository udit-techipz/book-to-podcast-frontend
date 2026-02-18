const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export async function parsePdf(pdfUrl) {
  const res = await fetch(`${BASE_URL}/parse`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pdf_url: pdfUrl }),
  });

  const data = await res.json();
  return data;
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
