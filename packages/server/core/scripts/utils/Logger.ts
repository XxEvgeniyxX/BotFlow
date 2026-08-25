type LogLevels = "none" | "error" | "warn" | "info" | "debug"
const LogLevel = {
    NONE: "none",
    ERROR: "error",
    WARN: "warn",
    INFO: "info",
    DEBUG: "debug",
} as const

class Logger {
    private messageFormat: string
    private tzOffset: number
    private colors: any
    private _logLevel: LogLevels[]
    constructor() {
        this.messageFormat = "[%t] [%l] - [%m]";
        this.tzOffset = new Date().getTimezoneOffset() * 60000;
        this.colors = {
            dim: "\x1b[2m",
            warn: "\x1b[35m",
            info: "\x1b[37m",
            debug: "\x1b[36m",
            error: "\x1b[31m",
            end: "\x1b[0m",
        };
        this._logLevel = ["error", "warn", "info"]
    }
    warn(message: string) {
        this._log(LogLevel.WARN, message, this.colors.warn);
    }
    info(message: string) {
        this._log(LogLevel.INFO, message, this.colors.info);
    }
    debug(message: string) {
        this._log(LogLevel.DEBUG, message, this.colors.debug);
    }
    error(message: string) {
        this._log(LogLevel.ERROR, message, this.colors.error);
    }

    canSend(level: LogLevels) {
        return this._logLevel.includes(level)
    }
    private _log(level: LogLevels, message: string, color:string) {
        if (this.canSend(level)) {
            this.log(level, message, color);
        }
        else {
            return;
        }
    }
    private format(message: string, level: LogLevels) {
        return this.messageFormat
            .replace("%t", this.getDateTime())
            .replace("%l", level.toUpperCase())
            .replace("%m", message);
    }
    private log(level: LogLevels, message: string, color: string) {
        console.log(color + this.format(message, level) + this.colors.end);
    }
    private getDateTime() {
        return new Date(Date.now() - this.tzOffset).toISOString().slice(0, -1);
    }
}
export { Logger }