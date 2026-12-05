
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

import { IFullAPIData } from "../../../core/API/API.types";
import type {
    ConnectionAttempt,
    IReadQueryResult,
} from "../../../shared/types/common.types";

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

export async function makeFetchRequest(
	path: string,
	APIProps: IFullAPIData,
	method: Enumerable<string> = HTTPMethods.GET,
): Promise<boolean> {
	try {
		const errors = await getFetchErrors(
				await fetch(`http://127.0.0.1:${port}${path}/`, {
					method,
					headers: defaultFetchHeaders,
				}),
			),
			errorsOccurred: boolean = errors.length > 0;

		if (errorsOccurred) throwISEError({ ...APIProps, errors });

		return !errorsOccurred;
	} catch (error: any) {
		throwISEError({
			...APIProps,
			errors: Object.freeze([(error as Error).message]),
		});

		return false;
	}
}

export async function getStudentsTableContents(
	APIProps: IFullAPIData,
): Promise<IReadQueryResult> {
	const connection: ConnectionAttempt = await getNewConnection(
		APIProps,
		database,
	);
	if (!connection) return {};

	const studentsContentsQuery: string = "SELECT * FROM Students;",
		contents: IReadQueryResult = await executeReadQuery(
			connection,
			studentsContentsQuery,
		);

	await connection.end();
	return contents;
}

export async function makeCRUDFetchRequest(
	path: string,
	APIProps: IFullAPIData,
	method?: string,
): Promise<boolean> {
	return await makeFetchRequest(`${env.CRUD.path}${path}`, APIProps, method);
}

export async function presentStudentsTableComparison(
	APIProps: IFullAPIData,
	path: string,
	method?: Enumerable<string>,
): Promise<void> {
	const { data, error }: IReadQueryResult =
		await getStudentsTableContents(APIProps);
	if (!isReadQueryValid(APIProps, data, error)) return;

	if (!(await makeCRUDFetchRequest(path, APIProps, method))) return;

	const after: IReadQueryResult = await getStudentsTableContents(APIProps);
	if (after.error) throwAPIError({ ...APIProps, errors: [after.error] });
	else if (after.data) {
		serveAPIResponse({
			...APIProps,
			result: {
				before: data,
				after: after.data,
			},
		});
		return;
	} else throwMYSQL1Error(APIProps);
}
