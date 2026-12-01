import { existsSync, readFile, writeFile } from "node:fs";

import { serveAPIResponse } from "../../core/API/API";
import { env } from "../../core/config/env";

import type { IEnvironmentConfiguration } from "../../shared/types/common.types";
import { IAppModule } from "../../shared/types/common.types";

import type { FileSystemError } from "./types/fileManipulation.types";
import { throwFileSystemError } from "./utils/fileSystem";

export const fileManipulation: IAppModule = {
	id: 2,
	name: "fileManipulation",
	routeSet: Object.freeze([
		{
			path: "/read/:file",
			executable: ({ ip, url, params: { file } }, res) => {
				const {
					FileSystem: { path },
				}: IEnvironmentConfiguration = env;

				readFile(
					`${path}/${file}`,
					{ encoding: "utf-8" },
					(err: FileSystemError, data) => {
						if (err) throwFileSystemError({ ip, url, res }, err);
						else
							serveAPIResponse({
								ip,
								url,
								res,
								result:
									data.length > 0
										? data.replaceAll(/\r/gi, "")
										: null,
							});
					},
				);
			},
		},
		{
			path: "/save/:file/:msg",
			executable: (
				{ ip, url, params: { file, msg }, query: { forceSave } },
				res,
			) => {
				const {
						FileSystem: { path },
					}: IEnvironmentConfiguration = env,
					filePath = `${path}/${file}`;
				let code: number = NaN,
					hasFailed: boolean = false,
					fileDoesntExist: boolean;

				try {
					fileDoesntExist = !existsSync(filePath);
				} catch (err) {
					throwFileSystemError(
						{ ip, url, res },
						err as NodeJS.ErrnoException,
					);
					return;
				}
				const shouldOverwrite: boolean =
					!fileDoesntExist && forceSave?.toString() === "true";
				if (fileDoesntExist || shouldOverwrite) {
					if (fileDoesntExist) code = 1;
					else if (shouldOverwrite) code = -1;

					writeFile(
						filePath,
						typeof msg === "string"
							? msg.toString()
							: msg.join(", "),
						"utf-8",
						(err: FileSystemError): void => {
							if (err) {
								throwFileSystemError({ ip, url, res }, err);
								hasFailed = true;
							}
						},
					);

					if (hasFailed) return;
				} else code = 0;

				serveAPIResponse({ ip, url, res, result: code });
			},
		},
	]),
};
