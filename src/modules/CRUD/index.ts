import type { Connection } from "mysql2/promise";

import { serveAPIResponse, throwISEError } from "../../core/API/API";
import { env } from "../../core/config/env";

import {
    type IReadQueryResult,
    HTTPMethods,
    IAppModule,
    IEnvironmentConfiguration
} from "../../shared/types/common.types";

import type { EnumerableBase } from "../../shared/types/enumerables.types";
import {
    executeReadQuery,
    getNewConnection,
    serveNonRetrievalQueriesAPIResponse,
} from "../../shared/utils/databaseInteractions";

import { executeNonRetrievalQueries } from "../../shared/utils/databaseInteractions";
import {
    makeCRUDFetchRequest,
    presentStudentsTableComparison,
} from "./utils/databaseConnection";

import { IFullAPIData } from "../../core/API/API.types";
import {
    isReadQueryValid,
    throwMYSQL1Error,
} from "../../shared/utils/databaseInteractions";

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
				const connection: Connection =
						await getNewConnection(databaseCredentials),
					APIProps: IFullAPIData = { ip, url, res, method };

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
				if (
					!(await makeCRUDFetchRequest({
						path: "/create",
						url,
						res,
						ip,
						method: HTTPMethods.POST,
					}))
				)
					return;

				const connection = await getNewConnection(databaseCredentials),
					{ error, data }: IReadQueryResult = await executeReadQuery(
						connection,
						'SHOW TABLES LIKE "Employees";',
					);

				if (isReadQueryValid(url, res, data, error, ip))
					serveAPIResponse({ ip, url, res, result: data });

				await connection.end();
			},
		},

		// READ
		{
			path: CRUDPaths.read,
			executable: async ({ ip, url }, res) => {
				const connection = await getNewConnection(databaseCredentials),
					{ data, error }: IReadQueryResult = await executeReadQuery(
						connection,
						"SELECT * FROM STUDENTS;",
					);

				if (typeof error !== "undefined")
					throwISEError({ ip, url, res, errors: [error] });
				else if (typeof data !== "undefined")
					serveAPIResponse({ ip, url, res, result: data });
				else throwMYSQL1Error({ ip, url, res });

				await connection.end();
			},
		},

		// UPDATE
		{
			path: CRUDPaths.update,
			method: HTTPMethods.PATCH,
			executable: async ({ ip, url, method }, res) => {
				const connection: Connection =
						await getNewConnection(databaseCredentials),
					masculineNames: readonly string[] = Object.freeze([
						"Marian",
						"Antoni",
						"Sławek",
					]),
					APIProps: IFullAPIData = { ip, url, res, method };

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
					"/update",
					HTTPMethods.PATCH,
					res,
					url,
					ip,
				),
		},

		// DELETE
		{
			path: CRUDPaths.delete,
			method: HTTPMethods.DELETE,
			executable: async ({ ip, url, method }, res) => {
				const connection = await getNewConnection(databaseCredentials),
					APIProps: IFullAPIData = { ip, url, res, method };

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
					"/delete",
					"DELETE",
					res,
					url,
					ip,
				),
		},
	]),
};
