import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { links, projects } from "../src/content/portfolioData.ts";
import { stops } from "../src/journey/route.ts";

test("every portfolio section and project link remains reachable from the new route", () => {
  assert.deepEqual(stops.map((stop) => stop.section), ["about", "about", "experience", "projects", "skills", "services", "contact"]);
  assert.equal(projects.length, 7);
  for (const project of projects) {
    assert.match(project.github, /^https:\/\/github\.com\/suchirrrr\//);
    const images = "images" in project && project.images ? project.images : [project.image];
    for (const image of images) {
      const path = fileURLToPath(new URL(`../public${image}`, import.meta.url));
      assert.ok(existsSync(path), `${project.title}: ${image}`);
    }
  }
  assert.match(links.resume, /^https:\/\/drive\.google\.com\//);
  assert.match(links.email, /^mailto:/);
});
