import { throwISEError } from "../../../core/API/API";

import {
    type IFunctionalAPIData
} from "../../../shared/types/common.types";

export function throwFileSystemError(
	{ ip, url, res }: IFunctionalAPIData,
	{ code, message }: NodeJS.ErrnoException,
): void {
	throwISEError({
		ip,
		url,
		res,
		errors: [`[${code}$]: ${message}`],
	});
}
