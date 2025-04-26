const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: '모드',
    aliases: ['repeat', 'loop'],
    description: '현재 반복 모드를 설정해요!',
    category: '음악',
    cooldown: 3,
    run: async (client, message, args) => {
        if (!message.member.voice.channel) {
            return message.reply({
                embeds: [{
                    description: '❌ 음성 채널에 먼저 참가해주세요!'
                }]
            });
        }
        
        const mode = client.distube.setRepeatMode(message);
        const modeText = mode 
            ? (mode === 2 ? '전체 대기열' : '현재 곡') 
            : '끄기';
        
        return message.channel.send(`반복 모드가 \`${modeText}\`(으)로 설정되었습니다.`);
    }
};