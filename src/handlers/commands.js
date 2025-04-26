const fs = require("fs");

module.exports = (client) => {

    let folders = fs.readdirSync("src/commands/");
    
    folders.forEach((dir) => {
        const commandFiles = fs.readdirSync(`src/commands/${dir}/`).filter((file) => file.endsWith(".js"));
        for (const file of commandFiles) {
            const command = require(`../commands/${dir}/${file}`);
            if (command.name) {
                client.commands.set(command.name, command);
                client.logger.log(`> ➕ • 명령어 ${command.name} (이)가 ${command.category} 카테고리에서 로딩 됨.`, "cmd")
            } else {
                client.logger.log(`${file} - ❌  -> missing a help.name, or help.name is not a string.`, "warn");
                continue;
            }
            client.commands.set(command.name, command);
        }
    });
    client.logger.log(`> ✅ • Loaded Successfully [COMMAND]`, "success");
};
