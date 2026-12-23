import type { Role } from "@/lib/mock";

/** Personen, als die man sich im Dummy anmelden kann. */
export type Person = { code: string; name: string; rolle: "buero" | "fi" | "schueler" | "charter"; role: Role; label: string; email: string };

export const PERSONEN: Person[] = [
  { code: "BLA", name: "Birte Lange", rolle: "buero", role: "ADMIN", label: "Flugschulleitung", email: "buero@flugschule.test" },
  { code: "ABG", name: "Anna Berg", rolle: "fi", role: "INSTRUCTOR", label: "Fluglehrerin", email: "anna@flugschule.test" },
  { code: "SNO", name: "Sara Nolte", rolle: "schueler", role: "STUDENT", label: "Flugschülerin", email: "sara@flugschule.test" },
  { code: "PWE", name: "Paul Weber", rolle: "schueler", role: "STUDENT", label: "Flugschüler", email: "paul@flugschule.test" },
  { code: "FOH", name: "Frank Ohm", rolle: "charter", role: "CHARTER", label: "Charterpilot", email: "frank@flugschule.test" },
];

export const PERSON_KEY = "cd-person";

export const personVon = (code: string | null | undefined) => PERSONEN.find((p) => p.code === code);

/** Angemeldete Person, für die Seitenklassen außerhalb von React-Hooks. */
export function person(): Person | undefined {
  try {
    return personVon(localStorage.getItem(PERSON_KEY));
  } catch {
    return undefined;
  }
}
