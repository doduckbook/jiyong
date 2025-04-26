const { EmbedBuilder } = require('discord.js');
const config = require('../../config.json');
const axios = require('axios');

module.exports = {
    name: '재생',
    aliases: ['p', 'play'],
    description: '유튜브에서 음악을 재생해요!',
    category: '음악',
    cooldown: 3,
    run: async (client, message, args) => {
        if (!message.guild.members.me.permissions.has("EmbedLinks")) {
            return message.channel.send("임베드 권한이 필요해요!");
        }

        const voiceChannel = message.member.voice.channel;
        if (!voiceChannel) {
            return message.reply({
                embeds: [{
                    description: '❌ 음성 채널에 먼저 참가해주세요!',
                    color: "#5c52da"
                }]
            });
        }

        if (!args[0]) {
            return message.reply({
                embeds: [{
                    description: '❓ 노래 제목이나 URL을 입력해주세요!',
                    color: "#5c52da"
                }]
            });
        }

        const string = args.join(' ');
        try {
            if (string.startsWith('http')) {
                const queue = await client.distube.play(voiceChannel, string, {
                    member: message.member,
                    textChannel: message.channel,
                    message
                });
                console.log(queue)
            } else {
                const searchResults = await searchYouTube(string);
                if (!searchResults || searchResults.length === 0) {
                    return message.reply({
                        embeds: [{
                            description: '❌ YouTube에서 검색 결과를 찾을 수 없습니다!',
                            color: "#5c52da"
                        }]
                    });
                }
        
                const url = `https://www.youtube.com/watch?v=${searchResults[0].id.videoId}`;
                await client.distube.play(voiceChannel, url, {
                    member: message.member,
                    textChannel: message.channel,
                    message
                }).catch(handleError);
                
                const queue = client.distube.getQueue(message);
                if (queue && queue.songs.length > 1) {
                    const embed = new EmbedBuilder()
                        .setTitle('🎵 대기열 추가됨')
                        .setDescription(`**[${queue.songs[queue.songs.length - 1].name}](${queue.songs[queue.songs.length - 1].url})**이(가) 대기열 **${queue.songs.length - 1}번째**에 추가되었습니다.`)
                        .setColor(0x00FF00);
                    message.channel.send({ embeds: [embed] }).catch(console.error);
                }
            }
        } catch (e) {
            return handleError(message, e);
        }
    }
};

async function searchYouTube(query) {
    try {
        const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
            params: {
                part: 'id',
                q: query,
                type: 'video',
                key: config.youtube.apiKey,
                maxResults: 1,
                fields : 'items(id)'
            }
        });
        return response.data.items;
    } catch (error) {
        console.error('YouTube API Error:', error);
        return null;
    }
}

function handleError(message, error) {
    let errorMessage = '❌ 오류가 발생했습니다!';

    if (error.message.includes('No results found')) {
        errorMessage = '❌ 해당 노래를 찾을 수 없습니다!';
    } else if (error.message.includes('Invalid URL')) {
        errorMessage = '❌ 유효하지 않은 URL입니다!';
    } else if (error.message.includes('Unsupported URL')) {
        errorMessage = '❌ 지원되지 않는 플랫폼입니다!';
    } else if (error.message.includes('Voice connection')) {
        errorMessage = '❌ 음성 채널에 연결할 수 없습니다!';
    }

    message.reply({
        embeds: [{
            description: errorMessage,
            color: 0xFF0000
        }]
    });
    console.error('.재생 에러:', error);
}