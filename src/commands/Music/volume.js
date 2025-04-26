const { EmbedBuilder } = require('discord.js');
const moment = require('moment-timezone');

module.exports = {
    name: '볼륨',
    aliases: ['volume', 'vol', '소리'],
    description: '음악 볼륨을 조절해요! \n -# (0-100)',
    category: '음악',
    cooldown: 3,
    run: async (client, message, args) => {
        const voiceChannel = message.member.voice.channel;
        if (!voiceChannel) 
            return message.reply({
                embeds: [{
                    description: '❌ 음성 채널에 먼저 참가해주세요!',
                    color: client.config.color
                }]
            });

        const queue = client.distube.getQueue(message.guildId);
        if (!queue) 
            return message.reply({
                embeds: [{
                    description: '❌ 현재 재생 중인 음악이 없어요!',
                    color: client.config.color
                }]
            });

        const volume = parseInt(args[0]);
        if (isNaN(volume)) 
            return message.reply({
                embeds: [{
                    description: `<:volume:1363040188086882386> | 현재 볼륨: **${queue.volume}%**\n사용법: \`${client.config.prefix}볼륨 [1-100]\``,
                }]
            });

        if (volume < 0 || volume > 100) 
            return message.reply({
                embeds: [{
                    description: '❌ 볼륨은 0에서 100 사이 값이어야 해요!',
                }]
            });

        queue.setVolume(volume);
        message.reply({
            embeds: [{
                description: `🔊 볼륨이 **${volume}%**로 설정되었어요!`,
                footer: {
                    text: `${message.author.username} 요청 | ${moment.tz("Asia/Seoul").format("HH:mm A")}`,
                    iconURL: message.author.displayAvatarURL({ forceStatic: true })
                }
            }]
        });
    }
};