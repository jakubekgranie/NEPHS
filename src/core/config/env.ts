import { IEnvironmentConfiguration } from "../../shared/types/common.types";

export const env: IEnvironmentConfiguration = Object.freeze({
	port: 8080,
	errorCodes: {
		"MYSQL-0": "An unknown MySQL2 error has occurred.",
		"MYSQL-1":
			"executeReadQuery() has returned neither an error, nor the read data.",
	},
	FileSystem: {
		path: "src/modules/fileManipulation/preview",
	},
	connectionCredentials: {
		host: "localhost",
		user: "nephs",
		database: "school",
		password: "root",
		multipleStatements: false,
	},
	CRUDPath: "/database/school",
	defaultFetchHeaders: {
		"Content-type": "application/json;charset=UTF-8",
	},
});
