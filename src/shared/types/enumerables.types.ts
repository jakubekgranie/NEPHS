export type EnumerableValues = number | string;
export type EnumerableBase<T extends EnumerableValues> = { [key: string]: T };
export type Enumerable<T extends EnumerableValues> = EnumerableBase<T>[string];