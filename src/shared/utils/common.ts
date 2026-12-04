import { throwAPIError } from "../../core/API/API";
import type {
	IError,
	FrozenStringArray,
	IRequestValidationAPIData,
} from "../types/common.types";

export function getCurrentTimeString(): string {
	const date: Date = new Date(),
		zeroFill: (datePiece: number) => string = (datePiece) =>
			datePiece.toString().padStart(2, "0");
	return `${zeroFill(date.getHours())}:${zeroFill(date.getMinutes())}:${zeroFill(date.getSeconds())} ${zeroFill(date.getDate())}.${zeroFill(date.getMonth())}.${date.getFullYear()}`;
}

export function isRequestMalformed({
	ip,
	url,
	res,
	errorList,
}: IRequestValidationAPIData): boolean {
	const errors: FrozenStringArray = Object.freeze(
			errorList
				.filter((error: IError) => error.predicate)
				.map((error: IError) => error.msg),
		),
		errorsOccurred: boolean = errors.length > 0;

	if (errorsOccurred) throwAPIError({ ip, url, res, errors });

	return errorsOccurred;
}
