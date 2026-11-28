import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AGENTE, leerRobots, robotsDeRespuesta } from "./robots.ts";

// El robots.txt real de MODO, bajado una vez (research.md §R2).
const ROBOTS_MODO = readFileSync(new URL("./test/paginas/robots.txt", import.meta.url), "utf8");

describe("AGENTE", () => {
  it("se presenta como VueltoBot con la URL del repo", () => {
    expect(AGENTE).toBe("VueltoBot/1.0 (+https://github.com/Seminario-UADE/vuelto)");
  });
});

describe("leerRobots con el robots.txt real de MODO", () => {
  // Hallazgo de §R2: el primer `User-agent: *` queda en el mismo grupo que los bots de IA
  // (no hay reglas entre ellos), así que `*` recibe el `Allow: /` y todos los `Disallow` de abajo.
  const reglas = leerRobots(ROBOTS_MODO, AGENTE);

  it.each(["/promos/coto-noviembre26", "/promos/sitemap-ai.xml", "/sitemap.xml", "/"])("permite %s", (ruta) => {
    expect(reglas.permitido(ruta)).toBe(true);
  });

  it.each(["/api/x", "/pagar/x", "/x_error", "/coupon_error", "/data/x", "/promos/x_error"])("prohíbe %s", (ruta) => {
    expect(reglas.permitido(ruta)).toBe(false);
  });

  it("permite /promos/api/rewards/x: `Disallow: /api/` solo cubre rutas que empiezan con /api/", () => {
    // Según RFC 9309 el patrón se compara desde el principio de la ruta. Que el cliente no pida
    // ninguna ruta con /api/ lo garantiza FR-001 en el propio cliente (tarea T010), no el robots.txt.
    expect(reglas.permitido("/promos/api/rewards/x")).toBe(true);
  });
});

describe("leerRobots: selección del grupo", () => {
  it("el grupo de VueltoBot le gana al de *", () => {
    const texto = ["User-agent: *", "Disallow: /", "", "User-agent: VueltoBot", "Allow: /promos/", "Disallow: /"].join("\n");
    const reglas = leerRobots(texto, AGENTE);
    expect(reglas.permitido("/promos/x")).toBe(true);
    expect(reglas.permitido("/otra")).toBe(false);
  });

  it("compara el User-agent sin distinguir mayúsculas, contra el token de producto (antes de la /)", () => {
    const texto = ["User-agent: *", "Disallow: /", "", "user-AGENT: vueltobot", "disallow: /privado"].join("\n");
    const reglas = leerRobots(texto, AGENTE);
    expect(reglas.permitido("/promos/x")).toBe(true);
    expect(reglas.permitido("/privado")).toBe(false);
  });

  it("junta todos los grupos que nombran a VueltoBot", () => {
    const texto = ["User-agent: VueltoBot", "Disallow: /a", "", "User-agent: OtroBot", "Disallow: /", "", "User-agent: VueltoBot", "Disallow: /b"].join("\n");
    const reglas = leerRobots(texto, AGENTE);
    expect(reglas.permitido("/a")).toBe(false);
    expect(reglas.permitido("/b")).toBe(false);
    expect(reglas.permitido("/c")).toBe(true);
  });

  it("el grupo de otro bot no se aplica", () => {
    const texto = ["User-agent: GPTBot", "Disallow: /"].join("\n");
    const reglas = leerRobots(texto, AGENTE);
    expect(reglas.permitido("/promos/x")).toBe(true);
  });

  it("sin grupo para VueltoBot, usa el de *", () => {
    const texto = ["User-agent: GPTBot", "Allow: /", "", "User-agent: *", "Disallow: /promos/"].join("\n");
    const reglas = leerRobots(texto, AGENTE);
    expect(reglas.permitido("/promos/x")).toBe(false);
    expect(reglas.permitido("/otra")).toBe(true);
  });

  it("varios User-agent seguidos forman un solo grupo", () => {
    const texto = ["User-agent: GPTBot", "User-agent: VueltoBot", "User-agent: ClaudeBot", "Disallow: /x/"].join("\n");
    const reglas = leerRobots(texto, AGENTE);
    expect(reglas.permitido("/x/y")).toBe(false);
  });

  it("un User-agent después de una regla abre un grupo nuevo", () => {
    const texto = ["User-agent: VueltoBot", "Disallow: /a", "User-agent: OtroBot", "Disallow: /b"].join("\n");
    const reglas = leerRobots(texto, AGENTE);
    expect(reglas.permitido("/a")).toBe(false);
    expect(reglas.permitido("/b")).toBe(true);
  });

  it("sin ningún grupo que aplique, todo permitido", () => {
    expect(leerRobots("", AGENTE).permitido("/api/x")).toBe(true);
    expect(leerRobots("# solo un comentario\nSitemap: https://x/sitemap.xml", AGENTE).permitido("/x")).toBe(true);
  });
});

