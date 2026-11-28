import type { Response } from "express";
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
};