export type BaseTypes =
	| "string"
	| "number"
	| "bigint"
	| "boolean"
	| "symbol"
	| "undefined"
	| "object"
	| "function";

export interface IColumn {
	contents: any;
	name: string;
}

export interface IColumnTypeTemplate {
	column: IColumn;
	expectedType: BaseTypes;
}
