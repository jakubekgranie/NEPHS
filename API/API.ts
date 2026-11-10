import type { Response } from "express";
import { StatusCode, type IAPI200, type IAPI400 } from "./IAPIResponses.ts";
import getCurrentTimeString from "../Utils/Time.ts";


interface IFullAPIData {
    ip: string | undefined;
    url: string;
    res: Response
}

interface IUnspecialisedAPIProps extends IFullAPIData {
    statusCode: StatusCode
	msg: Object;
    logMsg: string;
}
function makeAPIResponse({
    ip,
    url,
	res,
	statusCode,
	msg,
    logMsg
}: IUnspecialisedAPIProps): void {
	res.status(statusCode).json(msg);
	console.log(
		`> ${getCurrentTimeString()} [${statusCode}][${url || "unknownURL"} -> ${ip || "unknownIP"}] ~ ${logMsg}`,
	);
}

interface IAPISuccessProps extends IFullAPIData, IAPI200 {}
export function serveAPIResponse({ ip, url, res, result }: IAPISuccessProps): void {
	makeAPIResponse({ ip, url, res, statusCode: StatusCode.OK, msg: result, logMsg: "Response sent"});
}

interface IAPIErrorProps extends IFullAPIData, IAPI400 {}
export function throwAPIError({ ip, url, res, errors }: IAPIErrorProps): void {
	makeAPIResponse({
		ip,
        url,
		res,
		statusCode: StatusCode.BadRequest,
		msg: errors,
        logMsg: "Caught API error"
	});
}
