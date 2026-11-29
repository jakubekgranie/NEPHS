import { IFunctionalAPIData } from "../../shared/types/common.types";
import { Enumerable } from "../../shared/types/enumerables.types";

export interface IFullAPIData extends IFunctionalAPIData {
	method?: string;
}

export interface IUnspecialisedAPIProps extends IFullAPIData {
	statusCode: Enumerable<number>;
	msg: object;
	logMsg: string;
}

export interface IDefinedAPIErrorProps extends IFullAPIData {
	errors: any;
}

export interface IAPIErrorProps extends IDefinedAPIErrorProps {
	statusCode?: Enumerable<number>;
}

export interface IAPISuccessProps extends IFullAPIData {
	result: any;
}
