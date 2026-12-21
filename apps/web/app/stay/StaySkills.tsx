"use client";

import { staySkillProfile, STAY_SKILL_INFO, STAY_SKILLS } from "@/lib/stay/world";
import type { StaySave } from "@/lib/stay/types";

export function StaySkills({ save }: { save: StaySave }) {
  const profile = staySkillProfile(save);
  return (
    <div className="stay-skills mb-3 rounded-xl bg-[#fbf7ee] p-3 text-[#231b12]">
      <p className="text-[12px] font-semibold uppercase tracking-wide text-[#8b5e34]">
        Your A1 skills (0–4 scale · 2 = functional)
      </p>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {STAY_SKILLS.map((skill) => {
          const avg = profile[skill];
          return (
            <div key={skill} className="rounded border border-black/10 bg-white px-2.5 py-1.5 text-[13px]">
              <div className="flex items-center justify-between gap-2 font-medium">
                <span>{STAY_SKILL_INFO[skill].label}</span>
                <span className="tabular-nums">{typeof avg === "number" ? avg.toFixed(1) : "—"}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
