import express, { type Express, type Request, type Response } from "express";
import fs from "node:fs";

import { createConnection, type Connection } from "mysql2/promise";

import type {
	QueryError,
	RowDataPacket,
} from "../node_modules/mysql2/typings/mysql/index";

import type {
	IEnvironmentConfiguration,
	IFunctionalAPIData,
} from "./shared/types/common.types";
import { serveAPIResponse, throwAPIError } from "./core/API/API";

import getCurrentTimeString from "./shared/utils/time";

import { env } from "./core/config/env";

import { ErrorList } from "./shared/types/common.types";

const app: Express = express();

function throwFileSystemError(
	{ ip, url, res }: IFunctionalAPIData,
	{ code, message }: NodeJS.ErrnoException,
): void {
	throwAPIError({ ip, url, res, errors: [`[${code}$]: ${message}`] });
}

type FileSystemError = NodeJS.ErrnoException | null;
// /read/:file
app.get(
	"/read/:file",
	({ ip, url, params: { file } }: Request, res: Response): void => {
		const {
			FileSystem: { path },
		}: IEnvironmentConfiguration = env;
		try {
			fs.readFile(
				`${path}/${file}`,
				{ encoding: "utf-8" },
				(err: FileSystemError, data) => {
					if (err) throwFileSystemError({ ip, url, res }, err);
					else
						serveAPIResponse({
							ip,
							url,
							res,
							result: data.length > 0 ? data : null,
						});
				},
			);
		} catch (err) {
			const { message }: Error = err as Error;
		}
	},
);

app.get(
	"/save/:file/:msg",
	(
		{ ip, url, params: { file, msg }, query: { forceSave } }: Request,
		res: Response,
	): void => {
		const {
			FileSystem: { path },
		}: IEnvironmentConfiguration = env;
		let code: number = NaN,
			hasFailed: boolean = false;
		file = `${path}/${file}`;

		const writeToFile: () => void = () =>
				fs.writeFile(
					file,
					msg.toString(),
					"utf-8",
					(err: FileSystemError): void => {
						if (err) {
							throwFileSystemError({ ip, url, res }, err);
							hasFailed = true;
						}
					},
				),
			fileDoesntExist = !fs.existsSync(file),
			shouldOverwrite: boolean =
				!fileDoesntExist && forceSave?.toString() === "true";

		if (fileDoesntExist || shouldOverwrite) {
			if (fileDoesntExist) code = 1;
			else if (shouldOverwrite) code = -1;

			writeToFile();
			if (hasFailed) return;
		} else code = 0;

		serveAPIResponse({ ip, url, res, result: code });
	},
);

app.listen(env.port, (): void => {
	const logLines: readonly string[] = Object.freeze([
		`Server is running @ http://localhost:${env.port}`,
		getCurrentTimeString(),
		"",
		"Server logs:",
	]);

	let max: number = 0;
	logLines.forEach(({ length }: string): void => {
		if (length > max) max = length;
	});

	console.log(`\n${"==== JNAMYSLAK-NODE.JS_API ".padEnd(max, "=")}`);
	logLines.forEach((line: string): void => console.log(line));
});
