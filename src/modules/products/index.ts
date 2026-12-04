import { json } from "express";
import { Connection } from "mysql2/promise";

import { env } from "../../core/config/env";

import {
	HTTPMethods,
	IAppModule,
	IEnvironmentConfiguration,
	IError,
} from "../../shared/types/common.types";
import {
	executeNonRetrievalQueries,
	getNewConnection,
	serveNonRetrievalQueriesAPIResponse,
} from "../../shared/utils/databaseInteractions";

import { isRequestMalformed } from "../../shared/utils/common";
import { serveProductsReadQuery } from "./utils/databaseConnection";

import { IFullAPIData } from "../../core/API/API.types";
import {
	type baseTypes,
	ITableColumnTypeTemplates as IColumnTypeTemplates,
} from "./types/products.types";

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
				await serveProductsReadQuery({
					url,
					res,
					query: baseQuery,
					ip,
				}),
		},
		{
			path: `${path}/id/:id`,
			executable: async (
				{ ip, url, params: { id } },
				res,
			): Promise<void> =>
				await serveProductsReadQuery({
					url,
					res,
					query: `${baseQuery} WHERE Id = ${id};`,
					ip,
				}),
		},
		{
			path: `${path}/search`,
			executable: async ({ ip, url, query: { q } }, res): Promise<void> =>
				await serveProductsReadQuery({
					url,
					res,
					query: `${baseQuery}${q ? ` WHERE Name LIKE "%${q}%"` : ""};`,
					ip,
				}),
		},
		{
			path,
			method: HTTPMethods.POST,
			middleware: json(),
			executable: async (
				{ ip, url, method, body: { Name, Category, Price, Amount } },
				res,
			) => {
				const templates: IColumnTypeTemplates[] = [
						{
							column: Name,
							name: "Name",
							expectedType: "string",
						},
						{
							column: Category,
							name: "Category",
							expectedType: "string",
						},
						{
							column: Price,
							name: "Price",
							expectedType: "number",
						},
						{
							column: Amount,
							name: "Amount",
							expectedType: "number",
						},
					],
					errorList: IError[] = [],
					APIProps: IFullAPIData = { ip, url, res, method };

				templates.forEach(
					({
						column,
						name: columnName,
						expectedType,
					}: IColumnTypeTemplates) => {
						const actualType: baseTypes = typeof column;

						return errorList.push({
							predicate: actualType !== expectedType,
							msg: `Expected "${columnName}" to be of type "${expectedType}" (is of type "${actualType}")!`,
						});
					},
				);

				if (
					isRequestMalformed({
						...APIProps,
						errorList,
					})
				)
					return;

				const connection: Connection =
					await getNewConnection(databaseCredentials);

				if (
					await executeNonRetrievalQueries(
						connection,
						[
							`INSERT INTO Products(Name, Category, Price, Amount) VALUES ("${Name}", "${Category}", ${Price}, ${Amount}) `,
						],
						APIProps,
						false,
					)
				)
					serveNonRetrievalQueriesAPIResponse(APIProps);
			},
		},
		{
			path,
			method: HTTPMethods.PATCH,
			middleware: json(),
			executable: async ({
				ip,
				url,
				method,
				body: { Name, Category, Price, Amount },
			}) => {},
		},
	]),
};
