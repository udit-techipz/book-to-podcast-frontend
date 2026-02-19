const BASE_URL = process.env.NEXT_PUBLIC_API_URL;


export async function parsePdf({ pdfUrl, file }) {
  let res;

  if (file) {
    const formData = new FormData();
    formData.append("pdf", file);

    res = await fetch(`${BASE_URL}/parse`, {
      method: "POST",
      body: formData,
    });
  } else {
    res = await fetch(`${BASE_URL}/parse`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pdf_url: pdfUrl }),
    });
  }

  if (!res.ok) throw new Error("Parse failed");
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
