import { IFunctionalAPIData } from "../../shared/types/common.types";

type StatusCode = { [key: string]: number }
export const StatusCode: StatusCode = Object.freeze({
	OK: 200,
	BadRequest: 400,
});

export interface IFullAPIData extends IFunctionalAPIData {
	method?: string;
}

type Enumerable<T extends object> = (T)[keyof T];

export interface IUnspecialisedAPIProps extends IFullAPIData {
	statusCode: Enumerable<StatusCode>;
	msg: object;
	logMsg: string;
}

export interface IAPIErrorProps extends IFullAPIData {
	errors: any;
}
export interface IAPISuccessProps extends IFullAPIData {
	result: any;
}
