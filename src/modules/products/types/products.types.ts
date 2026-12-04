import { IFullAPIData } from "../../../core/API/API.types";

export interface IFullAPIDataWithQuery extends IFullAPIData {
	query: string;
}

export type baseTypes =
	| "string"
	| "number"
	| "bigint"
	| "boolean"
	| "symbol"
	| "undefined"
	| "object"
	| "function";

export interface ITableColumnTypeTemplates {
    column: any,
    name: string,
    expectedType: baseTypes
}