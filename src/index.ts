import "dotenv/config";
import { startTelegram } from "./services/telegram.js";

console.log("Starting bug-breeder-bot...");
startTelegram();
