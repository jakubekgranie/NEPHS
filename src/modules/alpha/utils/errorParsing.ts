import type { ErrorList } from "../../../shared/types/common.types";
import type { IError } from "../types/alpha.types";

export default function getActiveErrors(errorList: IError[]): ErrorList {
	return Object.freeze(
		errorList
			.filter((error: IError) => error.predicate)
			.map((error: IError) => error.msg),
	);
}
