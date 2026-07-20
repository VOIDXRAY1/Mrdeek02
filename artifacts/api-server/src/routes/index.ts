import { Router, type IRouter } from "express";
import healthRouter from "./health";
import categoriesRouter from "./categories";
import menuItemsRouter from "./menu-items";
import offersRouter from "./offers";
import ordersRouter from "./orders";
import settingsRouter from "./settings";
import adminRouter from "./admin";
import uploadRouter from "./upload";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/categories", categoriesRouter);
router.use("/menu-items", menuItemsRouter);
router.use("/offers", offersRouter);
router.use("/orders", ordersRouter);
router.use("/settings", settingsRouter);
router.use("/admin", adminRouter);
router.use("/upload", uploadRouter);

export default router;
