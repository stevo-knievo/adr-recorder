import { describe, expect, it } from "vitest";
import { discoverProject } from "../../src/pi/discovery.ts";
import { tempRepo } from "../helpers.ts";

describe("project discovery worker", () => {
	it("returns the layout for automatic and manual discovery", async () => {
		const root = tempRepo("monorepo");
		const { signal } = new AbortController();
		const automatic = await discoverProject(root, "automatic", signal);
		const manual = await discoverProject(root, "full", signal);
		expect(automatic.layout.folders.map((folder) => folder.dir)).not.toContain(
			"packages/ui/doc/adrs",
		);
		expect(manual.layout.folders.map((folder) => folder.dir)).toContain("packages/ui/doc/adrs");
	});

	it("cancels discovery when the session ends", async () => {
		const controller = new AbortController();
		const result = discoverProject(tempRepo("monorepo"), "full", controller.signal);
		controller.abort();
		await expect(result).rejects.toMatchObject({ name: "AbortError" });
	});
});
