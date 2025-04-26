const { EmbedBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder, AttachmentBuilder } = require('discord.js');

module.exports = {
    name: '빅뱅',
    aliases: ['bigbang', 'bb'],
    description: '빅뱅의 정보를 보여줘요!',
    category: '유틸리티',
    cooldown: 3,
    run: async (client, message, args) => {
        if (!message.guild.members.me.permissions.has("EmbedLinks")) {
            return message.channel.send({
                content: "진짜.. 임베드 권한 안넣어주면 나 삐질꼬아.."
            });
        }

        // 빅뱅 로고 파일
        const logoFile = new AttachmentBuilder('src/image/bigbanglogo.png', { name: 'bigbanglogo.png' });
        const infoEmbed = new EmbedBuilder()
            .setTitle("빅뱅 (BIGBANG)")
            .setURL("https://www.youtube.com/@BIGBANG")
            .setDescription("## 개요\n빅뱅은 2006년 8월 29일 YG 엔터테인먼트에서 데뷔한 5인조 ||그 때는|| 보이그룹입니다.\n현재 빅뱅의 멤버로는\n**지드래곤** , **태양** , **대성**이 있습니다.\n-# 전 멤버 패배 , T.O.P\n·빅뱅의 공식 색은 **유니버스 블루**입니다. 이는 5명의 상징 색을 섞은 색과 같습니다.\n·빅뱅의 팬덤명은 **V**ery **I**mportant **P**erson의 약자 **VIP**입니다.\n\n## 음반 (커리어하이 음반 only)\n· 빅뱅은 2006년 8월 29일 첫 번째 싱글 앨범 **BIGBANG**으로 데뷔하였으며, 타이틀 곡은 **『We Belong Together\n(feat. 박봄)』** 입니다.\n\n· 2007년 8월 16일 첫 번째 미니 앨범 **Always**가 발매되었습니다. 타이틀 곡은 **『거짓말』** 입니다.\n\n· 2012년 2월 29일 미니 5집 **ALIVE**가 발매되었으며, 메인 타이틀은 **『FANTASIC BABY』**입니다.\n\n· 2015년 5월 1일 전설의 **MADE SERIES**가 시작되었습니다.\n\n**M**의 타이틀 곡은 **『LOSER』**, **『BAE BAE』**\n**A**의 타이틀 곡은 **『뱅뱅뱅』**, **『WE LIKE 2 PARTY』**\n**D**의 타이틀 곡은 **『IF YOU』**, **『맨정신』**\n**E**의 타이틀 곡은 **『쩔어 (GD & T.O.P)』**, **『우리 사랑하지 말아요』**이렇게 4달에 걸쳐 싱글 앨범을 발매 한 후, 2016년 12월 13일 , 타이틀 곡 **『에라 모르겠다』**, **『LAST DANCE』**더블 타이틀로 11곡이 수록 된 **MADE** 를 발매하였습니다.\n\n· 이후 디지털 싱글 **『꽃 길』** , 4뱅의 마지막 앨범 **『봄 여름 가을 겨울』**을 발매하였습니다.")
            .setColor("#5c52da")
            .setThumbnail('attachment://bigbanglogo.png');

        const members = [
            { name: '🐉', id: 'gdragon' },
            { name: '🌞', id: 'taeyang' },
            { name: '🐯', id: 'daesung' }
        ];

        const buttons = members.map(member => {
            return new ButtonBuilder()
                .setCustomId(`bigbang_${member.id}`)
                .setLabel(member.name)
                .setStyle(ButtonStyle.Primary);
        });

        const row = new ActionRowBuilder().addComponents(buttons);

        const sentMessage = await message.channel.send({
            embeds: [infoEmbed],
            components: [row],
            files: [logoFile]
        });

        const filter = i => i.customId.startsWith('bigbang_') && i.user.id === message.author.id;
        const collector = sentMessage.createMessageComponentCollector({ filter, time: 60000 });

        collector.on('collect', async interaction => {
            await interaction.deferUpdate();

            const memberId = interaction.customId.replace('bigbang_', '');
            let memberInfoEmbed;
            let attachmentFile;

            switch(memberId) {
                case 'gdragon':
                    attachmentFile = new AttachmentBuilder('src/image/jiyong.jpg', { name: 'jiyong.jpg' });
                    memberInfoEmbed = new EmbedBuilder()
                        .setTitle('G-Dragon')
                        .setDescription("## 개요\n본명은 **권지용**으로 1988년 8월 18일에 태어났습니다. \n지드래곤은 빅뱅의 리더 및 메인 래퍼로, **작사·작곡·프로듀싱 능력**이 뛰어나며, 주요 히트곡에 직접 참여했습니다.\n\n## 업적\n**『하루하루』**, **『거짓말』**, **『FANTASTIC BABY』**, **『뱅뱅뱅』** 등 수많은 메가 히트곡을 작사 및 작곡하였으며, **국내 최연소** 저작권 협회 정회원에 오른 바 있습니다.\n또한, **PEACEMINUSONE** 패션 브랜드를 런칭하고 샤넬(Chanel)의 공식 초청을 받은 최초의 한국 남성 셀럽입니다.")
                        .setColor('#FF4500')
                        .setThumbnail('attachment://jiyong.jpg');
                    break;
                case 'taeyang':
                    attachmentFile = new AttachmentBuilder('src/image/taeyang.jpg', { name: 'taeyang.jpg' });
                    memberInfoEmbed = new EmbedBuilder()
                        .setTitle('태양')
                        .setDescription("## 개요\n본명은 **동영배**로, 1988년 5월 18일에 태어났습니다.\n태양은 빅뱅의 메인 보컬로, **소울풀한 음색과 뛰어난 가창력**을 자랑하며, 퍼포먼스와 무대 장악력이 뛰어납니다.\n\n## 업적\n솔로 아티스트로서 **『눈, 코, 입』**, **『웨딩드레스』**, **『나만 바라봐』** 등 히트곡을 보유하며, 빌보드 월드 앨범 차트 1위 기록 등 글로벌 인기를 입증했습니다.")
                        .setColor('#FFD700')
                        .setThumbnail('attachment://taeyang.jpg');
                    break;
                case 'daesung':
                    attachmentFile = new AttachmentBuilder('src/image/daesung.jpg', { name: 'daesung.jpg' });
                    memberInfoEmbed = new EmbedBuilder()
                        .setTitle('대성')
                        .setDescription("## 개요\n본명은 **강대성**으로, 1989년 4월 26일에 태어났습니다.\n대성은 빅뱅의 리드 보컬로, **깊은 감성과 강한 중저음 보이스**로 팬들에게 사랑받았습니다.\n\n## 업적\n솔로 활동으로 **『날 봐, 귀순』**, **『대박이야』**, **『솜사탕』** 등의 히트곡으로 일본 오리콘 차트 1위 기록 등 두각을 나타냈으며, 뮤지컬·예능에서도 활약하고 있습니다.")
                        .setColor('#00BFFF')
                        .setThumbnail('attachment://daesung.jpg');
                    break;
                default:
                    memberInfoEmbed = new EmbedBuilder()
                        .setTitle('정보 없음')
                        .setDescription('해당 멤버에 대한 정보를 찾을 수 없습니다.');
                    break;
            }

            if (attachmentFile) {
                interaction.editReply({ embeds: [memberInfoEmbed], files: [attachmentFile] });
            } else {
                interaction.editReply({ embeds: [memberInfoEmbed] });
            }
        });

        collector.on('end', collected => {
            const disabledRow = new ActionRowBuilder().addComponents(
                buttons.map(button => button.setDisabled(true))
            );
            sentMessage.edit({ components: [disabledRow] });
        });
    }
};