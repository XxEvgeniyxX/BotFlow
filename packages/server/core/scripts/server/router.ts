import { Router } from "express";
import { accountController, botController, chainController, helpersController, parsedChannelController, promptController, schemeController, sourceChannelController, targetChannelController } from "@controllers/Controllers.js";
import type { RouterTypes } from "@botflow/shared/src/RouterTypes.js";

const router = Router();

router.head("/ping", (_,res) => {
  res.status(204).send()
})

router.get("/bots/names", (_, res) => {
  botController.getAllTitles(res);
});
router.get("/source_channels/all", (_, res) => {
  sourceChannelController.getAllTitles(res);
});
router.get("/target_channels/all", (_, res) => {
  targetChannelController.getAllTitles(res);
});
router.get("/prompts/all", (_, res) => {
  promptController.getAllTitles(res);
});
router.get("/schemes/all", (_, res) => {
  schemeController.getAllTitles(res);
});
router.get("/chains/all", (_, res) => {
  chainController.getAllTitles(res);
});
router.get("/accounts/all", (_, res) => {
  accountController.getAllTitles(res);
});
router.get("/parsed_channels/titles", (_, res) => {
  parsedChannelController.getAllTitles(res);
});
router.get("/bots/:id", (req: RouterTypes.QueryReq_Id, res) => {
  botController.getById(Number(req.params.id), res);
});
router.get("/fullbot/:id", (req: RouterTypes.QueryReq_Id, res) => {
  botController.getFullBotById(Number(req.params.id), res);
});
router.get("/source_channels/:id", (req: RouterTypes.QueryReq_Id, res) => {
  sourceChannelController.getById(Number(req.params.id), res);
});
router.get("/target_channels/:id", (req: RouterTypes.QueryReq_Id, res) => {
  targetChannelController.getById(Number(req.params.id), res);
});
router.get("/prompts/:id", (req: RouterTypes.QueryReq_Id, res) => {
  promptController.getById(Number(req.params.id), res);
});
router.get("/schemes/:id", (req: RouterTypes.QueryReq_Id, res) => {
  schemeController.getById(Number(req.params.id), res);
});
router.get("/chains/:id", (req: RouterTypes.QueryReq_Id, res) => {
  chainController.getById(Number(req.params.id), res);
});
router.get("/accounts/status/:id", (req: RouterTypes.QueryReq_Id, res) => {
  accountController.getAccountStatus(Number(req.params.id), res);
});
router.get("/telegram/channelInfo_updated", (req: RouterTypes.QueryReq_ChannelInfo, res) => {
    const props = {
      channelId: Number(req.query.channelId),
      botId: Number(req.query.botId)
    }
    helpersController.getUpdatedChannelProperties(
      props.channelId,
      props.botId,
      res,
    );
  },
);
router.get("/telegram/channelInfo_old/:id", (req: RouterTypes.QueryReq_Id, res) => {
    //res.setHeader('Cache-Control', 'max-age=300')
    helpersController.getOldChannelProperties(Number(req.params.id), res)
  },
);

router.patch("/bots", (req: RouterTypes.TRequest<RouterTypes.BotPatch>, res) => {
  const prop = req.body;
  botController.update(prop.id, prop, res);
});
router.patch("/schemes", (req: RouterTypes.TRequest<RouterTypes.SchemePatch>, res) => {
  const prop = req.body;
  schemeController.update(prop.id, prop, res);
});
router.patch("/chains", (req: RouterTypes.TRequest<RouterTypes.ChainPatch>, res) => {
  const prop = req.body;
  chainController.update(prop.id, prop, res);
});
router.patch("/source_channels", (req: RouterTypes.TRequest<RouterTypes.SourceChPatch>, res) => {
  const prop = req.body;
  sourceChannelController.update(prop.id, prop, res);
});
router.patch("/target_channels", (req: RouterTypes.TRequest<RouterTypes.TargetChPatch>, res) => {
  const prop = req.body;
  targetChannelController.update(prop.id, prop, res);
});
router.patch("/prompts", (req: RouterTypes.TRequest<RouterTypes.PromptPatch>, res) => {
  const prop = req.body;
  promptController.update(prop.id, prop, res);
});

router.post("/bots/auth_bot", (req: RouterTypes.TRequest<RouterTypes.AccountAuth>, res) =>
  accountController.accountAuth(
    req.body.accountData,
    req.body.reAuthorization,
    res,
  ),
);
router.post("/login_bot", (req: RouterTypes.TRequest<RouterTypes.AccountLogIn>, res) => {
  accountController.accountLogIn(req.body.apiId, res);
});
router.post("/logout_bot", (req: RouterTypes.TRequest<RouterTypes.AccountLogIn>, res) => {
  accountController.accountLogOut(req.body.apiId, res);
});
router.post("/source_channels", (req: RouterTypes.TRequest<RouterTypes.SourceChPost>, res) =>
  sourceChannelController.create([req.body], res),
);
router.post("/target_channels", (req: RouterTypes.TRequest<RouterTypes.TargetChPost>, res) =>
  targetChannelController.create([req.body], res),
);
router.post("/prompts", (req: RouterTypes.TRequest<RouterTypes.PromptPost>, res) =>
  promptController.create([req.body], res),
);
router.post("/schemes", (req: RouterTypes.TRequest<RouterTypes.SchemePost>, res) =>
  schemeController.create([req.body, req.body.botId], res),
);
router.post("/chains", (req: RouterTypes.TRequest<RouterTypes.ChainPost>, res) =>
  chainController.create([req.body, req.body.schemeId], res),
);

router.delete("/source_channels", (req: RouterTypes.TRequest<RouterTypes.IdOnly>, res) => {
  sourceChannelController.delete(req.body.id, res);
});
router.delete("/target_channels", (req: RouterTypes.TRequest<RouterTypes.IdOnly>, res) => {
  targetChannelController.delete(req.body.id, res);
});
router.delete("/prompts", (req: RouterTypes.TRequest<RouterTypes.IdOnly>, res) => {
  promptController.delete(req.body.id, res);
});
router.delete("/schemes", (req: RouterTypes.TRequest<RouterTypes.IdOnly>, res) => {
  schemeController.delete(req.body.id, res);
});
router.delete("/chains", (req: RouterTypes.TRequest<RouterTypes.IdOnly>, res) => {
  chainController.delete(req.body.id, res);
});
router.delete("/account", (req: RouterTypes.TRequest<RouterTypes.IdOnly>, res) => {
  accountController.deleteAccount(req.body.id, res);
});
router.delete("/parsedChannel", (req: RouterTypes.TRequest<RouterTypes.parsedChannelDelete>, res) => {
  parsedChannelController.deleteCustom(req.body.channelId, req.body.botId, res)
})

export default router;
