import { homedir } from "node:os";
import { parentPort, workerData } from "node:worker_threads";
import { loadProject } from "../core/project.ts";

const { cwd, discovery } = workerData as { cwd: string; discovery: "automatic" | "full" };
parentPort?.postMessage(loadProject(cwd, { home: homedir(), env: process.env }, discovery));
