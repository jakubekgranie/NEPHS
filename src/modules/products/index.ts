import { json } from "express";
import { Connection } from "mysql2/promise";

import { env } from "../../core/config/env";
import { serveAPIResponse, throwAPIError } from "../../core/API/API";

import {
	FrozenStringArray,
	HTTPMethods,
	IAppModule,
	IEnvironmentConfiguration,
} from "../../shared/types/common.types";
import {
	executeNonRetrievalQueries,
	getNewConnection,
} from "../../shared/utils/databaseInteractions";

import { serveProductsReadQuery } from "./utils/databaseConnection";

const {
		products: { databaseCredentials, path },
	}: IEnvironmentConfiguration = env,
	baseQuery: string =
		"SELECT Id, Name, Category, Price, Amount FROM Products";

export const products: IAppModule = {
	id: 3,
	name: "products",
	routeSet: Object.freeze([
		{
			path: `${path}`,
			executable: async ({ ip, url }, res): Promise<void> =>
				await serveProductsReadQuery(url, res, `${baseQuery};`, ip),
		},
		{
			path: `${path}/id/:id`,
			executable: async (
				{ ip, url, params: { id } },
				res,
			): Promise<void> =>
				await serveProductsReadQuery(
					url,
					res,
					`${baseQuery} WHERE Id = ${id};`,
					ip,
				),
		},
		{
			path: `${path}/search`,
			executable: async ({ ip, url, query: { q } }, res): Promise<void> =>
				await serveProductsReadQuery(
					url,
					res,
					`${baseQuery}${q ? ` WHERE Name LIKE "%${q}%"` : ""};`,
					ip,
				),
		},
		{
			path,
			method: HTTPMethods.POST,
			middleware: json(),
			executable: async (
				{ ip, url, method, body: { Name, Category, Price, Amount } },
				res,
			) => {
				const connection: Connection =
						await getNewConnection(databaseCredentials),
					errors: FrozenStringArray =
						await executeNonRetrievalQueries(connection, [
							`INSERT INTO Products(Name, Category, Price, Amount) VALUES ("${Name}", "${Category}", ${Price}, ${Amount}) `,
						]);

				if (errors.length > 0)
					throwAPIError({ ip, url, res, method, errors });
				else
					serveAPIResponse({
						ip,
						url,
						method,
						res,
						result: "Query executed successfully.",
					});
			},
		},
	]),
};
