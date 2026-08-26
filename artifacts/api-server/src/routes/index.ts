import { Router, type IRouter } from "express";
import healthRouter from "./health";
import preordersRouter from "./preorders";
import adminRouter from "./admin";
import ordersRouter from "./orders";

const router: IRouter = Router();

router.use(healthRouter);
router.use(preordersRouter);
router.use(ordersRouter);
router.use(adminRouter);

export default router;
