export type SpyCat = {
  id: number;
  name: string;
  years_of_experience: number;
  breed: string;
  salary: string;
};

const BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://127.0.0.1:8000/api";

async function handle<T>(res: Response): Promise<T> {
  if (res.ok) return (await res.json()) as T;
  let detail = "Request failed";
  try {
    const data = await res.json();
    if (data?.detail) detail = data.detail;
    else if (typeof data === "object") detail = JSON.stringify(data);
  } catch { /* ignore */ }
  throw new Error(detail);
}

export async function getCats(): Promise<SpyCat[]> {
  const res = await fetch(`${BASE}/cats/`, { cache: "no-store" });
  return handle<SpyCat[]>(res);
}

export async function createCat(payload: {
  name: string;
  years_of_experience: number;
  breed: string;
  salary: string;
}): Promise<SpyCat> {
  const res = await fetch(`${BASE}/cats/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handle<SpyCat>(res);
}

export async function patchCatSalary(id: number, salary: string): Promise<SpyCat> {
  const res = await fetch(`${BASE}/cats/${id}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ salary }),
  });
  return handle<SpyCat>(res);
}

export async function deleteCat(id: number): Promise<void> {
  const res = await fetch(`${BASE}/cats/${id}/`, { method: "DELETE" });
  if (!res.ok && res.status !== 204) await handle(res);
}
