const { EmbedBuilder } = require('discord.js');
const moment = require('moment-timezone');

module.exports = {
    name: '일시정지',
    aliases: ['정지', 'pause', '멈춰'],
    description: '음악 재생을 멈춰요!',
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

        const queue = client.distube.getQueue(message.guildId);
        if (!queue) 
            return message.reply({
                embeds: [{
                    description: '❌ 현재 재생 중인 음악이 없어요!',
                }]
            });
        
        const pause = client.distube.pause(message.guildId);
        if(pause) {
            message.reply({
                embeds: [{
                    description: '<:pause:1363024775353598052> | 음악이 일시정지 되었어요!',
                    footer: {
                        text: `${message.author.username} 요청 | ${moment.tz("Asia/Seoul").format("HH:mm A")}`,
                        iconURL: message.author.displayAvatarURL({ forceStatic: true })
                    },
                }]
            });
        }
    }
};