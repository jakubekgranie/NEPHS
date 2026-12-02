import type { Connection } from "mysql2/promise";
import type { Response } from "express";

import { serveAPIResponse } from "../../../core/API/API";
import { env } from "../../../core/config/env";

import type {
	IEnvironmentConfiguration,
	IReadQueryResult,
} from "../../../shared/types/common.types";
import type { Enumerable } from "../../../shared/types/enumerables.types";
import {
	executeReadQuery,
	getNewConnection,
	isReadQueryValid,
} from "../../../shared/utils/databaseInteractions";

const {
	products: { databaseCredentials },
}: IEnvironmentConfiguration = env;

export async function serveProductsReadQuery(
	url: string,
	res: Response,
	query: string,
	ip?: string,
	method?: Enumerable<string>,
) {
	const connection: Connection = await getNewConnection(databaseCredentials),
		{ data, error }: IReadQueryResult = await executeReadQuery(
			connection,
			query,
		);

	if (isReadQueryValid(url, res, data, error, ip))
		serveAPIResponse({ ip, url, res, method, result: data });
}
