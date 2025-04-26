const { EmbedBuilder } = require('discord.js');
const moment = require('moment-timezone');

module.exports = {
    name: '대기열',
    aliases: ['queue', 'q', '큐'],
    description: '현재 재생 대기열을 보여줘요!',
    category: '음악',
    cooldown: 3,
    run: async (client, message, args) => {
        const queue = client.distube.getQueue(message.guildId);
        if (!queue) 
            return message.reply({
                embeds: [{
                    description: '❌ 현재 재생 중인 음악이 없어요!',
                }]
            });

        const q = queue.songs.map((song, i) => {
            return `${i === 0 ? '**현재 재생 중:**' : `**${i}.**`} [${song.name}](${song.url}) - \`${song.formattedDuration}\` - ${song.user}`;
        }).join('\n');

        const embed = new EmbedBuilder()
            .setTitle(`<:music:1362777607619350840> | 『${message.guild.name}』의 음악 대기열`)
            .setDescription(q.length > 4096 ? q.slice(0, 4093) + '...' : q)
            .setFooter({
                text: `${message.author.username} 요청 | ${moment.tz("Asia/Seoul").format("HH:mm A")}`,
                iconURL: message.author.displayAvatarURL({ forceStatic: true })
            })
            .setColor("#52ffd4");

        message.reply({ embeds: [embed] });
    }
};