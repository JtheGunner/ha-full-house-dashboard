import { describe, expect, it } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { groupMembers } from "./groups";

const membersWith = (attributes: Record<string, unknown>) =>
  groupMembers(fixtureHass({}, [{ id: "light.group", attributes }]), "light.group");

describe("the members of a group", () => {
  it.each(["entity_id", "group_entities"])("are read from %s", (name) => {
    expect(membersWith({ [name]: ["light.a", "light.b"] })).toEqual(["light.a", "light.b"]);
  });

  it("are none for a single light, for odd values and for what does not exist", () => {
    expect(membersWith({})).toBeUndefined();
    expect(membersWith({ entity_id: "light.a" })).toBeUndefined();
    expect(groupMembers(fixtureHass({}, []), "light.missing")).toBeUndefined();
  });

  it("never contain the group itself", () => {
    expect(membersWith({ group_entities: ["light.group", "light.a", 3] })).toEqual(["light.a"]);
  });
});
