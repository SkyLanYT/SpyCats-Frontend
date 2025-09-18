"use client";
import { useState } from "react";
import { createCat, SpyCat } from "@/lib/api";

type Props = { onCreated(cat: SpyCat): void; onError(msg: string): void; };

export default function CatForm({ onCreated, onError }: Props) {
  const [name, setName] = useState("");
  const [yexp, setYexp] = useState<string>("");
  const [breed, setBreed] = useState("");
  const [salary, setSalary] = useState("0");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (!name.trim()) throw new Error("Name is required");
      if (!breed.trim()) throw new Error("Breed required");
      if (Number.isNaN(Number(salary))) throw new Error("Salary should be a number");
      const cat = await createCat({
        name: name.trim(),
        years_of_experience: Number(yexp) || 0,
        breed: breed.trim(),
        salary: String(salary),
      });
      onCreated(cat);
      setName(""); setYexp(0); setBreed(""); setSalary("0");
    } catch (err: any) {
      onError(err?.message ?? "Creation error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-3">
      <div className="grid gap-1">
        <label className="label">Name</label>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="grid gap-1">
        <label className="label">Years of experience</label>
        <input type="number" className="input" value={yexp}
               onChange={(e) => setYexp(parseInt(e.target.value || "0", 10))} />
      </div>
      <div className="grid gap-1">
        <label className="label">Breed (checked via TheCatAPI)</label>
        <input className="input" value={breed} onChange={(e) => setBreed(e.target.value)} />
      </div>
      <div className="grid gap-1">
        <label className="label">Salary</label>
        <input className="input" value={salary} onChange={(e) => setSalary(e.target.value)} />
      </div>
      <div>
        <button disabled={loading} className="button">
          {loading ? "Creating..." : "Create"}
        </button>
      </div>
    </form>
  );
}
