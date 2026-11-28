import express, { type Express } from "express";
import { env } from "./core/config/env";
import getCurrentTimeString from "./shared/utils/time";

const app: Express = express();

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
