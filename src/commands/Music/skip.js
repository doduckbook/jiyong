const { EmbedBuilder } = require('discord.js');
const moment = require('moment-timezone');

module.exports = {
    name: '스킵',
    aliases: ['skip', 's', '건너뛰기'],
    description: '현재 재생 중인 노래를 건너뛰어요!',
    category: '음악',
    cooldown: 2,
    run: async (client, message, args) => {
        const voiceChannel = message.member.voice.channel;
        if (!voiceChannel)
            return message.reply({
                embeds: [{
                    description: '❌ 음성 채널에 먼저 참가해주세요!',
                    color: "#5c52da"
                }]
            });

        const queue = client.distube.getQueue(message.guildId);
        if (!queue)
            return message.reply({
                embeds: [{
                    description: '❌ 현재 재생 중인 음악이 없어요!',
                }]
            });

        try {
            await queue.skip();
            message.reply({
                embeds: [{
                    description: '<:skip:1363030376691400786> | 현재 노래를 건너뛰었어요!',
                    footer: {
                        text: `${message.author.username} 요청 | ${moment.tz("Asia/Seoul").format("HH:mm A")}`,
                        iconURL: message.author.displayAvatarURL({ forceStatic: true })
                    }
                }]
            });
        } catch (e) {
            message.reply({
                embeds: [{
                    description: '❌ 대기열에 다음 곡이 없어요!',
                }]
            });
        }
    }
};