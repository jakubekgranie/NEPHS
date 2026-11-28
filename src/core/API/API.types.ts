import { IFunctionalAPIData } from "../../shared/types/common.types";
import { Enumerable } from "../../shared/types/enumerables.types";
import { EnumerableBase } from "../../shared/types/enumerables.types";

export const StatusCode: EnumerableBase<number> = Object.freeze({
	OK: 200,
	BadRequest: 400,
});

export interface IFullAPIData extends IFunctionalAPIData {
	method?: string;
}

export interface IUnspecialisedAPIProps extends IFullAPIData {
	statusCode: Enumerable<number>;
	msg: object;
	logMsg: string;
}

export interface IAPIErrorProps extends IFullAPIData {
	errors: any;
}
export interface IAPISuccessProps extends IFullAPIData {
	result: any;
}