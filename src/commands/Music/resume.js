const { EmbedBuilder } = require('discord.js');
const moment = require('moment-timezone');

module.exports = {
    name: '재개',
    aliases: ['다시재생', 'resume', 'ㄷㅅㅈㅅ', "ㅈㄱ", "res"],
    description: '음악 재생을 재개해요!',
    category: '음악',
    cooldown: 3,
    run: async (client, message, args) => {
        const voiceChannel = message.member.voice.channel;
        if (!voiceChannel) 
            return message.reply({
                embeds: [{
                    description: '❌ 음성 채널에 먼저 참가해주세요!',
                }]
            });

        const queue = client.distube.resume(message.guildId);
        if (!queue) 
            return message.reply({
                embeds: [{
                    description: '❌ 현재 재생 중인 음악이 없어요!',
                }]
            });

        
        message.reply({
            embeds: [{
                description: '<:resume:1363025104040362115> | 재생을 재개할게요!',
                footer: {
                    text: `${message.author.username} 요청 | ${moment.tz("Asia/Seoul").format("HH:mm A")}`,
                    iconURL: message.author.displayAvatarURL({ forceStatic: true })
                }
            }]
        });
    }
};