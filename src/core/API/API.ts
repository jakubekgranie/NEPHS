import { StatusCode, type IAPI200, type IAPI400 } from "./API.types";
import getCurrentTimeString from "../../shared/utils/time";
import { IFunctionalAPIData } from "../../shared/types/common.types";

interface IFullAPIData extends IFunctionalAPIData {
	method?: string;
}

interface IUnspecialisedAPIProps extends IFullAPIData {
	statusCode: StatusCode;
	msg: object;
	logMsg: string;
}
function makeAPIResponse({
	ip,
	url,
	method = "GET",
	res,
	statusCode,
	msg,
	logMsg,
}: IUnspecialisedAPIProps): void {
	res.status(statusCode).json(msg);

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
