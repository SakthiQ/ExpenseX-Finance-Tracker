import { Router, type IRouter } from "express";
import healthRouter from "./health";
import expensexRouter from "./expensex";

const router: IRouter = Router();

router.use(healthRouter);
router.use(expensexRouter);

export default router;
