import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

import {
  buildProjectStats,
  filterProjects,
  getProjectCategories,
  prepareProjects,
} from "../js/project-data.mjs";

const rawProjects = [
  {
    name: "HerCare",
    category: "Health Tech",
    summary: "A care companion app for shift planning and wellness support.",
    tech: ["React 19", "TypeScript", "Capacitor", "Firebase"],
    featured: true,
    year: 2026,
    repo: "kylesantos0411/HerCare",
  },
  {
    name: "MICROTECT",
    category: "Research Systems",
    summary: "AI-powered microplastic detection using YOLO on Raspberry Pi.",
    tech: ["Python", "YOLOv11", "Raspberry Pi", "Computer Vision"],
    featured: true,
    year: 2026,
    repo: "kylesantos0411/MICROTECT",
    details: {
      problem: "Manual microscopy is slow and inconsistent.",
      hardware: ["Pi camera", "UV LEDs"],
      results: ["Detection consistency testing"],
    },
  },
  {
    name: "FLAMES",
    category: "Web Experiments",
    summary: "A playful compatibility calculator with animated results.",
    tech: ["HTML", "CSS", "JavaScript"],
    featured: false,
    year: 2026,
    repo: "kylesantos0411/flames_game",
  },
];

test("prepareProjects normalizes records and sorts featured work first", () => {
  const projects = prepareProjects(rawProjects);

  assert.equal(projects.length, 3);
  assert.equal(projects[0].name, "HerCare");
  assert.equal(projects[1].name, "MICROTECT");
  assert.equal(projects[2].name, "FLAMES");
  assert.equal(projects[0].slug, "hercare");
  assert.match(projects[1].searchText, /raspberry pi/);
  assert.equal(projects[1].details.problem, "Manual microscopy is slow and inconsistent.");
});

test("filterProjects matches against title, summary, repo, and tech tags", () => {
  const projects = prepareProjects(rawProjects);

  assert.deepEqual(
    filterProjects(projects, "yolo").map((project) => project.name),
    ["MICROTECT"],
  );

  assert.deepEqual(
    filterProjects(projects, "firebase").map((project) => project.name),
    ["HerCare"],
  );

  assert.deepEqual(
    filterProjects(projects, "microscopy").map((project) => project.name),
    ["MICROTECT"],
  );
});

test("filterProjects also supports category filtering", () => {
  const projects = prepareProjects(rawProjects);

  assert.deepEqual(
    filterProjects(projects, "", "Health Tech").map((project) => project.name),
    ["HerCare"],
  );

  assert.deepEqual(
    filterProjects(projects, "animated", "Web Experiments").map(
      (project) => project.name,
    ),
    ["FLAMES"],
  );
});

test("buildProjectStats summarizes totals for portfolio callouts", () => {
  const projects = prepareProjects(rawProjects);
  const stats = buildProjectStats(projects);

  assert.deepEqual(stats, {
    total: 3,
    featured: 2,
    categories: 3,
    technologies: 11,
  });
});

test("getProjectCategories creates a stable filter list", () => {
  const projects = prepareProjects(rawProjects);

  assert.deepEqual(getProjectCategories(projects), [
    "all",
    "Health Tech",
    "Research Systems",
    "Web Experiments",
  ]);
});

test("data/projects.json contains exactly the 7 curated projects with valid local media", () => {
  const root = resolve(import.meta.dirname, "..");
  const payload = JSON.parse(readFileSync(resolve(root, "data/projects.json"), "utf8"));
  const projects = prepareProjects(payload.projects);

  assert.equal(projects.length, 7);
  assert.deepEqual(
    projects.map((p) => p.slug),
    [
      "appearo",
      "pegfuffins-order-system",
      "microtect",
      "topnotchrn",
      "eceboardpal",
      "hercare",
      "log-pose-tcg",
    ],
  );

  for (const project of projects) {
    assert.ok(project.media.cover, `${project.name} should have a cover image`);
    assert.ok(
      existsSync(resolve(root, project.media.cover)),
      `Missing cover image: ${project.media.cover}`,
    );
    if (project.logo) {
      assert.ok(
        existsSync(resolve(root, project.logo)),
        `Missing project logo: ${project.logo}`,
      );
    }
    for (const item of project.media.gallery) {
      assert.ok(
        existsSync(resolve(root, item.src)),
        `Missing gallery image: ${item.src}`,
      );
    }
  }

  assert.ok(
    existsSync(resolve(root, "assets/images/credentials/microtect-1st-place-certificate.jpg")),
    "Missing 1st Place MICROTECT certificate photo",
  );
  assert.ok(
    existsSync(resolve(root, "assets/images/favicon.svg")),
    "Missing brand favicon.svg",
  );
  for (const pdf of [
    "assets/papers/kyle-santos-resume-june-2026-v4.pdf",
    "assets/papers/microtect-research-paper-may-2026.pdf",
    "assets/papers/servicenow-micro-certification-flows.pdf",
  ]) {
    assert.ok(existsSync(resolve(root, pdf)), `Missing required PDF: ${pdf}`);
  }
  const readmeText = readFileSync(resolve(root, "README.md"), "utf8");
  const jsonText = readFileSync(resolve(root, "data/projects.json"), "utf8");
  for (const deadUrl of [
    "pegfuffins-order-system.vercel.app",
    "log-pose-tcg.vercel.app",
  ]) {
    assert.ok(!readmeText.includes(deadUrl), `Dead URL in README.md: ${deadUrl}`);
    assert.ok(!jsonText.includes(deadUrl), `Dead URL in data/projects.json: ${deadUrl}`);
  }
  for (let i = 1; i <= 9; i += 1) {
    const badgeFiles = [
      "badge-1-micro-cert.png",
      "badge-2-subflow.png",
      "badge-3-flow-fundamentals.png",
      "badge-4-create-flow.png",
      "badge-5-intro-flows.png",
      "badge-6-admin-fundamentals.png",
      "badge-7-sysadmin-role.png",
      "badge-8-welcome-sn.png",
      "badge-9-get-started.png",
    ];
    assert.ok(
      existsSync(resolve(root, `assets/images/credentials/badges/${badgeFiles[i - 1]}`)),
      `Missing ServiceNow badge icon: ${badgeFiles[i - 1]}`,
    );
  }
});
