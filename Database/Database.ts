import type {
    ExecuteValues,
} from "../node_modules/mysql2/typings/mysql/index";

import {
	Connection,
	createConnection,
} from "mysql2";

const Structure: { [key: string]: string } = Object.freeze({
    Database: "DATABASE",
    Table: "TABLE"
});
