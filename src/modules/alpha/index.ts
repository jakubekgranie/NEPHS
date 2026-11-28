import { serveAPIResponse, throwAPIError } from "../../core/API/API";
import { type ErrorList, type IAppModule, HTTPMethods } from "../../shared/types/common.types";
import getActiveErrors from "./utils/errorParsing";
import type { Enumerable } from "../../shared/types/enumerables.types";

export const alpha: IAppModule = {
	id: 0,
	name: "Alpha",
	routeSet: Object.freeze([
		{
			path: "/",
            method: HTTPMethods.GET,
			executable: ({ ip, url }, res) =>
				serveAPIResponse({
					ip,
					url,
					res,
					result: "Welcome on the homepage!",
				}),
		},
		{
			// /uczen/:imie
			path: "/pupil/:name",
            method: HTTPMethods.GET,
			executable: ({ ip, url, params: { name } }, res) =>
				serveAPIResponse({ ip, url, res, result: `Welcome, ${name}!` }),
		},
		{
			// /produkt/:nazwa/:cena
			path: "/products/check/:name/:price",
			executable: ({ ip, url, params }, res) =>
				serveAPIResponse({ ip, url, res, result: params }),
		},
		{
			// /oblicz
			path: "/products/sort",
			executable: ({ ip, url, query: { reverse } }, res) => {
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

				if (reverse) products.reverse();

				serveAPIResponse({ ip, url, res, result: products });
			},
		},
		{
			// /wiek/:wiek
			path: "/age/:age",
			executable: ({ ip, url, params }, res) => {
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
			},
		},
		{
			// /szukaj
			path: "/search",
			executable: ({ ip, url, query: { q } }, res) =>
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
		},
		{
			// /prostokat
			path: "/rectangle",
			executable: ({ ip, url, query }, res) => {
				const a: number = Number.parseFloat(query.a?.toString() || ""),
					b: number = Number.parseFloat(query.b?.toString() || ""),
					errors: ErrorList = getActiveErrors([
						{
							predicate: isNaN(a),
							msg: "Parameter 'a' is not a number!",
						},
						{
							predicate: isNaN(b),
							msg: "Parameter 'b' is not a number!",
						},
					]);

				if (errors.length !== 0)
					throwAPIError({ ip, url, res, errors });
				else serveAPIResponse({ ip, url, res, result: a * b });
			},
		},
		{
			// /temperatura/:c
			path: "/temperature",
			executable: ({ ip, url, query: { temp } }, res) => {
				const celsius: number = Number.parseFloat(
					temp?.toString() || "",
				);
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
		},
		{
			// /login
			path: "/login",
			executable: ({ ip, url, query: { login, password } }, res) => {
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
		},
		{
			// /rabat/:cena/:procent
			path: "/discount/:price/:discount",
			executable: ({ ip, url, params }, res) => {
				const price: number = Number.parseFloat(
					params.price.toString(),
				);
				serveAPIResponse({
					ip,
					url,
					res,
					result: {
						base: price.toPrecision(2),
						discounted:
							price *
							(1 -
								Number.parseFloat(params.discount.toString()) /
									100),
					},
				});
			},
		},
		{
			// /kalkulator/:a/:b/:operacja
			path: "/kalkulator/:a/:b/:operacja",
			executable: ({ ip, url, params }, res) => {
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
							msg: `Parameter 'a' is not a number!`,
						},
						{
							predicate: isNaN(b),
							msg: `Parameter 'b' is not a number!`,
						},
						{
							predicate:
								operacja === "divide" && (a === 0 || b === 0),
							msg: `Cannot divide by zero!`,
						},
					]);

				if (errors.length !== 0)
					throwAPIError({ ip, url, res, errors });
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
		},
		{
			// /oceny
			path: "/oceny",
			executable: ({ ip, url, query }, res) => {
				const min: number = Number.parseInt(
					query.min?.toString() || "",
				);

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
					students.forEach(
						(student: IStudent) => (markSum += student.mark),
					);

					serveAPIResponse({
						ip,
						url,
						res,
						result:
							students.length > 0
								? {
										students: students,
										count: length,
										average: (markSum / length).toPrecision(
											2,
										),
									}
								: "No students match the criteria.",
					});
				}
			},
		},
	]),
};
