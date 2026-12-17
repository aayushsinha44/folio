/** Where to find me. */
export const GITHUB = "https://github.com/aayushsinha44";
export const LINKEDIN = "https://www.linkedin.com/in/aayushsinha44/";
export const EMAIL = "hello@aayushsinha.me";

export const FOUNDRY = { url: "https://foundry.aayushsinha.me", source: `${GITHUB}/foundry` };

/** `note` is a word beside the name, such as the language. */
export type Project = { name: string; about: string; url: string; note?: string };

/** The apps that run on Foundry. */
export const foundryApps: Project[] = [
  {
    name: "Folio",
    about: "Track expenses with the people you share them with, set budgets and see where the money goes.",
    url: "https://folio.aayushsinha.me",
  },
  {
    name: "Cadence",
    about: "Upload a Short or Reel once, and have it posted to YouTube and Instagram on time.",
    url: "https://cadence.aayushsinha.me",
  },
];

/** Public code outside Foundry, newest first. */
export const projects: Project[] = [
  {
    name: "Perfect Stop",
    about: "A timing game for Android, built with Unity.",
    url: `${GITHUB}/perfect-stop`,
    note: "C#",
  },
  {
    name: "drillground",
    about: "Small problems for practising a skill, graded by tests and by an LLM against a rubric.",
    url: `${GITHUB}/drillground`,
    note: "Go",
  },
  {
    name: "BQTF",
    about: "Tests BigQuery queries against dummy data described in YAML. A work in progress.",
    url: `${GITHUB}/bqtf`,
    note: "Python",
  },
  {
    name: "BaatChit",
    about: "An Android chat app that runs over Tor, with no separate Tor client to install.",
    url: `${GITHUB}/BaatChit`,
    note: "Java",
  },
];
