import { IDissectedVariable } from "../../../shared/types/common.types";

export type BaseTypes =
	| "string"
	| "number"
	| "bigint"
	| "boolean"
	| "symbol"
	| "undefined"
	| "object"
	| "function";

export interface IColumnTypeTemplate {
	column: IDissectedVariable;
	expectedType: BaseTypes;
}
