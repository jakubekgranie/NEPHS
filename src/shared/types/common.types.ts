import type { Response } from "express";

export interface IFunctionalAPIData {
    ip: string | undefined;
    url: string;
    res: Response;
}