describe("leerRobots: reglas", () => {
  it("gana el patrón más largo", () => {
    const texto = ["User-agent: *", "Disallow: /promos/", "Allow: /promos/publicas/"].join("\n");
    const reglas = leerRobots(texto, AGENTE);
    expect(reglas.permitido("/promos/publicas/x")).toBe(true);
    expect(reglas.permitido("/promos/otra")).toBe(false);
  });

  it("gana el patrón más largo aunque sea Disallow", () => {
    const texto = ["User-agent: *", "Allow: /promos/", "Disallow: /promos/privadas/"].join("\n");
    const reglas = leerRobots(texto, AGENTE);
    expect(reglas.permitido("/promos/privadas/x")).toBe(false);
    expect(reglas.permitido("/promos/x")).toBe(true);
  });

  it("en el empate de largo gana Allow", () => {
    const texto = ["User-agent: *", "Disallow: /promos", "Allow: /promos"].join("\n");
    expect(leerRobots(texto, AGENTE).permitido("/promos/x")).toBe(true);
  });

  it("el * en el medio del patrón cubre cualquier secuencia", () => {
    const texto = ["User-agent: *", "Disallow: /a/*/privado"].join("\n");
    const reglas = leerRobots(texto, AGENTE);
    expect(reglas.permitido("/a/b/c/privado")).toBe(false);
    expect(reglas.permitido("/a/b/privado/mas")).toBe(false);
    expect(reglas.permitido("/a/b/publico")).toBe(true);
  });

  it("el $ ancla el final de la ruta, con la query incluida", () => {
    const texto = ["User-agent: *", "Disallow: /*.pdf$"].join("\n");
    const reglas = leerRobots(texto, AGENTE);
    expect(reglas.permitido("/a/b.pdf")).toBe(false);
    expect(reglas.permitido("/a/b.pdf?x=1")).toBe(true);
    expect(reglas.permitido("/a/b.pdfx")).toBe(true);
  });

  it("la query forma parte de la ruta que se compara", () => {
    const texto = ["User-agent: *", "Disallow: /buscar?q="].join("\n");
    const reglas = leerRobots(texto, AGENTE);
    expect(reglas.permitido("/buscar?q=coto")).toBe(false);
    expect(reglas.permitido("/buscar")).toBe(true);
  });

  it("un Disallow vacío no es una regla: todo permitido", () => {
    const texto = ["User-agent: *", "Disallow:"].join("\n");
    expect(leerRobots(texto, AGENTE).permitido("/api/x")).toBe(true);
  });

  it("sin regla que coincida, permitido", () => {
    const texto = ["User-agent: *", "Disallow: /privado"].join("\n");
    expect(leerRobots(texto, AGENTE).permitido("/promos/x")).toBe(true);
  });

  it("ignora comentarios, Sitemap y Crawl-delay, y no cortan el grupo", () => {
    const texto = [
      "# encabezado",
      "User-agent: * # todos",
      "Sitemap: https://www.modo.com.ar/sitemap.xml",
      "Crawl-delay: 10",
      "Disallow: /privado # nadie entra",
      "Sitemap: https://www.modo.com.ar/otro.xml",
      "Disallow: /tambien",
    ].join("\n");
    const reglas = leerRobots(texto, AGENTE);
    expect(reglas.permitido("/privado")).toBe(false);
    expect(reglas.permitido("/privado/x")).toBe(false);
    expect(reglas.permitido("/tambien")).toBe(false);
    expect(reglas.permitido("/promos/x")).toBe(true);
  });

  it("los nombres de campo no distinguen mayúsculas y acepta fin de línea CRLF", () => {
    const texto = ["USER-AGENT: *", "DISALLOW: /a", "aLLoW: /a/b"].join("\r\n");
    const reglas = leerRobots(texto, AGENTE);
    expect(reglas.permitido("/a/x")).toBe(false);
    expect(reglas.permitido("/a/b")).toBe(true);
  });

  it("/robots.txt siempre está permitido", () => {
    const texto = ["User-agent: *", "Disallow: /"].join("\n");
    const reglas = leerRobots(texto, AGENTE);
    expect(reglas.permitido("/robots.txt")).toBe(true);
    expect(reglas.permitido("/promos/x")).toBe(false);
  });
});

describe("robotsDeRespuesta", () => {
  it("200: lee el robots.txt", () => {
    const reglas = robotsDeRespuesta(200, ROBOTS_MODO, AGENTE);
    expect(reglas.permitido("/promos/coto-noviembre26")).toBe(true);
    expect(reglas.permitido("/api/x")).toBe(false);
  });

  it.each([404, 403, 410])("%i: todo permitido, aun /api/x", (estado) => {
    const reglas = robotsDeRespuesta(estado, "User-agent: *\nDisallow: /", AGENTE);
    expect(reglas.permitido("/api/x")).toBe(true);
    expect(reglas.permitido("/promos/x")).toBe(true);
  });

  it.each([500, 503, 0])("%i: todo prohibido, aun /promos/x", (estado) => {
    const reglas = robotsDeRespuesta(estado, "User-agent: *\nAllow: /", AGENTE);
    expect(reglas.permitido("/promos/x")).toBe(false);
    expect(reglas.permitido("/")).toBe(false);
  });
});
