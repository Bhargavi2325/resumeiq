const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

function token() {
  return localStorage.getItem("resumeiq_token");
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (token()) headers.set("Authorization", `Bearer ${token()}`);
  if (!(init.body instanceof FormData)) headers.set("Content-Type", "application/json");
  const response = await fetch(`${API_URL}/api${path}`, { ...init, headers });
  if (!response.ok) {
    const body = await response.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(body.detail || "Request failed");
  }
  return response.json();
}

export const api = {
  register: (email: string, password: string, full_name: string) =>
    request("/auth/register", { method: "POST", body: JSON.stringify({ email, password, full_name }) }),
  login: (email: string, password: string) =>
    request<{ access_token: string }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  me: () => request<{ id: number; email: string; full_name: string }>("/auth/me"),
  analyzeText: (resume_text: string, job_description: string, title: string) =>
    request("/analyses", { method: "POST", body: JSON.stringify({ resume_text, job_description, title }) }),
  analyzeUpload: (resume: File, job_description: string, title: string) => {
    const form = new FormData();
    form.append("resume", resume);
    form.append("job_description", job_description);
    form.append("title", title);
    return request("/analyses/upload", { method: "POST", body: form });
  },
  list: () => request("/analyses"),
  get: (id: number) => request(`/analyses/${id}`),
};
