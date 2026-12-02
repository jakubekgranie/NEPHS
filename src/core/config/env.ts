import { products } from "../../modules/products";
import { IEnvironmentConfiguration } from "../../shared/types/common.types";

export const env: IEnvironmentConfiguration = Object.freeze({
	port: 8080,
	shared: {
		connectionCredentials: {
			host: "localhost",
			multipleStatements: false,
		},
		errorCodes: {
			"MYSQL-0": "An unknown MySQL2 error has occurred.",
			"MYSQL-1":
				"executeReadQuery() has returned neither an error, nor the read data.",
		},
		defaultFetchHeaders: {
			"Content-type": "application/json;charset=UTF-8",
		},
	},
	fileManipulation: {
		storage: "src/modules/fileManipulation/preview/",
	},
	CRUD: {
		databaseCredentials: {
            database: "school",
            user: "nephs-CRUD",
            password: "root"
        },
		path: "/database/school",
	},
	products: {
		databaseCredentials: {
            database: "Shop",
            user: "nephs-products",
            password: "root"
        },
		path: "/database/shop",
	},
});
