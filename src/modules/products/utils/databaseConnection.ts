import { serveAPIResponse } from "../../../core/API/API";
import { IFullAPIData } from "../../../core/API/API.types";
import { env } from "../../../core/config/env";

import type {
	ConnectionAttempt,
	IEnvironmentConfiguration,
	IReadQueryResult,
} from "../../../shared/types/common.types";

import {
	executeReadQuery,
	getNewConnection,
	isReadQueryValid,
} from "../../../shared/utils/databaseInteractions";

const {
	products: { databaseCredentials },
}: IEnvironmentConfiguration = env;

export async function serveProductsReadQuery(
	APIProps: IFullAPIData,
	query: string,
): Promise<void> {
	const connection: ConnectionAttempt = await getNewConnection(
		APIProps,
		databaseCredentials,
	);

	if (!connection) return;

	const { data, error }: IReadQueryResult = await executeReadQuery(
		connection,
		query,
	);

	if (isReadQueryValid(APIProps, data, error))
		serveAPIResponse({ ...APIProps, result: data });
}
