const discord = require('discord.js');
const config = require('../../config.json');
const timezone = require("moment-timezone");
const moment = require("moment");
require("moment-duration-format");
const ms = require("ms");
const os = require("node:os");
const packageJson = require("../../../package.json");

module.exports = {

    name: "정보",
    aliases: ["info"],
    description: "지용봇의 정보를 보여줘요!",
    category: "기타",
    cooldown: 5,
    run: async (client, message, args) => {

        if (!message.guild.members.me.permissions.has("EmbedLinks")) return message.channel.send({
            content: "진짜.. 임베드 권한 안넣어주면 나 삐질꼬아.."
        });

        try {
            const duration = moment.duration(client.uptime).format("**D [D], H [H], m [M], s [S]**");

            const embed = new discord.EmbedBuilder()
                .setTitle(`⚙ • 시스템 정보`)
                .setThumbnail(client.user.displayAvatarURL())
                .setColor("#5c52da")
                .setDescription(`
\`\`\`asciidoc
• Platform - Arch     :: ${process.platform} - ${process.arch}
• Bot Uptime          :: ${duration}
• Memory Usage        :: ${formatBytes(process.memoryUsage.rss())}
• Process Uptime      :: ${ms(Math.round(process.uptime() * 1000), { long: true })}
• OS Uptime           :: ${ms(os.uptime() ?? 0, { long: true })}
• Node.js version     :: ${process.version}
• Discord.js version  :: v${discord.version}
• Bot Version         :: v${packageJson.version}
\`\`\`
            `)
                .setFooter({ text: `${message.author.username} 상호작용 | 서버 시각 ${timezone.tz("Asia/seoul").format("HH:mma") + " "}`, iconURL: message.author.displayAvatarURL({ 
                        forceStatic: true 
                    }) 
                })
            message.channel.send({ embeds: [embed] })
        } catch (e) {
            const embed = new discord.EmbedBuilder()
                .setDescription(`${e}`)
                .setColor("#5c52da")
            message.channel.send({ embeds: [embed] })
        }
    }
};

function formatBytes(bytes) {
    if (bytes === 0) return "0 Bytes";
    const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${parseFloat((bytes / Math.pow(1024, i)).toFixed(2))} ${sizes[i]}`;
};
