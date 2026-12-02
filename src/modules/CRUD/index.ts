import { json } from "express";
import type { Connection } from "mysql2/promise";

import { serveAPIResponse, throwISEError } from "../../core/API/API";
import { env } from "../../core/config/env";

import {
	type ErrorList,
	HTTPMethods,
	IAppModule,
	IEnvironmentConfiguration,
} from "../../shared/types/common.types";
import type { EnumerableBase } from "../../shared/types/enumerables.types";
import {
	executeReadQuery,
	getNewConnection,
} from "../../shared/utils/databaseInteractions";

import type { IReadQueryResult } from "../../shared/types/common.types";
import {
	executeNonRetrievalQueries,
	presentStudentsTableComparison,
} from "./utils/databaseConnection";
import { throwMYSQL1Error } from "../../shared/utils/databaseInteractions";
import { isReadQueryValid } from "../../shared/utils/databaseInteractions";
import makeCRUDFetchRequest from "./utils/databaseConnection";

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
			middleware: json(),
			executable: async ({ ip, url, method }, res) => {
				const connection: Connection =
						await getNewConnection(databaseCredentials),
					errors = await executeNonRetrievalQueries(connection, [
						"DROP TABLE IF EXISTS Employees;",
						"CREATE TABLE Employees(id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY);",
					]);
				await connection.end();

				if (errors.length === 0)
					serveAPIResponse({
						ip,
						url,
						method,
						res,
						result: [],
					});
				else
					throwISEError({
						ip,
						url,
						method,
						res,
						errors,
					});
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
					errors: readonly string[] =
						await executeNonRetrievalQueries(connection, [
							`UPDATE Students SET Name = "${masculineNames[Math.trunc(Math.random() * masculineNames.length)]}" WHERE Id = 1;`,
						]);

				if (errors.length > 0)
					throwISEError({ ip, url, method, res, errors });
				else serveAPIResponse({ ip, url, method, res, result: [] });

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
					errors: ErrorList = await executeNonRetrievalQueries(
						connection,
						["DELETE FROM Students WHERE Id BETWEEN 2 AND 4;"],
					);

				if (errors.length > 0)
					throwISEError({ ip, url, method, res, errors });
				else serveAPIResponse({ ip, url, method, res, result: [] });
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
