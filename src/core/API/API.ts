import { HTTPMethods, HTTPStatusCode } from "../../shared/types/common.types";
import { getCurrentTimeString } from "../../shared/utils/common";

import {
    IAPIErrorProps,
    IAPISuccessProps,
    IDefinedAPIErrorProps,
    IUnspecialisedAPIProps,
} from "./API.types";

function makeAPIResponse({
	ip,
	url,
	method = HTTPMethods.GET,
	res,
	statusCode,
	msg,
	logMsg,
}: IUnspecialisedAPIProps): void {
	res.status(statusCode).json(msg);

	const { length } = method,
		targetMethodSegmentLength: number = 6,
		startSpacePadding: number =
			Math.floor((targetMethodSegmentLength - length) / 2) + length;
	console.log(
		`> ${getCurrentTimeString()} [${method.padStart(startSpacePadding).padEnd(targetMethodSegmentLength)}][${statusCode}][${url || "unknownURL"} -> ${ip || "unknownIP"}] ~ ${logMsg}`,
	);
}

export function serveAPIResponse({
	ip,
	url,
	method,
	res,
	result,
}: IAPISuccessProps): void {
	makeAPIResponse({
		ip,
		url,
		method,
		res,
		statusCode: HTTPStatusCode.OK,
		msg: result,
		logMsg: "Response sent",
	});
}

export function throwAPIError({
	ip,
	url,
	res,
	method,
	errors,
	statusCode = HTTPStatusCode.BadRequest,
}: IAPIErrorProps): void {
	makeAPIResponse({
		ip,
		url,
		method,
		res,
		statusCode,
		msg: { errors },
		logMsg: "Caught an API error",
	});
}

export function throwISEError({
	ip,
	url,
	res,
	errors,
	method,
}: IDefinedAPIErrorProps) {
	throwAPIError({
		ip,
		url,
		res,
		errors,
		method,
		statusCode: HTTPStatusCode.InternalServerError,
	});
}
