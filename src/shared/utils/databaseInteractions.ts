import { Response } from "express";
import {
	type Connection,
	createConnection,
	type QueryError,
	type RowDataPacket,
} from "mysql2/promise";

import { env } from "../../core/config/env";

import { throwISEError } from "../../core/API/API";

import type {
	IDatabaseCredentials,
	IEnvironmentConfiguration,
	IFunctionalAPIData,
} from "../types/common.types";
import { IReadQueryResult } from "../types/common.types";

const {
	shared: { errorCodes, connectionCredentials },
}: IEnvironmentConfiguration = env;

export async function getNewConnection(
	database: IDatabaseCredentials,
): Promise<Connection> {
	return await createConnection({ ...connectionCredentials, ...database });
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
	url: string,
	res: Response,
	data?: object[],
	error?: string,
	ip?: string,
): boolean {
	const dataIsNotSet: boolean = typeof data === "undefined";
	if (error) throwISEError({ ip, url, res, errors: [error] });
	else if (dataIsNotSet) throwMYSQL1Error({ ip, url, res });

	return !error && !dataIsNotSet;
}
export function throwMYSQL1Error({ ip, url, res }: IFunctionalAPIData): void {
	throwISEError({
		ip,
		url,
		res,
		errors: [errorCodes["MYSQL-1"]],
	});
}
