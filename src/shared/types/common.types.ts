import type { Request, RequestHandler, Response } from "express";
import { Connection } from "mysql2/promise";

import { IDefinedAPIErrorProps } from "../../core/API/API.types";

import { Enumerable, EnumerableBase } from "./enumerables.types";

export interface IValidationRule {
	predicate: boolean;
	msg: string;
}

export interface IFunctionalAPIData {
	url: string;
	res: Response;
	ip?: string;
}

interface IConnectionCredentials {
	host: string;
	multipleStatements?: boolean;
}

export interface IDatabaseCredentials {
	database: string;
	user: string;
	password?: string;
}

interface IQueryingModule {
	databaseCredentials: IDatabaseCredentials;
	path: string;
}

export interface IEnvironmentConfiguration {
	port: number;
	shared: {
		connectionCredentials: IConnectionCredentials;
		errorCodes: { [key: string]: string };
		defaultFetchHeaders: RequestInit["headers"];
	};
	fileManipulation: {
		storage: string;
	};
	CRUD: IQueryingModule;
	products: IQueryingModule;
}

export type FrozenStringArray = readonly string[];

export const HTTPStatusCode: EnumerableBase<number> = Object.freeze({
	OK: 200,
	Created: 201,
	FailedDependency: 424,
	BadRequest: 400,
	InternalServerError: 500,
});

export const HTTPMethods: EnumerableBase<string> = Object.freeze({
	GET: "GET",
	POST: "POST",
	PUT: "PUT",
	PATCH: "PATCH",
	DELETE: "DELETE",
});

export interface IRouteSet {
	path: string;
	method?: Enumerable<string>;
	middleware?: RequestHandler;
	executable: (req: Request, res: Response) => void | Promise<void>;
}

export interface IAppModule {
	id: number;
	name: string;
	routeSet: readonly IRouteSet[];
}

export interface IReadQueryResult {
	error?: string;
	data?: object[];
}

export interface IExecuteNonRetrievalQueriesProps extends IDefinedAPIErrorProps {
	connection: Connection;
	queries: FrozenStringArray;
	hardcodedQuery?: boolean;
}

export type ConnectionAttempt = Connection | null;

export interface IDissectedVariable {
    contents: any;
    name: string;
}
