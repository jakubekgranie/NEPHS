import { env } from "../../../core/config/env";
import { IEnvironmentConfiguration } from "../../../shared/types/common.types";

import { IMakeFetchRequestProps } from "../types/CRUD.types";
import { makeFetchRequest } from "./databaseConnection";

const { CRUD }: IEnvironmentConfiguration = env;

export default async function makeCRUDFetchRequest({
	path,
	url,
	res,
	ip,
	method,
}: IMakeFetchRequestProps): Promise<void> {
	await makeFetchRequest({
		path: `${CRUD.path}${path}`,
		url,
		res,
		ip,
		method,
	});
}
