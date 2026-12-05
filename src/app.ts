import express, { type Express } from "express";

import { env } from "./core/config/env";

import {
    HTTPMethods,
    IAppModule,
    IRouteSet,
} from "./shared/types/common.types";
import { getCurrentTimeString } from "./shared/utils/common";

import { alpha } from "./modules/alpha";
import { CRUD } from "./modules/CRUD";
import { fileManipulation } from "./modules/fileManipulation";
import { products } from "./modules/products";

const { port } = env,
	app: Express = express();

app.listen(port, (): void => {
	console.log();

	const startupLogs: string[] = [
			"",
			"NEPHS",
			"Node.js Educational Project Host Server",
			"by starstruckjacob",
			"",
			`Started at: ${getCurrentTimeString()}`,
			"",
			"Loading modules:",
		],
		usedIds: Set<number> = new Set();

	interface IRouteLog {
		path: string;
		method: string;
	}

	interface IModuleRouteLogs {
		maxLength: number;
		contents: IRouteLog[];
	}

	let moduleRouteLogs: IModuleRouteLogs;

	[alpha, CRUD, fileManipulation, products].forEach(
		({ id, name, routeSet }: IAppModule) => {
			if (!usedIds.has(id)) usedIds.add(id);
			else throw new Error("[MOD_ID] A duplicate module ID was found!");

			["", `• [${id}] ${name}:`, "│"].forEach((line: string = "") =>
				startupLogs.push(line),
			);

			moduleRouteLogs = { maxLength: 0, contents: [] };

			routeSet.forEach(
				({
					path,
					method = HTTPMethods.GET,
					middleware,
					executable,
				}: IRouteSet) => {
					switch (method) {
						case HTTPMethods.GET:
							if (middleware)
								app.get(path, middleware, executable);
							else app.get(path, executable);
							break;
						case HTTPMethods.POST:
							if (middleware)
								app.post(path, middleware, executable);
							else app.post(path, executable);
							break;
						case HTTPMethods.PUT:
							if (middleware)
								app.put(path, middleware, executable);
							else app.put(path, executable);
							break;
						case HTTPMethods.PATCH:
							if (middleware)
								app.patch(path, middleware, executable);
							else app.patch(path, executable);
							break;
						case HTTPMethods.DELETE:
							if (middleware)
								app.delete(path, middleware, executable);
							else app.delete(path, executable);
							break;
						default:
							throw new Error(
								`[METHOD] An unimplemented HTTP method (${method}) was used in route creation!`,
							);
					}

					const pathLength: number = path.length;

					if (pathLength > moduleRouteLogs.maxLength)
						moduleRouteLogs.maxLength = pathLength;

					moduleRouteLogs.contents.push({
						path,
						method,
					});
				},
			);

			moduleRouteLogs.contents.forEach(({ path, method }: IRouteLog) =>
				startupLogs.push(
					`╰ Installed "${path}"${" ".repeat(moduleRouteLogs.maxLength - path.length + 2)}[${method}]`,
				),
			);
		},
	);

	let maxLength = 0;
	startupLogs.forEach(({ length }: string) => {
		if (length > maxLength) maxLength = length;
	});

	const horizontalBorderLine: string = "─".repeat(maxLength + 4);
	console.log(`╭${horizontalBorderLine}╮`);

	const padLogLine: (line?: string) => string = (line = "") =>
		`│  ${line}${" ".repeat(maxLength - line.length)}  │`;

	startupLogs.forEach((line: string) => console.log(padLogLine(line)));

	[
		...["", "Server location:", `• http://127.0.0.1:${port}/`, ""].map(
			(line: string) => padLogLine(line),
		),
		`╰${horizontalBorderLine}╯`,
		"",
		"Logs:",
	].forEach((line: string) => console.log(line));
});
