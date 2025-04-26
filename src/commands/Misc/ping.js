const discord = require('discord.js');
const config = require('../../config.json');
const timezone = require("moment-timezone");

module.exports = {
    name: "핑",
    aliases: ["ping"],
    description: "지용봇의 핑을 측정해요!",
    category: "기타",
    cooldown: 5,
    run: async (client, message, args) => {

        if (!message.guild.members.me.permissions.has("EmbedLinks")) return message.channel.send({
            content: "진짜.. 임베드 권한 안넣어주면 나 삐질꼬아.."
        });

        try{
            const m = await message.channel.send('||핑 측정중..||')
            const embed = new discord.EmbedBuilder()
                .addFields({ name : '👩‍💻 서버 핑', value: `_**${m.createdTimestamp - message.createdTimestamp}ms**_`, inline: true })
                .addFields({ name: '🤖 API 핑', value: `_**${client.ws.ping}ms**_`, inline: true })
                .setColor("#5c52da")
                .setFooter({ text: `${message.author.username} 상호작용 | 서버 시각 ${timezone.tz("Asia/seoul").format("HH:mma") + " "}`, iconURL: message.author.displayAvatarURL({ 
                        forceStatic: true 
                    }) 
                })

            setTimeout(function() { m.edit({ content: '-# 가끔 API 핑이 -1 일 수 있는 점 우리 VIP가 이해해줄꼬아..😶', embeds: [embed] }) }, 2000);
        } catch (e) {
            const embed = new discord.EmbedBuilder()
                .setDescription(`${e}`)
                .setColor("#5c52da")
            message.channel.send({ embeds: [embed] })
        }
    }
};
