/**
 * La migración de `paginas_modo` repite en SQL dos reglas de la ingesta: el patrón del slug
 * (`SLUG_SEGURO`) y los estados del registro (`ESTADOS_PAGINA`). Esta prueba avisa si una cambia
 * sin la otra.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SLUG_SEGURO } from "./crudo.ts";
import { ESTADOS_PAGINA } from "./tipos.ts";

const MIGRACION = readFileSync(
  new URL("../../../supabase/migrations/20261128000001_paginas_modo.sql", import.meta.url),
  "utf8",
);

describe("migración paginas_modo", () => {
  it("el check del slug es SLUG_SEGURO, sin distinguir mayúsculas", () => {
    expect(SLUG_SEGURO.flags).toContain("i");
    expect(MIGRACION).toContain(`slug ~* '${SLUG_SEGURO.source}'`);
  });

  it("el check de resultado tiene exactamente los estados de ESTADOS_PAGINA", () => {
    const lista = /resultado in \(([^)]*)\)/.exec(MIGRACION)?.[1] ?? "";
    const estados = [...lista.matchAll(/'([a-z_]+)'/g)].map((m) => m[1]);
    expect(estados).toEqual([...ESTADOS_PAGINA]);
  });
});
