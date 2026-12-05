import { throwAPIError } from "../../core/API/API";
import { IFullAPIData } from "../../core/API/API.types";
import type { IError, FrozenStringArray } from "../types/common.types";

export function getCurrentTimeString(): string {
	const date: Date = new Date(),
		zeroFill: (datePiece: number) => string = (datePiece) =>
			datePiece.toString().padStart(2, "0");
	return `${zeroFill(date.getHours())}:${zeroFill(date.getMinutes())}:${zeroFill(date.getSeconds())} ${zeroFill(date.getDate())}.${zeroFill(date.getMonth())}.${date.getFullYear()}`;
}

export function isRequestMalformed(
	APIProps: IFullAPIData,
	errorList: IError[],
): boolean {
	const errors: FrozenStringArray = Object.freeze(
			errorList
				.filter((error: IError) => error.predicate)
				.map((error: IError) => error.msg),
		),
		errorsOccurred: boolean = errors.length > 0;

	if (errorsOccurred) throwAPIError({ ...APIProps, errors });

	return errorsOccurred;
}
