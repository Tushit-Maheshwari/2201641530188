import { Request, Response, NextFunction } from "express";
import { log } from "../logger";

export function loggerMiddleware(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - start;
    log("backend", "info", "request", `${req.method} ${req.url} - ${res.statusCode} in ${duration}ms`);
  });

  next();
}