"use client";

import { useState } from "react";
import { hearStay } from "@/lib/stay/hear";
import type { StayPack } from "@/lib/stay/types";

const ES_FIELDS = [
  { key: "civilite", label: "Tratamiento", hear: "tratamiento", gloss: "Title (Sr. / Sra.)" },
  { key: "nom", label: "Apellidos", hear: "apellidos", gloss: "Surname / family name" },
  { key: "prenom", label: "Nombre", hear: "nombre", gloss: "First name" },
  { key: "age", label: "Edad", hear: "edad", gloss: "Age" },
  { key: "nationalite", label: "Nacionalidad", hear: "nacionalidad", gloss: "Nationality" },
  { key: "ville", label: "Ciudad y país", hear: "ciudad y país", gloss: "Hometown and country" },
  { key: "profession", label: "Profesión", hear: "profesión", gloss: "Job or student status" },
  { key: "loisirs", label: "Aficiones", hear: "aficiones", gloss: "Hobbies" },
  { key: "dispo", label: "Disponibilidad", hear: "disponibilidad", gloss: "When you are available" },
  { key: "post", label: "Posición", hear: "posición", gloss: "Playing position" },
] as const;

const DE_FIELDS = [
  { key: "civilite", label: "Anrede", hear: "Anrede", gloss: "Title (Herr / Frau)" },
  { key: "nom", label: "Nachname", hear: "Nachname", gloss: "Surname / family name" },
  { key: "prenom", label: "Vorname", hear: "Vorname", gloss: "First name" },
  { key: "age", label: "Alter", hear: "Alter", gloss: "Age" },
  { key: "nationalite", label: "Nationalität", hear: "Nationalität", gloss: "Nationality" },
  { key: "ville", label: "Ort und Land", hear: "Ort und Land", gloss: "Hometown and country" },
  { key: "profession", label: "Beruf", hear: "Beruf", gloss: "Job or student status" },
  { key: "loisirs", label: "Hobbys", hear: "Hobbys", gloss: "Hobbies" },
  { key: "dispo", label: "Verfügbarkeit", hear: "Verfügbarkeit", gloss: "When you are available" },
  { key: "post", label: "Position", hear: "Position", gloss: "Playing position" },
] as const;

export function StaySignUpForm({
  pack,
  kind = "sport",
  initialValues,
  onSubmit,
}: {
  pack: StayPack;
  kind?: "sport" | "friends";
  initialValues?: Record<string, string>;
  onSubmit: (values: Record<string, string>) => void;
}) {
  const es = pack.id === "espanol";
  const friends = kind === "friends";
  const fields = (es ? ES_FIELDS : DE_FIELDS).filter((field) => friends ? field.key !== "post" : true);
  const [values, setValues] = useState<Record<string, string>>(initialValues ?? {});
  const [asked, setAsked] = useState<string | null>(null);
  const [error, setError] = useState("");
  const title = friends
    ? es
      ? "Ficha de intercambio"
      : "Stammtisch-Anmeldung"
    : es
      ? "Boletín del club"
      : "Vereinsbogen";

  return (
    <section className="sj-sheet" aria-label={title}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#3c2d1e]/20 pb-3">
        <div className="font-mono text-[11px] uppercase leading-snug tracking-wider text-[#5c4934]">
          <p className="font-bold text-[#231b12]">{es ? "Ayuntamiento de Carmona" : "Gemeinde Bacharach"}</p>
          <p>
            {friends
              ? es
                ? "Casa de la Cultura · Intercambio de idiomas"
                : "Bürgerhaus · Stammtisch / Sprachtisch"
              : es
                ? "Campo municipal · Fútbol"
                : "Sportplatz · Fußball"}
          </p>
          <p className="mt-1 text-[10px]">
            {friends
              ? es
                ? "Formulario CF-08A — En español"
                : "Formblatt CF-08A — Auf Deutsch"
              : es
                ? "Formulario AS-14B — En español"
                : "Formblatt AS-14B — Auf Deutsch"}
          </p>
        </div>
      </div>
      <h2 className="mt-3 font-serif text-2xl font-bold">{title}</h2>
      {fields.map((field) => (
        <label key={field.key} className="mt-3 block text-sm font-semibold">
          <span className="flex items-center justify-between gap-2">
            <span>
              {field.label}
              {field.key === "nom" || field.key === "prenom" || field.key === "nationalite" || field.key === "loisirs" ? " *" : ""}
            </span>
            <button
              type="button"
              className="text-xs font-semibold underline"
              onClick={() => {
                setAsked(field.key);
                void hearStay(pack.id, pack.id === "espanol" ? "lucia" : "lena", field.hear, pack.stems, pack.chrome.notLanguage);
              }}
            >
              {pack.chrome.hear}
            </button>
          </span>
          <input
            className="mt-1 w-full rounded-lg border px-3 py-2"
            value={values[field.key] ?? ""}
            onChange={(e) => {
              setError("");
              setValues((prev) => ({ ...prev, [field.key]: e.target.value }));
            }}
          />
          {asked === field.key ? <span className="mt-1 block text-xs font-normal text-[#8b5e34]">{field.gloss}</span> : null}
        </label>
      ))}
      {error ? <p className="sj-error mt-2">{error}</p> : null}
      <button
        type="button"
        className="mt-4 min-h-11 w-full rounded-xl bg-[#231b12] font-bold text-[#fbf7ee]"
        onClick={() => {
          if (!values.nom?.trim() || !values.prenom?.trim() || !values.nationalite?.trim() || !values.loisirs?.trim()) {
            setError(es ? "Ficha incompleta: rellene los campos obligatorios (*)." : "Bogen unvollständig: Pflichtfelder (*) ausfüllen.");
            return;
          }
          onSubmit(values);
        }}
      >
        {friends ? (es ? "Al intercambio →" : "Zum Stammtisch →") : es ? "Al campo →" : "Zum Platz →"}
      </button>
    </section>
  );
}
