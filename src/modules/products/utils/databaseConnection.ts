import type { Connection } from "mysql2/promise";

import { serveAPIResponse } from "../../../core/API/API";
import { env } from "../../../core/config/env";

import type {
	IEnvironmentConfiguration,
	IReadQueryResult,
} from "../../../shared/types/common.types";

import {
	executeReadQuery,
	getNewConnection,
	isReadQueryValid,
} from "../../../shared/utils/databaseInteractions";

import { IFullAPIDataWithQuery } from "../types/products.types";

const {
	products: { databaseCredentials },
}: IEnvironmentConfiguration = env;

export async function serveProductsReadQuery({
	url,
	res,
	query,
	ip,
	method,
}: IFullAPIDataWithQuery) {
	const connection: Connection = await getNewConnection(databaseCredentials),
		{ data, error }: IReadQueryResult = await executeReadQuery(
			connection,
			query,
		);

	if (isReadQueryValid(url, res, data, error, ip))
		serveAPIResponse({ ip, url, res, method, result: data });
}
