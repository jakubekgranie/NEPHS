import { Response } from "express";
import type { Connection } from "mysql2/promise";

import {
	serveAPIResponse,
	throwAPIError,
	throwISEError,
} from "../../../core/API/API";
import { env } from "../../../core/config/env";

import {
	HTTPMethods,
	IEnvironmentConfiguration,
	type FrozenStringArray,
} from "../../../shared/types/common.types";
import type { Enumerable } from "../../../shared/types/enumerables.types";
import {
	executeReadQuery,
	getNewConnection,
	isReadQueryValid,
	throwMYSQL1Error,
} from "../../../shared/utils/databaseInteractions";

import type { IReadQueryResult } from "../../../shared/types/common.types";
import type { IMakeFetchRequestProps } from "../types/CRUD.types";

const {
	port,
	shared: { defaultFetchHeaders },
	CRUD: { databaseCredentials: database },
}: IEnvironmentConfiguration = env;

export async function getFetchErrors(
	response: globalThis.Response,
): Promise<FrozenStringArray> {
	return Object.freeze(((await response.json()).errors as string[]) || []);
}

export async function makeFetchRequest({
	path,
	url,
	res,
	ip,
	method = HTTPMethods.GET,
}: IMakeFetchRequestProps): Promise<boolean> {
	try {
		const errors = await getFetchErrors(
				await fetch(`http://127.0.0.1:${port}${path}/`, {
					method,
					headers: defaultFetchHeaders,
				}),
			),
			errorsOccurred: boolean = errors.length > 0;

		if (errorsOccurred) throwISEError({ ip, url, res, errors, method });

		return !errorsOccurred;
	} catch (error: any) {
		throwISEError({
			ip,
			url,
			res,
			errors: Object.freeze([(error as Error).message]),
			method,
		});

		return false;
	}
}

export async function getStudentsTableContents(): Promise<IReadQueryResult> {
	let connection: Connection = await getNewConnection(database);
	const studentsContentsQuery: string = "SELECT * FROM Students;",
		contents: IReadQueryResult = await executeReadQuery(
			connection,
			studentsContentsQuery,
		);

	await connection.end();
	return contents;
}

export async function makeCRUDFetchRequest({
	path,
	url,
	res,
	ip,
	method,
}: IMakeFetchRequestProps): Promise<boolean> {
	return await makeFetchRequest({
		path: `${env.CRUD.path}${path}`,
		url,
		res,
		ip,
		method,
	});
}

export async function presentStudentsTableComparison(
	path: string,
	method: Enumerable<string>,
	res: Response,
	url: string,
	ip?: string,
): Promise<void> {
	const { data, error }: IReadQueryResult = await getStudentsTableContents();
	if (!isReadQueryValid(url, res, data, error, ip)) return;

	if (
		!(await makeCRUDFetchRequest({
			path,
			url,
			res,
			ip,
			method,
		}))
	)
		return;

	const after: IReadQueryResult = await getStudentsTableContents();
	if (after.error) throwAPIError({ ip, url, res, errors: [after.error] });
	else if (after.data) {
		serveAPIResponse({
			ip,
			url,
			res,
			result: {
				before: data,
				after: after.data,
			},
		});
		return;
	} else throwMYSQL1Error({ ip, url, res });
}
