import express, { type Express, type Request, type Response } from "express";
import {
	createConnection,
	type Connection,
	type ConnectionOptions,
} from "mysql2/promise";
import type {
	QueryError,
	QueryResult,
	RowDataPacket,
} from "./node_modules/mysql2/typings/mysql/index";

import { serveAPIResponse, throwAPIError } from "./API/API";
import type IError from "./Interfaces/IError";
import getCurrentTimeString from "./Utils/Time";

interface IConfiguration {
	port: number;
	errorCodes: { [key: string]: string };
	connectionCredentials: ConnectionOptions;
}
const app: Express = express(),
	CONFIG: IConfiguration = Object.freeze({
		port: 8080,
		errorCodes: {
			"MYSQL-0": "An unknown MySQL2 error has occurred.",
			"MYSQL-1":
				"executeReadQuery() has not returned neither an error, nor the read data.",
		},
		connectionCredentials: {
			host: "localhost",
			user: "dbconn",
			database: "school",
			password: "root",
			multipleStatements: false,
		},
	});

function getActiveErrors(errorList: IError[]): readonly string[] {
	return Object.freeze(
		errorList
			.filter((error: IError) => error.predicate)
			.map((error: IError) => error.msg),
	);
}

app.get("/", ({ ip, url }: Request, res: Response): void =>
	serveAPIResponse({ ip, url, res, result: "Welcome on the homepage!" }),
);

app.get(
	"/pupil/:name",
	({ ip, url, params: { name } }: Request, res: Response): void =>
		serveAPIResponse({ ip, url, res, result: `Welcome, ${name}!` }),
);

app.get(
	"/products/check/:name/:price",
	({ ip, url, params }: Request, res: Response): void =>
		serveAPIResponse({ ip, url, res, result: params }),
);

app.get(
	"/products/sort",
	({ ip, url, query: { reverse } }: Request, res: Response): void => {
		interface IProduct {
			name: string;
			price: number;
		}

		const products: IProduct[] = [
				{
					name: "Paper",
					price: 12,
				},
				{
					name: "Pen",
					price: 2,
				},
				{
					name: "Apple",
					price: 4,
				},
				{
					name: "Shelf",
					price: 100,
				},
				{
					name: "Bleach",
					price: 12,
				},
			],
			{ length } = products;

		for (let i: number = 0; i < length - 1; i++)
			for (let j: number = 1 + i; j < length; j++)
				if (products[j - 1].price > products[j].price) {
					const temp: IProduct = products[j];
					products[j] = products[j - 1];
					products[j - 1] = temp;
				}

		reverse?.toString() && products.reverse();

		serveAPIResponse({ ip, url, res, result: products });
	},
);

app.get("/calculate", ({ ip, url, query }: Request, res: Response): void => {
	const a: number = Number.parseFloat(query.a?.toString() || ""),
		b: number = Number.parseFloat(query.b?.toString() || ""),
		errors: readonly string[] = getActiveErrors([
			{
				predicate: isNaN(a),
				msg: "Parameter \'a\' is not a number!",
			},
			{
				predicate: isNaN(b),
				msg: "Parameter \'b\' is not a number!",
			},
		]);

	if (errors.length !== 0) throwAPIError({ ip, url, res, errors });
	else
		serveAPIResponse({
			ip,
			url,
			res,
			result:
				Number.parseFloat(a.toString()) +
				Number.parseFloat(b.toString()),
		});
});

app.get("/age/:age", ({ ip, url, params }: Request, res: Response): void => {
	const age: number = Number.parseInt(params.age.toString());
	if (isNaN(age))
		throwAPIError({
			ip,
			url,
			res,
			errors: ["The age parameter is not a number!"],
		});
	else
		serveAPIResponse({
			ip,
			url,
			res,
			result: age < 18 ? "Juvenile" : "Adult",
		});
});

