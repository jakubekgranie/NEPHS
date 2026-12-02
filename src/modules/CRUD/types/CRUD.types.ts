import type { Response } from "express";

import type { Enumerable } from "../../../shared/types/enumerables.types";

export interface IMakeFetchRequestProps {
    path: string,
    url: string,
    res: Response,
    ip?: string,
    method?: Enumerable<string>
}