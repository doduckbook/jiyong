const chalk = require("chalk");
const moment = require("moment");

module.exports = class Logger {
	static log (content, type = "info") {
		const date = `${moment().format("YYYY-MM-DD HH:mm:ss")}`;
		switch (type) {
		// Check the message type and then print him in the console
		case "info": {
			return console.log(`${chalk.hex('#1FAC64')(` ❯ 정보      ${chalk.hex('#1FAC64')(`[${date}]`)} `)} ${chalk.hex('#59a5e9')(content)}`);
		}
		case "warn": {
			return console.log(`${chalk.hex('#1FAC64')(` ❯ 경고     ${chalk.hex('#1FAC64')(`[${date}]`)} `)} ${chalk.hex('#ffd966')(content)}`);
		}
		case "error": {
			return console.log(`${chalk.hex('#1FAC64')(` ❯ 에러       ${chalk.hex('#1FAC64')(`[${date}]`)} `)} ${chalk.hex('#E06666')(content)}`);
		}
		case "cmd": {
			return console.log(`${chalk.hex('#1FAC64')(` ❯ 명령어    ${chalk.hex('#1FAC64')(`[${date}]`)} `)} ${chalk.hex('#1FAC64')(content)}`);
		}
		case "event": {
			return console.log(`${chalk.hex('#1FAC64')(` ❯ 이벤트    ${chalk.hex('#1FAC64')(`[${date}]`)} `)} ${chalk.hex('#1FAC64')(content)}`);
		}
		case "success": {
			return console.log(`${chalk.hex('#1FAC64')(` ❯ 성공      ${chalk.hex('#1FAC64')(`[${date}]`)} `)} ${chalk.hex('#1FAC64')(content)}`);
		}
		default: throw new TypeError(chalk.red("logger.js 의 유형과는 달라요.."));
		}
	}
};
