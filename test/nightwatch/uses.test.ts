// @vitest-environment node
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { elementsOf, usesOf } from "../../scripts/nightwatch/uses";

describe("what a bundle uses", () => {
  it("are the elements of Home Assistant in its templates, without those it checks or defines", () => {
    const { elements } = usesOf(`
      html\`<ha-slider .value=\${1}></ha-slider><my-part></my-part><ha-own></ha-own>\`;
      document.createElement("hui-card-picker");
      customElements.get("ha-form") && html\`<ha-form></ha-form>\`;
      customElements.define("ha-own", X);`);
    expect(elements).toEqual(["ha-slider", "hui-card-picker"]);
  });

  it("are commands and services it names", () => {
    const uses = usesOf(
      `h.callWS({type:"lovelace/config"});h.callWS({type:"tile"});h.callService("light","toggle",{})`,
    );
    expect(uses.commands).toEqual(["lovelace/config"]);
    expect(uses.services).toEqual(["light.toggle"]);
  });

  it("are members of hass, unless it can do without them", () => {
    const uses = usesOf(
      "this.hass.formatEntityState(s);this._hass.states[e];hass.floors?.[f];this.hass.labels&&1",
    );
    expect(uses.members).toEqual(["formatEntityState", "states"]);
  });

  it("are CSS variables without another value", () => {
    const { variables } = usesOf("a{color:var(--primary-text-color);top:var(--gap, 4px)}");
    expect(variables).toEqual(["--primary-text-color"]);
  });
});

describe("the elements of a frontend", () => {
  it("are found however its files are packed", () => {
    const environment = mkdtempSync(join(tmpdir(), "frontend-"));
    const folder = "lib/python3.14/site-packages/hass_frontend/frontend_latest";
    mkdirSync(join(environment, folder), { recursive: true });
    const write = (name: string, text: string) =>
      writeFileSync(join(environment, folder, name), text);
    write("1.js", 'h=(0,o.Cg)([(0,s.EM)("ha-slider")],h);r.querySelector("ha-mentioned")');
    write("2.js", 'l=o._([n.E("ha-icon")],l);customElements.define("ha-card",C)');
    expect([...elementsOf(environment)].sort()).toEqual(["ha-card", "ha-icon", "ha-slider"]);
  });
});
