import { Worker } from "node:worker_threads";
import type { Project } from "../core/project.ts";

const DISCOVERY_TIMEOUT_MS = 3_000;

export function discoverProject(
	cwd: string,
	discovery: "automatic" | "full",
	signal: AbortSignal,
): Promise<Project> {
	return new Promise((resolve, reject) => {
		signal.throwIfAborted();
		const worker = new Worker(new URL("./discovery-worker.ts", import.meta.url), {
			execArgv: [],
			workerData: { cwd, discovery },
		});
		const stop = (reason: unknown) => {
			reject(reason);
			worker.unref();
			void worker.terminate();
		};
		const abort = () => stop(signal.reason);
		const timer = setTimeout(
			() => stop(new Error("ADR discovery exceeded 3 seconds.")),
			DISCOVERY_TIMEOUT_MS,
		);
		signal.addEventListener("abort", abort, { once: true });
		worker.once("message", resolve);
		worker.once("error", reject);
		worker.once("exit", () => {
			clearTimeout(timer);
			signal.removeEventListener("abort", abort);
			reject(new Error("ADR discovery stopped without a result."));
		});
	});
}
