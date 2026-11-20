import express, { type Express, type Request, type Response } from "express";
import fs from "node:fs";

import {
	createConnection,
	type Connection,
	type ConnectionOptions,
} from "mysql2/promise";
import type {
	QueryError,
	RowDataPacket,
} from "./node_modules/mysql2/typings/mysql/index";

import {
	type IFunctionalAPIData,
	serveAPIResponse,
	throwAPIError,
} from "./API/API";
import type IError from "./Interfaces/IError";
import getCurrentTimeString from "./Utils/Time";

interface IConfiguration {
	port: number;
	errorCodes: { [key: string]: string };
	FileSystem: { path: string };
	connectionCredentials: ConnectionOptions;
	CRUDPath: string;
	defaultFetchHeaders: RequestInit["headers"];
}
const app: Express = express(),
	CONFIG: IConfiguration = Object.freeze({
		port: 8080,
		errorCodes: {
			"MYSQL-0": "An unknown MySQL2 error has occurred.",
			"MYSQL-1":
				"executeReadQuery() has returned neither an error, nor the read data.",
		},
		FileSystem: {
			path: "./FileSystem",
		},
		connectionCredentials: {
			host: "localhost",
			user: "dbconn",
			database: "school",
			password: "root",
			multipleStatements: false,
		},
		CRUDPath: "/database/school",
		defaultFetchHeaders: {
			"Content-type": "application/json;charset=UTF-8",
		},
	});

type ErrorList = readonly string[];
function getActiveErrors(errorList: IError[]): ErrorList {
	return Object.freeze(
		errorList
			.filter((error: IError) => error.predicate)
			.map((error: IError) => error.msg),
	);
}

app.get("/", ({ ip, url }: Request, res: Response): void =>
	serveAPIResponse({ ip, url, res, result: "Welcome on the homepage!" }),
);

// /uczen/:imie
app.get(
	"/pupil/:name",
	({ ip, url, params: { name } }: Request, res: Response): void =>
		serveAPIResponse({ ip, url, res, result: `Welcome, ${name}!` }),
);

// /produkt/:nazwa/:cena
app.get(
	"/products/check/:name/:price",
	({ ip, url, params }: Request, res: Response): void =>
		serveAPIResponse({ ip, url, res, result: params }),
);

// /oblicz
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

// /wiek/:wiek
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

// /szukaj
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

