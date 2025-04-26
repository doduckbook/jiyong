const { EmbedBuilder } = require('discord.js');
const moment = require('moment-timezone');
const { Distube } = require('distube');

module.exports = (client) => {
    const status = queue => `볼륨: \`${queue.volume}%\` | 반복: \`${queue.repeatMode ? (queue.repeatMode === 2 ? '전체 대기열' : '현재 노래') : '꺼짐'}\``;

    client.distube
        .on('playSong', (queue, song) => {
            const textChannel = queue.textChannel || (queue.msg && queue.msg.channel);
            if (!textChannel) return;

            const isYoutube = song.source === 'youtube';
            const thumbnailUrl = song.thumbnail;

            let platformIcon = '🎵';
            platformIcon = '<:music:1362777607619350840>';


            let additionalInfo = '';
            if (isYoutube && song.uploader) {
                additionalInfo = `채널: ${song.uploader.name || '불명'}`;
            }


            const currentTime = moment.tz("Asia/Seoul").format("HH:mm A");

            const embed = new EmbedBuilder()
                .setTitle(`${platformIcon} - 재생 중`)
                .setDescription(`**[${song.name}](${song.url})**`)
                .addFields(
                    { name: '👤 요청자', value: `${song.user}`, inline: true },
                    { name: '⏱️ 길이', value: `${song.formattedDuration}`, inline: true },
                    { name: '🎧 상태', value: status(queue), inline: false },
                    { name: '📌 정보', value: additionalInfo || '추가 정보 없음', inline: false }
                )
                .setThumbnail(thumbnailUrl)
                .setFooter({
                    text: `${song.user.username} 요청 | ${currentTime}`,
                    iconURL: song.user.displayAvatarURL({ forceStatic: true })
                })
                .setColor("Yellow");

            textChannel.send({ embeds: [embed] }).catch(console.error);
        })
        .on('addList', (queue, playlist) => {
            const textChannel = queue.textChannel || (queue.msg && queue.msg.channel);
            if (!textChannel) return;

            const embed = new EmbedBuilder()
                .setTitle('📑 재생목록 추가됨')
                .setDescription(`${playlist.name} - ${playlist.songs.length}곡 추가됨`)
                .addFields(
                    { name: '👤 요청자', value: `${playlist.user}`, inline: true }
                )
                .setColor(0xE2F3C3);

            textChannel.send({ embeds: [embed] });
        })
        .on('error', (channel, error) => {
            console.log('에러 종류:', typeof error);
            console.log('채널 종류:', typeof channel);

            if (error instanceof Error) {
                console.error('distube 에러:', error.message, error.stack);
            } else {
                console.error('distube 에러:', error);
            }

            if (channel && typeof channel.send === 'function') {
                const embed = new EmbedBuilder()
                    .setTitle('❌ 오류 발생')
                    .setDescription(`${error.toString().slice(0, 1974)}`)
                    .setColor(0xFF0000);

                channel.send({ embeds: [embed] }).catch(console.error);
            }
        })
        .on('empty', queue => {
            const textChannel = queue.textChannel || (queue.msg && queue.msg.channel);
            if (!textChannel) return;

            const embed = new EmbedBuilder()
                .setTitle('🔇 음성 채널 비어있음')
                .setDescription('음성 채널에 아무도 없어서 나갈게요!')
                .setColor(0xE2F3C3);

            textChannel.send({ embeds: [embed] });
        })
        .on('finish', queue => {
            const textChannel = queue.textChannel || (queue.msg && queue.msg.channel);
            if (!textChannel) return;

            const embed = new EmbedBuilder()
                .setTitle('✅ 재생 완료')
                .setDescription('대기열에 있는 모든 음악이 재생되어서 이제 나가볼게요!')
                .setColor(0xE2F3C3);

            queue.finishTriggered = true;

            textChannel.send({ embeds: [embed] }).catch(console.error);

            if (queue.voice) {
                queue.voice.leave();
            }
        })
        .on('disconnect', queue => {
            if (queue.finishTriggered) return;
            
            const textChannel = queue.textChannel || (queue.msg && queue.msg.channel);
            if (!textChannel) return;
            
            const embed = new EmbedBuilder()
                .setTitle('🔌 연결 해제됨')
                .setDescription('음성 채널에서 나갔어요!')
                .setColor(0xE2F3C3);

            textChannel.send({ embeds: [embed] }).catch(console.error);
        });
};