import type { Response } from "express";
import { StatusCode, type IAPI200, type IAPI400 } from "./IAPIResponses";
import getCurrentTimeString from "../Utils/Time";

export interface IFunctionalAPIData {
	ip: string | undefined;
	url: string;
	res: Response;
}

interface IFullAPIData extends IFunctionalAPIData {
	method?: string;
}

interface IUnspecialisedAPIProps extends IFullAPIData {
	statusCode: StatusCode;
	msg: Object;
	logMsg: string;
}
function makeAPIResponse({
	ip,
	url,
	method,
	res,
	statusCode,
	msg,
	logMsg,
}: IUnspecialisedAPIProps): void {
	res.status(statusCode).json(msg);

	method = method || "GET";
	const { length } = method,
		targetMethodSegmentLength: number = 5,
		startSpacePadding: number =
			Math.floor((targetMethodSegmentLength - length) / 2) + length;
	console.log(
		`> ${getCurrentTimeString()} [${method.padStart(startSpacePadding).padEnd(targetMethodSegmentLength)}][${statusCode}][${url || "unknownURL"} -> ${ip || "unknownIP"}] ~ ${logMsg}`,
	);
}

interface IAPISuccessProps extends IFullAPIData, IAPI200 {}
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
		statusCode: StatusCode.OK,
		msg: result,
		logMsg: "Response sent",
	});
}

interface IAPIErrorProps extends IFullAPIData, IAPI400 {}
export function throwAPIError({
	ip,
	url,
	res,
	errors,
	method,
}: IAPIErrorProps): void {
	makeAPIResponse({
		ip,
		url,
		method,
		res,
		statusCode: StatusCode.BadRequest,
		msg: { errors },
		logMsg: "Caught API error",
	});
}