// /prostokat
app.get("/rectangle", ({ ip, url, query }: Request, res: Response): void => {
	const a: number = Number.parseFloat(query.a?.toString() || ""),
		b: number = Number.parseFloat(query.b?.toString() || ""),
		errors: ErrorList = getActiveErrors([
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

// /temperatura/:c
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

// /login
app.get(
	"/login",
	({ ip, url, query: { login, password } }: Request, res: Response): void => {
		const errors: ErrorList = getActiveErrors([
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

// /rabat/:cena/:procent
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

// /kalkulator/:a/:b/:operacja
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
			errors: ErrorList = getActiveErrors([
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

// /oceny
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

function parseMySQLError(
	{ code, fatal, message }: QueryError,
	index: number = 0,
): string {
	return `${index}: [${code}${fatal ? " (FATAL)" : ""}] ${message}`;
}

async function executeNonRetrievalQueries(
	connection: Connection,
	queries: ErrorList,
): Promise<ErrorList> {
	Object.freeze(queries);
	const errors: string[] = [];

	for (let i: number = 0; i < queries.length; i++) {
		try {
			await connection.query(queries[i]);
		} catch (err) {
			const castError: QueryError = err as QueryError;

			errors.push(parseMySQLError(castError, i));
			if (castError.fatal) break;
		}
	}

	return Object.freeze(errors);
}

interface IReadQueryResult {
	error?: string;
	data?: Object[];
}
async function executeReadQuery(
	connection: Connection,
	query: string,
): Promise<IReadQueryResult> {
	try {
		return {
			data: Object.values(
				(await connection.query(query)) as RowDataPacket[][],
			)[0] as Object[],
		};
	} catch (err) {
		return { error: parseMySQLError(err as QueryError) };
	}
}

async function getNewConnection(): Promise<Connection> {
	return await createConnection(CONFIG.connectionCredentials);
}

// CREATE
app.post(
	`${CONFIG.CRUDPath}/create`,
	express.json(),
	async ({ ip, url, method }: Request, res: Response): Promise<void> => {
		const connection: Connection = await getNewConnection(),
			errors = await executeNonRetrievalQueries(connection, [
				"DROP TABLE IF EXISTS Employees;",
				"CREATE TABLE Employees(id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY);",
			]);
		await connection.end();

		if (errors.length === 0)
			serveAPIResponse({
				ip,
				url,
				method,
				res,
				result: [],
			});
		else
			throwAPIError({
				ip,
				url,
				method,
				res,
				errors,
			});
	},
);
function throwMYSQL1Error({ ip, url, res }: IFunctionalAPIData): void {
	throwAPIError({ ip, url, res, errors: [CONFIG.errorCodes["MYSQL-1"]] });
}

function getFetchAddress(path: string): string {
	const { port, CRUDPath }: IConfiguration = CONFIG;
	return `http://127.0.0.1:${port}${CRUDPath}${path}/`;
}

async function getFetchErrors(
	response: globalThis.Response,
): Promise<ErrorList> {
	return Object.freeze(((await response.json()).errors as string[]) || []);
}

async function makeFetchRequest(
	path: string,
	method: string = "GET",
): Promise<void> {
	return new Promise<void>(async (resolve, reject): Promise<void> => {
		const { port, CRUDPath, defaultFetchHeaders }: IConfiguration = CONFIG;
		await fetch(`http://127.0.0.1:${port}${CRUDPath}${path}/`, {
			method,
			headers: defaultFetchHeaders,
		})
			.then(getFetchErrors)
			.then((errors: ErrorList): void =>
				errors.length > 0 ? reject(errors) : resolve(),
			)
			.catch((err: Error) => reject(err));
	});
}
app.get(
	`${CONFIG.CRUDPath}/create`,
	async ({ ip, url }: Request, res: Response): Promise<void> => {
		await makeFetchRequest("/create", "POST");
        let errors: ErrorList;
        
		try {
			errors = await fetch(getFetchAddress("/create"), {
				method: "POST",
				headers: CONFIG.defaultFetchHeaders,
			}).then(getFetchErrors);
		} catch (err) {
			console.log(err as Error);
			throwAPIError({
				ip,
				url,
				res,
				errors: err,
			});
			return;
		}

		if (errors.length > 0) throwAPIError({ ip, url, res, errors });
		else {
			const connection = await getNewConnection(),
				{ error, data }: IReadQueryResult = await executeReadQuery(
					connection,
					'SHOW TABLES LIKE "Employees";',
				);

			if (typeof error !== "undefined")
				throwAPIError({ ip, url, res, errors: [error] });
			else if (typeof data !== "undefined")
				serveAPIResponse({ ip, url, res, result: data });
			else throwMYSQL1Error({ ip, url, res });

			await connection.end();
		}
	},
);

// READ
app.get(
	`${CONFIG.CRUDPath}/read`,
	async ({ ip, url }: Request, res: Response): Promise<void> => {
		const connection = await getNewConnection(),
			{ data, error }: IReadQueryResult = await executeReadQuery(
				connection,
				"SELECT * FROM STUDENTS;",
			);

		if (typeof error !== "undefined")
			throwAPIError({ ip, url, res, errors: [error] });
		else if (typeof data !== "undefined")
			serveAPIResponse({ ip, url, res, result: data });
		else throwMYSQL1Error({ ip, url, res });

		await connection.end();
	},
);

// UPDATE
app.patch(
	`${CONFIG.CRUDPath}/update`,
	async ({ ip, url, method }: Request, res: Response): Promise<void> => {
		const connection: Connection = await getNewConnection(),
			masculineNames: readonly string[] = Object.freeze([
				"Marian",
				"Antoni",
				"Sławek",
			]),
			errors: readonly string[] = await executeNonRetrievalQueries(
				connection,
				[
					`UPDATE Students SET Name = "${masculineNames[Math.trunc(Math.random() * masculineNames.length)]}" WHERE Id = 1;`,
				],
			);

		if (errors.length > 0) throwAPIError({ ip, url, method, res, errors });
		else serveAPIResponse({ ip, url, method, res, result: [] });

		await connection.end();
	},
);

async function getStudentsTableContents(): Promise<IReadQueryResult> {
	let connection: Connection = await getNewConnection();
	const studentsContentsQuery: string = "SELECT * FROM Students;",
		contents: IReadQueryResult = await executeReadQuery(
			connection,
			studentsContentsQuery,
		);

	await connection.end();
	return contents;
}

function isReadQueryValid(
	url: string,
	res: Response,
	data?: Object[],
	error?: string,
	ip?: string,
): boolean {
	const dataIsNotSet: boolean = typeof data === "undefined";
	if (error) throwAPIError({ ip, url, res, errors: [error] });
	else if (dataIsNotSet) throwMYSQL1Error({ ip, url, res });

	return !error && !dataIsNotSet;
}
// UPDATE
app.get(
	`${CONFIG.CRUDPath}/update`,
	async ({ ip, url }: Request, res: Response): Promise<void> => {
		const { data, error }: IReadQueryResult =
			await getStudentsTableContents();

		if (!isReadQueryValid(url, res, data, error, ip)) return;

		const errors: ErrorList = await fetch(getFetchAddress("/update"), {
			method: "PATCH",
			headers: CONFIG.defaultFetchHeaders,
		}).then(getFetchErrors);

		if (errors.length > 0) throwAPIError({ ip, url, res, errors });
		else {
			const after: IReadQueryResult = await getStudentsTableContents();

			if (after.error)
				throwAPIError({ ip, url, res, errors: [after.error] });
			else if (after.data)
				serveAPIResponse({
					ip,
					url,
					res,
					result: {
						before: data,
						after: after.data,
					},
				});
			else throwMYSQL1Error({ ip, url, res });
		}
	},
);

// DELETE
app.delete(
	`${CONFIG.CRUDPath}/delete`,
	async ({ ip, url, method }: Request, res: Response) => {
		const connection = await getNewConnection(),
			errors: ErrorList = await executeNonRetrievalQueries(connection, [
				"DELETE FROM Students WHERE Id BETWEEN 2 AND 4;",
			]);

		if (errors.length > 0) throwAPIError({ ip, url, method, res, errors });
		else serveAPIResponse({ ip, url, method, res, result: [] });
	},
);
app.get(
	`${CONFIG.CRUDPath}/delete`,
	async ({ ip, url }: Request, res: Response): Promise<void> => {
		const { data, error } = await getStudentsTableContents();
		if (error) {
			throwAPIError({ ip, url, res, errors: [error] });
			return;
		} else if (!data) throwMYSQL1Error({ ip, url, res });

		const errors = await fetch(getFetchAddress("/delete"), {
			method: "DELETE",
			headers: CONFIG.defaultFetchHeaders,
		}).then(getFetchErrors);

		if (errors.length > 0) throwAPIError({ ip, url, res, errors });
		else {
			const after: IReadQueryResult = await getStudentsTableContents();

			if (after.error)
				throwAPIError({ ip, url, res, errors: [after.error] });
			else if (after.data)
				serveAPIResponse({
					ip,
					url,
					res,
					result: {
						before: data,
						after: after.data,
					},
				});
			else throwMYSQL1Error({ ip, url, res });
		}
	},
);

function throwFileSystemError(
	{ ip, url, res }: IFunctionalAPIData,
	{ code, message }: NodeJS.ErrnoException,
): void {
	throwAPIError({ ip, url, res, errors: [`[${code}$]: ${message}`] });
}

type FileSystemError = NodeJS.ErrnoException | null;
// /read/:file
app.get(
	"/read/:file",
	({ ip, url, params: { file } }: Request, res: Response): void => {
		const {
			FileSystem: { path },
		}: IConfiguration = CONFIG;
		fs.readFile(
			`${path}/${file}`,
			{ encoding: "utf-8" },
			(err: FileSystemError, data) => {
				if (err) throwFileSystemError({ ip, url, res }, err);
				else
					serveAPIResponse({
						ip,
						url,
						res,
						result: data.length > 0 ? data : null,
					});
			},
		);
	},
);

app.get(
	"/save/:file/:msg",
	(
		{ ip, url, params: { file, msg }, query: { forceSave } }: Request,
		res: Response,
	): void => {
		const {
			FileSystem: { path },
		}: IConfiguration = CONFIG;
		let code: number = NaN,
			hasFailed: boolean = false;
		file = `${path}/${file}`;

		const writeToFile: () => void = () =>
				fs.writeFile(
					file,
					msg.toString(),
					"utf-8",
					(err: FileSystemError): void => {
						if (err) {
							throwFileSystemError({ ip, url, res }, err);
							hasFailed = true;
						}
					},
				),
			fileDoesntExist = !fs.existsSync(file),
			shouldOverwrite: boolean =
				!fileDoesntExist && forceSave?.toString() === "true";

		if (fileDoesntExist || shouldOverwrite) {
			if (fileDoesntExist) code = 1;
			else if (shouldOverwrite) code = -1;

			writeToFile();
			if (hasFailed) return;
		} else code = 0;

		serveAPIResponse({ ip, url, res, result: code });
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

	console.log(`\n${"==== JNAMYSLAK-NODE.JS_API ".padEnd(max, "=")}`);
	logLines.forEach((line: string): void => console.log(line));
});
