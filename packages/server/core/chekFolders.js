import fs from "fs";
import path from "path";

export const chekStructure = async () => {
  const dirname = process.cwd();
  const coreFolder = path.join(dirname, "core");
  const databaseFolder = path.join(dirname, "core", "database");
  const entitiesFolder = path.join(dirname, "core", "database", "entities");
  const downloadsFolder = path.join(dirname, "downloads")
  const mediaFolder = path.join(dirname, "downloads", "media")

  const files = {
   accountData: {path: path.join(dirname, "core", "database", "entities", "accountData.json"), defaultData: `{"accountData": []}`} ,
   bots: {path: path.join(dirname, "core", "database", "entities", "bots.json"), defaultData: `{"bots": []}`} ,
   chains: {path: path.join(dirname, "core", "database", "entities", "chains.json"), defaultData: `{"chains": []}`} ,
   parsedChannels: {path: path.join(dirname, "core", "database", "entities", "parsedChannels.json"), defaultData: `{"parsedChannels": []}`}, 
   prompts: {path: path.join(dirname, "core", "database", "entities", "prompts.json"), defaultData: `{"prompts": []}`} ,
   schemes: {path: path.join(dirname, "core", "database", "entities", "schemes.json"), defaultData: `{"schemes": []}`} ,
   sourceChannels: {path: path.join(dirname, "core", "database", "entities", "sourceChannels.json"), defaultData: `{"source_channels": []}`} ,
   targetChannels: {path: path.join(dirname, "core", "database", "entities", "targetChannels.json")  , defaultData: `{"target_channels": []}`}, 
  }


  fs.existsSync(coreFolder) || fs.mkdirSync(coreFolder);
  fs.existsSync(databaseFolder) || fs.mkdirSync(databaseFolder);
  fs.existsSync(entitiesFolder) || fs.mkdirSync(entitiesFolder);
  fs.existsSync(downloadsFolder) || fs.mkdirSync(downloadsFolder);
  fs.existsSync(mediaFolder) || fs.mkdirSync(mediaFolder);

  fs.existsSync(files.accountData.path) || fs.writeFileSync(files.accountData.path, files.accountData.defaultData);
  fs.existsSync(files.bots.path) || fs.writeFileSync(files.bots.path, files.bots.defaultData);
  fs.existsSync(files.chains.path) || fs.writeFileSync(files.chains.path, files.chains.defaultData);
  fs.existsSync(files.parsedChannels.path) || fs.writeFileSync(files.parsedChannels.path, files.parsedChannels.defaultData);
  fs.existsSync(files.prompts.path) || fs.writeFileSync(files.prompts.path, files.prompts.defaultData);
  fs.existsSync(files.schemes.path) || fs.writeFileSync(files.schemes.path, files.schemes.defaultData);
  fs.existsSync(files.sourceChannels.path) || fs.writeFileSync(files.sourceChannels.path, files.sourceChannels.defaultData);
  fs.existsSync(files.targetChannels.path) || fs.writeFileSync(files.targetChannels.path, files.targetChannels.defaultData);

};
