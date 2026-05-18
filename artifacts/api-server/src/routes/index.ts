import { Router, type IRouter } from "express";
import healthRouter from "./health";
import soccerRouter from "./soccer";

const router: IRouter = Router();

router.use(healthRouter);
router.use(soccerRouter);

export default router;
