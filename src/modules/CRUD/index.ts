import type { IFullAPIData } from "../../core/API/API.types";
import { serveAPIResponse, throwISEError } from "../../core/API/API";

import { env } from "../../core/config/env";

import {
    type IReadQueryResult,
    ConnectionAttempt,
    HTTPMethods,
    IAppModule,
    IEnvironmentConfiguration,
} from "../../shared/types/common.types";
import type { EnumerableBase } from "../../shared/types/enumerables.types";

import {
    executeReadQuery,
    getNewConnection,
    serveNonRetrievalQueriesAPIResponse,
    executeNonRetrievalQueries,
    isReadQueryValid,
    throwMYSQL1Error,
} from "../../shared/utils/databaseInteractions";

import {
    makeCRUDFetchRequest,
    presentStudentsTableComparison,
} from "./utils/databaseConnection";

const {
		CRUD: { databaseCredentials, path },
	}: IEnvironmentConfiguration = env,
	CRUDPaths: EnumerableBase<string> = Object.freeze({
		create: `${path}/create`,
		read: `${path}/read`,
		update: `${path}/update`,
		delete: `${path}/delete`,
	});

export const CRUD: IAppModule = {
	id: 1,
	name: "CRUD",
	routeSet: Object.freeze([
		// CREATE
		{
			path: CRUDPaths.create,
			method: HTTPMethods.POST,
			executable: async ({ ip, url, method }, res) => {
				const APIProps: IFullAPIData = { ip, url, res, method },
					connection: ConnectionAttempt = await getNewConnection(
						APIProps,
						databaseCredentials,
					);

				if (!connection) return;

				if (
					await executeNonRetrievalQueries(
						connection,
						[
							"DROP TABLE IF EXISTS Employees;",
							"CREATE TABLE Employees(id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY);",
						],
						APIProps,
					)
				)
					serveNonRetrievalQueriesAPIResponse(APIProps);

				await connection.end();
			},
		},
		{
			path: CRUDPaths.create,
			executable: async ({ ip, url }, res) => {
				const APIProps: IFullAPIData = { ip, url, res };
				if (
					!(await makeCRUDFetchRequest(
						"/create",
						APIProps,
						HTTPMethods.POST,
					))
				)
					return;

				const connection: ConnectionAttempt = await getNewConnection(
					APIProps,
					databaseCredentials,
				);

				if (!connection) return;

				const { data, error }: IReadQueryResult =
					await executeReadQuery(
						connection,
						'SHOW TABLES LIKE "Employees";',
					);

				if (isReadQueryValid(APIProps, data, error))
					serveAPIResponse({ ...APIProps, result: data });

				await connection.end();
			},
		},

		// READ
		{
			path: CRUDPaths.read,
			executable: async ({ ip, url }, res) => {
				const APIProps: IFullAPIData = { ip, url, res },
					connection: ConnectionAttempt = await getNewConnection(
						APIProps,
						databaseCredentials,
					);

				if (!connection) return;

				const { data, error }: IReadQueryResult =
					await executeReadQuery(
						connection,
						"SELECT * FROM STUDENTS;",
					);

				if (typeof error !== "undefined")
					throwISEError({ ...APIProps, errors: [error] });
				else if (typeof data !== "undefined")
					serveAPIResponse({ ...APIProps, result: data });
				else throwMYSQL1Error(APIProps);

				await connection.end();
			},
		},

		// UPDATE
		{
			path: CRUDPaths.update,
			method: HTTPMethods.PATCH,
			executable: async ({ ip, url, method }, res) => {
				const APIProps: IFullAPIData = { ip, url, res, method },
					connection: ConnectionAttempt = await getNewConnection(
						APIProps,
						databaseCredentials,
					);

				if (!connection) return;

				const masculineNames: readonly string[] = Object.freeze([
					"Marian",
					"Antoni",
					"Sławek",
				]);

				if (
					await executeNonRetrievalQueries(
						connection,
						[
							`UPDATE Students SET Name = "${masculineNames[Math.trunc(Math.random() * masculineNames.length)]}" WHERE Id = 1;`,
						],
						{ ip, url, res, method },
					)
				)
					serveNonRetrievalQueriesAPIResponse(APIProps);

				await connection.end();
			},
		},
		{
			path: CRUDPaths.update,
			executable: async ({ ip, url }, res) =>
				await presentStudentsTableComparison(
					{ ip, url, res },
					"/update",
					HTTPMethods.PATCH,
				),
		},

		// DELETE
		{
			path: CRUDPaths.delete,
			method: HTTPMethods.DELETE,
			executable: async ({ ip, url, method }, res) => {
				const APIProps: IFullAPIData = { ip, url, res, method },
					connection: ConnectionAttempt = await getNewConnection(
						APIProps,
						databaseCredentials,
					);

				if (!connection) return;

				if (
					await executeNonRetrievalQueries(
						connection,
						["DELETE FROM Students WHERE Id BETWEEN 2 AND 4;"],
						APIProps,
					)
				)
					serveNonRetrievalQueriesAPIResponse(APIProps);

				await connection.end();
			},
		},
		{
			path: CRUDPaths.delete,
			executable: async ({ ip, url }, res) =>
				await presentStudentsTableComparison(
					{ ip, url, res },
					"/delete",
					HTTPMethods.DELETE,
				),
		},
	]),
};
