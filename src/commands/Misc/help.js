const { EmbedBuilder } = require('discord.js');
const moment = require('moment-timezone');
const config = require('../../config.json');

module.exports = {
    name: '도움말',
    aliases: ['help', 'h', '명령어'],
    description: '사용 가능한 모든 명령어를 보여줘요!',
    category: '기타',
    cooldown: 3,
    run: async (client, message, args) => {
        const prefix = "!";
        
        if (args[0]) {
            const command = client.commands.get(args[0].toLowerCase()) || 
                          client.commands.get(client.aliases.get(args[0].toLowerCase()));
            
            if (!command) {
                return message.reply({
                    embeds: [{
                        description: '❌ 해당 명령어를 찾을 수 없어요!',
                    }]
                });
            }

            const embed = new EmbedBuilder()
                .setTitle(`명령어: ${command.name}`)
                .addFields(
                    { name: '설명', value: command.description || '설명 없음', inline: false },
                    { name: '사용법', value: `${prefix}${command.name} ${command.usage || ''}`, inline: false },
                    { name: '별칭', value: command.aliases.length ? command.aliases.join(', ') : '없음', inline: true },
                    { name: '카테고리', value: command.category || '기타', inline: true },
                    { name: '쿨다운', value: `${command.cooldown || 3}초`, inline: true }
                )
                .setFooter({
                    text: `${message.author.username} 요청 | ${moment.tz("Asia/Seoul").format("HH:mm A")}`,
                    iconURL: message.author.displayAvatarURL({ forceStatic: true })
                })
                .setColor("#5c52da");

            return message.reply({ embeds: [embed] });
        }

        const categories = {};
        client.commands.forEach(cmd => {
            const category = cmd.category || '기타';
            if (!categories[category]) categories[category] = [];
            categories[category].push(cmd.name);
        });

        const embed = new EmbedBuilder()
            .setTitle('📜 명령어 목록')
            .setDescription(`접두사: \`${prefix}\`\n특정 명령어에 대한 자세한 정보는 \`${prefix}도움말 [명령어]\`를 입력해야 해요!`)
            .setFooter({
                text: `${message.author.username} 요청 | ${moment.tz("Asia/Seoul").format("HH:mm A")}`,
                iconURL: message.author.displayAvatarURL({ forceStatic: true })
            })
            .setColor("#5c52da");

        for (const [category, commands] of Object.entries(categories)) {
            embed.addFields({
                name: `${category}`,
                value: commands.map(cmd => `\`${cmd}\``).join(', '),
                inline: false
            });
        }

        message.reply({ embeds: [embed] });
    }
};