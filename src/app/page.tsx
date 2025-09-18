"use client";
import { useEffect, useState } from "react";
import { getCats, patchCatSalary, deleteCat, SpyCat } from "@/lib/api";
import CatForm from "@/components/CatForm";
import { getBreedImageByName } from "@/lib/catImages";

type RowState = { editingSalary: string; saving: boolean; deleting: boolean; };

export default function Page() {
  const [photos, setPhotos] = useState<Record<string, string | null>>({});
  const [cats, setCats] = useState<SpyCat[]>([]);
  const [rows, setRows] = useState<Record<number, RowState>>({});
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  function setRow(id: number, patch: Partial<RowState>) {
    setRows((r) => ({
      ...r,
      [id]: { ...(r[id] ?? { editingSalary: "", saving: false, deleting: false }), ...patch },
    }));
  }

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const data = await getCats();
        setCats(data);

        const initial: Record<number, RowState> = {};
        data.forEach((c) => {
          initial[c.id] = { editingSalary: c.salary, saving: false, deleting: false };
        });
        setRows(initial);

        const entries = await Promise.all(
          Array.from(new Set(data.map((c) => c.breed))).map(async (breed) => {
            const url = await getBreedImageByName(breed);
            return [breed, url] as const;
          })
        );
        setPhotos((prev) => {
          const next = { ...prev };
          for (const [breed, url] of entries) next[breed] = url;
          return next;
        });
      } catch (e: any) {
        setErr(e?.message ?? "Failed to load cats");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function saveSalary(cat: SpyCat) {
    const value = rows[cat.id]?.editingSalary ?? cat.salary;
    setRow(cat.id, { saving: true });
    try {
      const updated = await patchCatSalary(cat.id, value);
      setCats((list) => list.map((c) => (c.id === cat.id ? updated : c)));
      setRow(cat.id, { editingSalary: updated.salary, saving: false });
      setMsg(`Salary for ${updated.name} update`);
    } catch (e: any) {
      setRow(cat.id, { saving: false });
      setErr(e?.message ?? "Failed to update");
    }
  }

  async function removeCat(cat: SpyCat) {
    if (!confirm(`Delete cat "${cat.name}"?`)) return;
    setRow(cat.id, { deleting: true });
    try {
      await deleteCat(cat.id);
      setCats((list) => list.filter((c) => c.id !== cat.id));
      setMsg(`Cat "${cat.name}" deleted`);
    } catch (e: any) {
      setErr(e?.message ?? "Unable to delete");
    } finally {
      setRow(cat.id, { deleting: false });
    }
  }

  function onCreated(cat: SpyCat) {
    setCats((list) => [...list, cat]);
    setRows((r) => ({
      ...r,
      [cat.id]: { editingSalary: cat.salary, saving: false, deleting: false },
    }));
    setMsg(`Кота "${cat.name}" створено`);

    if (!(cat.breed in photos)) {
      (async () => {
        const url = await getBreedImageByName(cat.breed);
        setPhotos((prev) => ({ ...prev, [cat.breed]: url }));
      })();
    }
  }

  return (
    <main className="container py-10 space-y-8">
      <header className="flex items-center justify-between">
        <h1 className="h1">Spy Cats — Management</h1>
      </header>

      {msg && (
        <div className="toast toast-success" onClick={() => setMsg(null)}>
          ✅ {msg}
        </div>
      )}
      {err && (
        <div className="toast toast-error" onClick={() => setErr(null)}>
          ❌ {err}
        </div>
      )}

      <section className="card">
        <h3 className="text-xl font-medium mb-4">Add Cat</h3>
        <CatForm onCreated={onCreated} onError={setErr} />
      </section>

      <section className="card">
        <h3 className="text-xl font-medium mb-4">Cats list</h3>
        {loading ? (
          <p className="text-[var(--muted)]">Loading...</p>
        ) : cats.length === 0 ? (
          <p className="text-[var(--muted)]">Not yet available.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th className="th">Photo</th>
                  <th className="th">ID</th>
                  <th className="th">Name</th>
                  <th className="th">Experience</th>
                  <th className="th">Breed</th>
                  <th className="th">Salary</th>
                  <th className="th">Actions</th>
                </tr>
              </thead>
              <tbody>
                {cats.map((cat) => {
                  const st = rows[cat.id] ?? {
                    editingSalary: cat.salary,
                    saving: false,
                    deleting: false,
                  };
                  const url = photos[cat.breed] ?? null;
                  return (
                    <tr key={cat.id}>
                      <td className="td">
                        {url ? (
                          <img
                            src={url}
                            alt={cat.breed}
                            className="h-12 w-12 rounded-lg object-cover ring-1 ring-white/10"
                            loading="lazy"
                          />
                        ) : (
                          <div className="h-12 w-12 rounded-lg bg-white/5 ring-1 ring-white/10 grid place-items-center text-xs text-white/40">
                            N/A
                          </div>
                        )}
                      </td>
                      <td className="td">{cat.id}</td>
                      <td className="td">{cat.name}</td>
                      <td className="td">{cat.years_of_experience}</td>
                      <td className="td">{cat.breed}</td>
                      <td className="td">
                        <div className="flex items-center gap-2">
                          <input
                            className="input w-36"
                            value={st.editingSalary}
                            onChange={(e) => setRow(cat.id, { editingSalary: e.target.value })}
                          />
                          <button onClick={() => saveSalary(cat)} disabled={st.saving} className="button">
                            {st.saving ? "Saving..." : "Save"}
                          </button>
                        </div>
                      </td>
                      <td className="td">
                        <button onClick={() => removeCat(cat)} disabled={st.deleting} className="button-danger">
                          {st.deleting ? "Deleting..." : "Delete"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
