import {
	type Connection,
	createConnection,
	type QueryError,
	type RowDataPacket,
} from "mysql2/promise";

import { env } from "../../core/config/env";

import {
	serveAPIResponse,
	throwAPIError,
	throwISEError,
} from "../../core/API/API";
import type {
	IDefinedAPIErrorProps,
	IFullAPIData,
} from "../../core/API/API.types";

import type {
	ConnectionAttempt,
	FrozenStringArray,
	IDatabaseCredentials,
	IEnvironmentConfiguration,
	IReadQueryResult,
} from "../types/common.types";

const {
	shared: { errorCodes, connectionCredentials },
}: IEnvironmentConfiguration = env;

export async function getNewConnection(
	APIProps: IFullAPIData,
	database: IDatabaseCredentials,
): Promise<ConnectionAttempt> {
	let connectionAttempt: ConnectionAttempt = null;

	try {
		connectionAttempt = await createConnection({
			...connectionCredentials,
			...database,
		});
	} catch (err: any) {
		throwISEError({ ...APIProps, errors: err });
	}

	return connectionAttempt;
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

export function parseMySQLError(
	{ code, fatal, message }: QueryError,
	index: number = 0,
): string {
	return `${index}: [${code}${fatal ? " (FATAL)" : ""}] ${message}`;
}

export function isReadQueryValid(
	APIProps: IFullAPIData,
	data?: object[],
	error?: string,
): boolean {
	const dataIsNotSet: boolean = typeof data === "undefined";
	if (error) throwISEError({ ...APIProps, errors: [error] });
	else if (dataIsNotSet) throwMYSQL1Error(APIProps);

	return !error && !dataIsNotSet;
}

export function throwMYSQL1Error(APIProps: IFullAPIData): void {
	throwISEError({
		...APIProps,
		errors: [errorCodes["MYSQL-1"]],
	});
}

export async function executeNonRetrievalQueries(
	connection: Connection,
	queries: FrozenStringArray,
	APIProps: IFullAPIData,
	hardcodedQuery: boolean = true,
): Promise<boolean> {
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

	const errorsOccurred: boolean = errors.length > 0;
	if (errorsOccurred) {
		const errorProps: IDefinedAPIErrorProps = { ...APIProps, errors };

		if (hardcodedQuery) throwISEError(errorProps);
		else throwAPIError(errorProps);
	}

	return !errorsOccurred;
}

export function serveNonRetrievalQueriesAPIResponse({
	url,
	res,
	ip,
	method,
}: IFullAPIData) {
	serveAPIResponse({
		ip,
		url,
		method,
		res,
		result: "Query executed successfully!",
	});
}