app.get("/search", ({ ip, url, query: { q } }: Request, res: Response): void =>
	serveAPIResponse({
		ip,
		url,
		res,
		result: `${
			["laptop", "jabłko", "ogórek"].filter(
				(product: string): boolean =>
					product === q?.toString().toLocaleLowerCase(),
			).length === 0
				? "NOT"
				: ""
		} FOUND`,
	}),
);

app.get("/rect", ({ ip, url, query }: Request, res: Response): void => {
	const a: number = Number.parseFloat(query.a?.toString() || ""),
		b: number = Number.parseFloat(query.b?.toString() || ""),
		errors: readonly string[] = getActiveErrors([
			{
				predicate: isNaN(a),
				msg: "Parameter \'a\' is not a number!",
			},
			{
				predicate: isNaN(b),
				msg: "Parameter \'b\' is not a number!",
			},
		]);

	if (errors.length !== 0) throwAPIError({ ip, url, res, errors });
	else serveAPIResponse({ ip, url, res, result: a * b });
});

app.get(
	"/temperature",
	({ ip, url, query: { temp } }: Request, res: Response): void => {
		const celsius: number = Number.parseFloat(temp?.toString() || "");
		if (isNaN(celsius))
			throwAPIError({
				ip,
				url,
				res,
				errors: ["Parameter 'temp' is not a number!"],
			});
		else
			serveAPIResponse({
				ip,
				url,
				res,
				result: `${(celsius * 9) / 5 + 32} Fahrenheit`,
			});
	},
);

app.get(
	"/login",
	({ ip, url, query: { login, password } }: Request, res: Response): void => {
		const errors: readonly string[] = getActiveErrors([
			{
				predicate: typeof login === "undefined",
				msg: "Login is required!",
			},
			{
				predicate: typeof password === "undefined",
				msg: "Password is required!",
			},
		]);

		if (errors.length === 0)
			throwAPIError({ ip, url, res, errors: errors });
		else
			serveAPIResponse({
				ip,
				url,
				res,
				result:
					login === "admin" && password === "1234"
						? "Zalogowano pomyślnie"
						: "Błędny login lub hasło",
			});
	},
);

app.get(
	"/discount/:price/:discount",
	({ ip, url, params }: Request, res: Response): void => {
		const price: number = Number.parseFloat(params.price.toString());
		serveAPIResponse({
			ip,
			url,
			res,
			result: {
				base: price.toPrecision(2),
				discounted:
					price *
					(1 - Number.parseFloat(params.discount.toString()) / 100),
			},
		});
	},
);

app.get(
	"/kalkulator/:a/:b/:operacja",
	({ ip, url, params }: Request, res: Response): void => {
		const { operacja } = params,
			opTypes: [string, string, string, string] = [
				"add",
				"substract",
				"multiply",
				"divide",
			],
			a = Number.parseFloat(params.a.toString()),
			b = Number.parseFloat(params.b.toString()),
			errors: readonly string[] = getActiveErrors([
				{
					predicate: !opTypes.includes(operacja.toString()),
					msg: `Unimplemented operation request (${operacja})!`,
				},
				{
					predicate: isNaN(a),
					msg: `Parameter \'a\' is not a number!`,
				},
				{
					predicate: isNaN(b),
					msg: `Parameter \'b\' is not a number!`,
				},
				{
					predicate: operacja === "divide" && (a === 0 || b === 0),
					msg: `Cannot divide by zero!`,
				},
			]);

		if (errors.length !== 0) throwAPIError({ ip, url, res, errors });
		else {
			let result: number;
			switch (operacja) {
				case "add":
					result = a + b;
					break;
				case "substract":
					result = a - b;
					break;
				case "divide":
					result = a / b;
					break;
				case "multiply":
					result = a * b;
					break;
				default:
					throwAPIError({
						ip,
						url,
						res,
						errors: ["Unexcepted operator error!"],
					});
					return;
			}

			serveAPIResponse({ ip, url, res, result });
		}
	},
);

