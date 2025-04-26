const config = require("../config.json");
const discord = require("discord.js");

module.exports = async (client) => {

    client.user.setPresence({
        status: "idle"
    });

    function randomstatus() {

        let status = [
            `${config.prefix}help | ${client.guilds.cache.reduce((a, b) => a + b.memberCount, 0)} 명의 분들과 함께`,
            `${config.prefix}help | ${client.guilds.cache.size}개의 서버에서 일`,
            `${config.prefix}help | 항상 일`
        ];

        let rstatus = Math.floor(Math.random() * status.length);
        
        client.user.setActivity(status[rstatus], {
            type: discord.ActivityType.Playing
        });

    };
    setInterval(randomstatus, 15000);
    
    client.logger.log(`> 🔍 • 모든 참여서버 검사 결과는 ${client.guilds.cache.size} 서버입니다. 🌐`, "info");
    client.logger.log(`> ✅ • 성공적으로 ${client.user.username}에 로그인 함.\n\n======================================`, "success");

};
