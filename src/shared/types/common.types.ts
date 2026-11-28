import type { Request, Response, RequestHandler } from "express";
import type { ConnectionOptions } from "mysql2";

export interface IFunctionalAPIData {
	ip: string | undefined;
	url: string;
	res: Response;
}

export interface IEnvironmentConfiguration {
	port: number;
	errorCodes: { [key: string]: string };
	FileSystem: { path: string };
	connectionCredentials: ConnectionOptions;
	CRUDPath: string;
	defaultFetchHeaders: RequestInit["headers"];
}

export type ErrorList = readonly string[];

type EnumerableValues = number | string;
export type EnumerableBase<T extends EnumerableValues> = { [key: string]: T }
export type Enumerable<T extends EnumerableValues> = EnumerableBase<T>[string];

export const HTTPMethods: EnumerableBase<string> = Object.freeze({
    GET: "GET",
    POST: "POST",
    PUT: "PUT",
    PATCH: "PATCH",
    DELETE: "DELETE"
});

export interface IServerModule {
	id: number;
	name: string;
	routeSet: readonly {
		path: string;
        method?: Enumerable<string>; 
		middleware?: RequestHandler;
		executable: (req: Request, res: Response) => void | Promise<void>;
	}[];
}