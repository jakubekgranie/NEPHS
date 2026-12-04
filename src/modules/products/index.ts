import { json } from "express";
import { Connection } from "mysql2/promise";

import { IFullAPIData } from "../../core/API/API.types";
import { env } from "../../core/config/env";

import {
	HTTPMethods,
	IAppModule,
	IEnvironmentConfiguration,
} from "../../shared/types/common.types";
import { isRequestMalformed } from "../../shared/utils/common";
import {
	executeNonRetrievalQueries,
	getNewConnection,
	serveNonRetrievalQueriesAPIResponse,
} from "../../shared/utils/databaseInteractions";

import { BaseTypes, IColumn } from "./types/products.types";
import { generateColumnTypeErrorTemplates } from "./utils/common";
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
				const APIProps: IFullAPIData = { ip, url, res, method };

				if (
					isRequestMalformed({
						...APIProps,
						errorList: generateColumnTypeErrorTemplates(
							Name,
							Category,
							Price,
							Amount,
						),
					})
				)
					return;

				const connection: Connection =
					await getNewConnection(databaseCredentials);

				if (
					await executeNonRetrievalQueries(
						connection,
						[
							`INSERT INTO Products(Name, Category, Price, Amount) 
                            VALUES ("${Name}", "${Category}", ${Price}, ${Amount});`,
						],
						APIProps,
						false,
					)
				)
					serveNonRetrievalQueriesAPIResponse(APIProps);

				await connection.end();
			},
		},
		{
			path: `${path}/:id`,
			method: HTTPMethods.PATCH,
			middleware: json(),
			executable: async (
				{
					ip,
					url,
					method,
					body: { Name, Category, Price, Amount },
					params,
				},
				res,
			) => {
				const APIProps: IFullAPIData = { ip, url, res, method },
					Id: number = Number.parseInt(params.id.toString());

				if (
					isRequestMalformed({
						...APIProps,
						errorList: [
							{
								predicate: isNaN(Id),
								msg: 'The "Id" parameter must be a number!',
							},
							...generateColumnTypeErrorTemplates(
								Name,
								Category,
								Price,
								Amount,
								true,
							),
							{
								predicate: [
									Name,
									Category,
									Price,
									Amount,
								].every(
									(column: any) =>
										typeof column === "undefined",
								),
								msg: "No column value is defined!",
							},
						],
					})
				)
					return;

				let columnModifications: string = "";

				(
					[
						{ contents: Name, name: "Name" },
						{ contents: Category, name: "Category" },
						{ contents: Price, name: "Price" },
						{ contents: Amount, name: "Amount" },
					] as IColumn[]
				).forEach(
					(
						{ contents, name }: IColumn,
						index: number,
						columns: any[],
					) => {
						let optionalQuotation: string;
						const contentsType: BaseTypes = typeof contents;

						switch (contentsType) {
							case "undefined":
								return;
							case "string":
								optionalQuotation = '"';
								break;
							default:
								optionalQuotation = "";
								break;
						}

						columnModifications += `${name}=${optionalQuotation}${contents}${optionalQuotation}${index !== columns.length - 1 ? "," : ""} `;
					},
				);

				const connection: Connection =
					await getNewConnection(databaseCredentials);

				if (
					await executeNonRetrievalQueries(
						connection,
						[
							`UPDATE Products
                            SET ${columnModifications}
                            WHERE Id = ${Id};`,
						],
						APIProps,
						false,
					)
				)
					serveNonRetrievalQueriesAPIResponse(APIProps);

				await connection.end();
			},
		},
	]),
};
