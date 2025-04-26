const discord = require("discord.js");
const config = require("../config.json");

module.exports = async (client, message) => {

    client.settings.ensure(message.guildId, {
        prefix: config.prefix,
    });
    
    let prefix = client.settings.get(message.guildId, "prefix");

    let teag = new discord.EmbedBuilder()
        .setColor(config.color)
        .setDescription(`👋 | 이 서버에서 나를 부르려면 \`${prefix}\` <- 이걸 써야할꼬아.. \n그리고 나랑 대화하려면 "지용아" 하고 날 불러줘어..😶`)
    if (message.content === `<@!${client.user.id}>` || message.content === `<@${client.user.id}>`)

    return message.channel.send({ embeds: [teag] })
    
    if (!message.content.startsWith(prefix) || message.author.bot || message.channel.type === 'dm') return;

    const args = message.content.slice(prefix.length).trim().split(/ +/g);
    const cmda = args.shift().toLowerCase();
    let command = client.commands.get(cmda) || client.commands.find(cmd => cmd.aliases && cmd.aliases.includes(cmda));
    if (!command) return;

    if (!client.cooldowns.has(command.name)) {
        client.cooldowns.set(command.name, new discord.Collection());
    }

    let now = Date.now();
    let timeStamp = client.cooldowns.get(command.name) || new Collection();
    let cool = command.cooldown || 5;
    let userCool = timeStamp.get(message.author.id) || 0;
    let estimated = userCool + cool * 1000 - now;

    if (userCool && estimated > 0) {
        let cool = new discord.EmbedBuilder()
            .setDescription(`❌ ${command.name} 명령어를 사용하려면 ${( estimated / 1000 ).toFixed()}초는 기다려야할꼬아..`)
        return (await message.reply({ embeds: [cool] })
            .then(msg => { setTimeout(() => msg.delete().catch(() => null), estimated) })
        )
    }

    timeStamp.set(message.author.id, now);
    client.cooldowns.set(command.name, timeStamp);
    try {
        command.run(client, message, args)
    } catch (error) {
        client.logger.log(error, "error");
        message.reply({ content: `무언가 잘못된고야..😯` });
    } finally {
        client.logger.log(`> 아이디 : ${message.author.id} | 닉네임 : ${message.author.tag} | 사용커멘드 | ${command.name}`, "info");
    }
};
