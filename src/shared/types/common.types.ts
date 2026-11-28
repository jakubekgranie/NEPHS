import type { Request, Response } from "express";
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

export interface IServerModule {
	id: number;
	name: string;
	routeSet: readonly {
		path: string;
		executable: (req: Request, res: Response) => void;
	}[];
}
