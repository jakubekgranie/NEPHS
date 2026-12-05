import { throwAPIError } from "../../core/API/API";
import { IFullAPIData } from "../../core/API/API.types";

import type {
    FrozenStringArray,
    IDissectedVariable,
    IValidationRule,
} from "../types/common.types";

export function getCurrentTimeString(): string {
	const date: Date = new Date(),
		zeroFill: (datePiece: number) => string = (datePiece) =>
			datePiece.toString().padStart(2, "0");
	return `${zeroFill(date.getHours())}:${zeroFill(date.getMinutes())}:${zeroFill(date.getSeconds())} ${zeroFill(date.getDate())}.${zeroFill(date.getMonth())}.${date.getFullYear()}`;
}

export function isRequestMalformed(
	APIProps: IFullAPIData,
	errorList: IValidationRule[],
): boolean {
	const errors: FrozenStringArray = Object.freeze(
			errorList
				.filter((error: IValidationRule) => error.predicate)
				.map((error: IValidationRule) => error.msg),
		),
		errorsOccurred: boolean = errors.length > 0;

	if (errorsOccurred) throwAPIError({ ...APIProps, errors });

	return errorsOccurred;
}

export function getNumberValidationRule({
	contents,
	name,
}: IDissectedVariable): IValidationRule {
	return {
		predicate: isNaN(contents),
		msg: `The "${name}" parameter must be a number!`,
	};
}
