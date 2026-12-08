import { expect, test } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import { parse } from "yaml";

/**
 * Les autres tests lisent la liste figée du lancement (e2e/fiches/candidats-du-lancement.yaml) : ceux-ci gardent la
 * vraie liste, content/candidats.yaml, telle que le site la publie, à chaque mise à jour.
 */
type Candidat = {
  id: string;
  nom: string;
  parti: string;
  initiales: string;
  photo?: { auteur: string; licence: string; page: string };
  retrait?: { date: string; soutien?: string; accord?: string };
};
const CANDIDATS: Candidat[] = parse(readFileSync("content/candidats.yaml", "utf8"));

test("chaque candidat de la vraie liste a un identifiant, un nom, un parti et des initiales qui lui sont propres", () => {
  for (const c of CANDIDATS) {
    expect(c.id, JSON.stringify(c)).toMatch(/^[a-z-]+$/);
    expect(c.nom && c.parti && c.initiales, c.id).toBeTruthy();
  }
  expect(new Set(CANDIDATS.map((c) => c.id)).size).toBe(CANDIDATS.length);
  expect(new Set(CANDIDATS.map((c) => c.initiales)).size).toBe(CANDIDATS.length);
});

test("chaque candidat de la vraie liste a sa photo, créditée d'un auteur, d'une licence et de sa page sur Commons", () => {
  for (const c of CANDIDATS) {
    expect(existsSync(`public/candidats/${c.id}.jpg`), c.id).toBe(true);
    expect(c.photo?.auteur && c.photo.licence, c.id).toBeTruthy();
    expect(c.photo?.page, c.id).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
  }
});

test("un retrait de la vraie liste a son jour (AAAA-MM-JJ), et le candidat qu'il soutient, s'il en nomme un, est dans la liste", () => {
  for (const c of CANDIDATS.filter((c) => c.retrait)) {
    expect(c.retrait!.date, c.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    if (c.retrait!.soutien) expect(CANDIDATS.map((x) => x.id), c.id).toContain(c.retrait!.soutien);
    if (c.retrait!.accord) expect(["feminin", "masculin"], c.id).toContain(c.retrait!.accord);
  }
});
