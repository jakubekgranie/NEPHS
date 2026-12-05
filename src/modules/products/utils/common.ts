import type { IValidationRule } from "../../../shared/types/common.types";

import type { BaseTypes, IColumnTypeTemplate } from "../types/products.types";

export function generateColumnTypeValidationRules(
	Name: any,
	Category: any,
	Price: any,
	Amount: any,
	optional: boolean = false,
): IValidationRule[] {
	const errorList: IValidationRule[] = [];

	(
		[
			{
				column: { contents: Name, name: "Name" },
				expectedType: "string",
			},
			{
				column: { contents: Category, name: "Category" },
				expectedType: "string",
			},
			{
				column: { contents: Price, name: "Price" },
				expectedType: "number",
			},
			{
				column: { contents: Amount, name: "Amount" },
				expectedType: "number",
			},
		] as IColumnTypeTemplate[]
	).forEach(({ column: { contents, name }, expectedType }) => {
		const actualType: BaseTypes = typeof contents,
			isNotOfExpectedType: boolean = actualType !== expectedType;

		errorList.push({
			predicate: optional
				? typeof contents !== "undefined" && isNotOfExpectedType
				: isNotOfExpectedType,
			msg: `Expected "${name})}" to be of type "${expectedType}" (is of type "${actualType}")!`,
		});
	});

	return errorList;
}
