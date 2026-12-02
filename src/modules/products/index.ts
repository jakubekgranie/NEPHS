
import { env } from "../../core/config/env";

import {
    IAppModule,
    IEnvironmentConfiguration
} from "../../shared/types/common.types";
import { serveProductsReadQuery } from "./utils/databaseConnection";

const {
		products: { path },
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
	]),
};
