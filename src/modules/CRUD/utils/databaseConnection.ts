import { Response } from "express";
import {
    QueryError,
    RowDataPacket,
    createConnection,
    type Connection,
} from "mysql2/promise";

import {
    serveAPIResponse,
    throwAPIError,
    throwISEError,
} from "../../../core/API/API";
import { env } from "../../../core/config/env";

import {
    HTTPMethods,
    IEnvironmentConfiguration,
    IFunctionalAPIData,
    type ErrorList,
    type IDatabaseCredentials,
} from "../../../shared/types/common.types";
import type { Enumerable } from "../../../shared/types/enumerables.types";

import type {
    IMakeFetchRequestProps,
    IReadQueryResult,
} from "../types/CRUD.types";

const {
	port,
	shared: { connectionCredentials, errorCodes, defaultFetchHeaders },
	CRUD: { databaseCredentials: database },
}: IEnvironmentConfiguration = env;

function parseMySQLError(
	{ code, fatal, message }: QueryError,
	index: number = 0,
): string {
	return `${index}: [${code}${fatal ? " (FATAL)" : ""}] ${message}`;
}

export async function executeNonRetrievalQueries(
	connection: Connection,
	queries: ErrorList,
): Promise<ErrorList> {
	Object.freeze(queries);
	const errors: string[] = [];

	for (let i: number = 0; i < queries.length; i++) {
		try {
			await connection.query(queries[i]);
		} catch (err) {
			const castError: QueryError = err as QueryError;

			errors.push(parseMySQLError(castError, i));
			if (castError.fatal) break;
		}
	}

	return Object.freeze(errors);
}

export async function executeReadQuery(
	connection: Connection,
	query: string,
): Promise<IReadQueryResult> {
	try {
		return {
			data: Object.values(
				(await connection.query(query)) as RowDataPacket[][],
			)[0] as object[],
		};
	} catch (err) {
		return { error: parseMySQLError(err as QueryError) };
	}
}

export async function getNewConnection(
	database: IDatabaseCredentials,
): Promise<Connection> {
	return await createConnection({ ...connectionCredentials, ...database });
}

export function throwMYSQL1Error({ ip, url, res }: IFunctionalAPIData): void {
	throwISEError({
		ip,
		url,
		res,
		errors: [errorCodes["MYSQL-1"]],
	});
}

export async function getFetchErrors(
	response: globalThis.Response,
): Promise<ErrorList> {
	return Object.freeze(((await response.json()).errors as string[]) || []);
}

export async function makeFetchRequest({
	path,
	url,
	res,
	ip,
	method = HTTPMethods.GET,
}: IMakeFetchRequestProps): Promise<void> {
	try {
		const errors = await getFetchErrors(
			await fetch(`http://127.0.0.1:${port}${path}/`, {
				method,
				headers: defaultFetchHeaders,
			}),
		);
		if (errors.length > 0) throwISEError({ ip, url, res, errors, method });
	} catch (error: any) {
		throwISEError({
			ip,
			url,
			res,
			errors: Object.freeze([(error as Error).message]),
			method,
		});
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

export function isReadQueryValid(
	url: string,
	res: Response,
	data?: object[],
	error?: string,
	ip?: string,
): boolean {
	const dataIsNotSet: boolean = typeof data === "undefined";
	if (error) throwAPIError({ ip, url, res, errors: [error] });
	else if (dataIsNotSet) throwMYSQL1Error({ ip, url, res });

	return !error && !dataIsNotSet;
}

export async function presentStudentsTableComparison(
	fetchPath: string,
	method: Enumerable<string>,
	res: Response,
	url: string,
	ip?: string,
): Promise<void> {
	const { data, error }: IReadQueryResult = await getStudentsTableContents();

	if (!isReadQueryValid(url, res, data, error, ip)) return;

	let requestFailed: boolean = false;
	await makeFetchRequest({
		path: `${env.CRUD.path}${fetchPath}`,
		url,
		res,
		ip,
		method,
	}).catch(() => {
		requestFailed = true;
	});
	if (requestFailed) return;

	const after: IReadQueryResult = await getStudentsTableContents();
	if (!isReadQueryValid(url, res, data, error, ip)) return;
	else if (after.error)
		throwAPIError({ ip, url, res, errors: [after.error] });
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
