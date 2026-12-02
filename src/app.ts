import express, { type Express } from "express";

import { env } from "./core/config/env";
import getCurrentTimeString from "./shared/utils/time";

import {
	HTTPMethods,
	IAppModule,
	IRouteSet,
} from "./shared/types/common.types";

import { alpha } from "./modules/alpha";
import { CRUD } from "./modules/CRUD";
import { fileManipulation } from "./modules/fileManipulation";
import { products } from "./modules/products";

const { port } = env,
	app: Express = express();

app.listen(port, (): void => {
	console.log();

	const startupLogs: string[] = [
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
		textVariableLength: number;
	}

	interface IModuleRouteLogs {
		maxLength: number;
		maxMethodLength: number;
		logs: IRouteLog[];
	}
	let moduleRouteLogs: IModuleRouteLogs;

	[alpha, CRUD, fileManipulation, products].forEach(
		({ id, name, routeSet }: IAppModule) => {
			if (!usedIds.has(id)) usedIds.add(id);
			else throw new Error("[MOD_ID] A duplicate module ID was found!");

			["", `• [${id}] ${name}:`, "│"].forEach((line: string = "") =>
				startupLogs.push(line),
			);

			moduleRouteLogs = { maxLength: 0, maxMethodLength: 3, logs: [] };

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
								`[METHOD] An undefined HTTP method (${method}) was used in route creation!`,
							);
					}

					const methodLength: number = method.length,
						textVariableLength: number = path.length + methodLength;

					if (textVariableLength > moduleRouteLogs.maxLength)
						moduleRouteLogs.maxLength = textVariableLength;

					if (methodLength > moduleRouteLogs.maxMethodLength)
						moduleRouteLogs.maxMethodLength = methodLength;

					moduleRouteLogs.logs.push({
						path,
						method,
						textVariableLength,
					});
				},
			);

			const { maxLength, maxMethodLength, logs }: IModuleRouteLogs =
				moduleRouteLogs;

			logs.forEach(({ path, method, textVariableLength }: IRouteLog) =>
				startupLogs.push(
					`╰ Installed "${path}"${" ".repeat(Math.max(0, maxLength - textVariableLength - maxMethodLength + 3) + 2)}[${method}]`,
				),
			);
		},
	);

	let maxLength = 0;
	startupLogs.forEach(({ length }: string) => {
		if (length > maxLength) maxLength = length;
	});

	const horizontalBorderLine: string = "─".repeat(maxLength);
	console.log(`╭──${horizontalBorderLine}──╮`);

	const fillerLine: string = " ".repeat(maxLength);
	startupLogs.unshift(fillerLine);

	const padLogLine: (line?: string) => string = (line = fillerLine) =>
		`│  ${line}${" ".repeat(maxLength - line.length)}  │`;
	startupLogs.forEach((line: string) => console.log(padLogLine(line)));

	[
		...["", "Server location:", `• http://127.0.0.1:${port}/`, ""].map(
			(line: string) => padLogLine(line),
		),
		`╰──${horizontalBorderLine}──╯`,
		"",
		"Logs:",
	].forEach((line: string) => console.log(line));
});