app.get("/oceny", ({ ip, url, query }: Request, res: Response): void => {
	const min: number = Number.parseInt(query.min?.toString() || "");

	if (isNaN(min))
		throwAPIError({
			ip,
			url,
			res,
			errors: ["Parameter 'min' is required!"],
		});
	else if (min <= 0)
		throwAPIError({
			ip,
			url,
			res,
			errors: ["The minimum must be a positive number!"],
		});
	else {
		interface IStudent {
			name: string;
			surname: string;
			mark: number;
		}
		const students: readonly IStudent[] = Object.freeze(
				[
					{
						name: "Tomasz",
						surname: "Bydłosz",
						mark: 4,
					},
					{
						name: "Katarzyna",
						surname: "Gocyła",
						mark: 5,
					},
					{
						name: "Liliana",
						surname: "Dachowiec",
						mark: 5,
					},
					{
						name: "Otylia",
						surname: "Parcheta",
						mark: 3,
					},
					{
						name: "Kareliusz",
						surname: "Domagała",
						mark: 3,
					},
					{
						name: "Antoni",
						surname: "Kowalski",
						mark: 1,
					},
				].filter(({ mark }: IStudent) => mark >= min),
			),
			{ length } = students;

		let markSum = 0;
		students.forEach((student: IStudent) => (markSum += student.mark));

		serveAPIResponse({
			ip,
			url,
			res,
			result:
				students.length > 0
					? {
							students: students,
							count: length,
							average: (markSum / length).toPrecision(2),
						}
					: "No students match the criteria.",
		});
	}
});

function parseError(
	{ code, fatal, message }: QueryError,
	index: number = 0,
): string {
	return `${index}: [${code}${fatal ? " (FATAL)" : ""}] ${message}`;
}

async function executeNonRetrievalQueries(
	connection: Connection,
	queries: readonly string[],
): Promise<string[]> {
	const errors: string[] = [];

	for (let i: number = 0; i < queries.length; i++) {
		try {
			await connection.query(queries[i]);
		} catch (err) {
			const castError: QueryError = err as QueryError;

			errors.push(parseError(castError, i));
			if (castError.fatal) break;
		}
	}

	return errors;
}

interface IReadQueryResult {
	error?: string;
	data?: string;
}
async function executeReadQuery(
	connection: Connection,
	query: string,
): Promise<IReadQueryResult> {
	try {
		return {
			data: Object.values(
				((await connection.query(query)) as RowDataPacket[])[0],
			)[0],
		};
	} catch (err) {
		return { error: parseError(err as QueryError) };
	}
}

app.get(
	"/database/school/create",
	async ({ ip, url }: Request, res: Response): Promise<void> => {
		const { connectionCredentials }: IConfiguration = CONFIG;
		let connection: Connection = await createConnection(
			connectionCredentials,
		);

		let errors: string[] = await executeNonRetrievalQueries(
			connection,
			Object.freeze([
				"DROP TABLE IF EXISTS Employees;",
				"CREATE TABLE Employees(id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY);",
			]),
		);

		if (errors.length > 0) {
			throwAPIError({ ip, url, res, errors });
			connection.end();
		} else {
			const { error, data }: IReadQueryResult = await executeReadQuery(
				connection,
				'SHOW TABLES LIKE "Employees";',
			);

			if (typeof error !== "undefined")
				throwAPIError({ ip, url, res, errors: [error] });
			else if (typeof data !== "undefined")
				serveAPIResponse({ ip, url, res, result: data });
			else
				throwAPIError({
					ip,
					url,
					res,
					errors: [CONFIG.errorCodes["MYSQL-1"]],
				});

			connection.end();
		}
	},
);

app.listen(CONFIG.port, (): void => {
	const logLines: readonly string[] = Object.freeze([
		`Server is running @ http://localhost:${CONFIG.port}`,
		getCurrentTimeString(),
		"",
		"Server logs:",
	]);

	let max: number = 0;
	logLines.forEach(({ length }: string): void => {
		if (length > max) max = length;
	});

	console.log(`\n${"==== JNAMYSLAK-ANGULAR ".padEnd(max, "=")}`);
	logLines.forEach((line: string): void => console.log(line));
});
