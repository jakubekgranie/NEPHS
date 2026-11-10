export const StatusCode: { [key: string]: number } = Object.freeze({
	OK: 200,
	BadRequest: 400,
})

export type StatusCode = (typeof StatusCode)[keyof typeof StatusCode];

export interface IAPI400 {
	errors: readonly string[];
}
export interface IAPI200 {
	result: Object;
}
