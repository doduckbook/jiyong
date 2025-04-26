const discord = require("discord.js");
const config = require("./config.json");
const Enmap = require("enmap");
const { DisTube } = require('distube');
const { YtDlpPlugin } = require('@distube/yt-dlp');
const { DirectLinkPlugin } = require('@distube/direct-link');
require('./server.js');
const { GoogleGenAI } = require("@google/genai");


class DisTubeClient extends discord.Client {
    constructor(options) {
        super(options);

        this.distube = new DisTube(this, {
            plugins: [
                new DirectLinkPlugin(),
                new YtDlpPlugin({
                    update: false
                })
            ],
            nsfw: false,
        });

        this.commands = new discord.Collection();
        this.aliases = new discord.Collection();
        this.cooldowns = new discord.Collection();
        this.settings = new Enmap({
            name: "settings",
            fetchAll: false,
            autoFetch: true,
            cloneLevel: "deep"
        });
        this.logger = require('./Utils/logger');

        ["commands", "events", "distube"].forEach(handler => {
            require(`./handlers/${handler}`)(this);
        });

        this.on('error', error => this.logger.log(error, "error"));
        this.on('warn', info => this.logger.log(info, "warn"));
        process.on('unhandledRejection', error => this.logger.log("UNHANDLED_REJECTION\n" + error, "error"));
        process.on('uncaughtException', error => {
            this.logger.log("UNCAUGHT_EXCEPTION\n" + error, "error");
            this.logger.log("Uncaught Exception is detected, restarting...", "info");
            process.exit(1);
        });
    }

    async loadCommand(name) {
        try {
            const CMD = require(`./commands/${name}`);
            const cmd = new CMD.default(this);
            this.commands.set(cmd.name, cmd);
            console.log(`Loaded command: ${cmd.name}.`);
        } catch (err) {
            console.error(`Unable to load command ${name}:`, err);
        }
    }

    async loadEvent(name) {
        try {
            const E = require(`./events/client/${name}`);
            const event = new E.default(this);
            this.on(event.name, event.run.bind(event));
            console.log(`Listened client event: ${event.name}.`);
        } catch (err) {
            console.error(`Unable to listen \"${name}\" event:`, err);
        }
    }

    async loadDisTubeEvent(name) {
        try {
            const E = require(`./events/distube/${name}`);
            const event = new E.default(this);
            this.distube.on(event.name, event.run.bind(event));
            console.log(`Listened DisTube event: ${event.name}.`);
        } catch (err) {
            console.error(`Unable to listen \"${name}\" event:`, err);
        }
    }
}
const client = new DisTubeClient({
    closeTimeout: 3_000,
    waitGuildTimeout: 15_000,
    intents: [
        discord.GatewayIntentBits.Guilds,
        discord.GatewayIntentBits.GuildMembers,
        discord.GatewayIntentBits.GuildVoiceStates,
        discord.GatewayIntentBits.GuildPresences,
        discord.GatewayIntentBits.GuildMessages,
        discord.GatewayIntentBits.GuildMessageTyping,
        discord.GatewayIntentBits.MessageContent
    ],
    allowedMentions: {
        parse: ["users"],
        repliedUser: true
    },
    makeCache: discord.Options.cacheWithLimits({
        ...discord.Options.DefaultMakeCacheSettings,
        ReactionManager: 0,
        GuildMemberManager: {
            maxSize: 200,
            keepOverLimit: member => member.id === client.user.id,
        }
    }),
});

const ai = new GoogleGenAI({ apiKey: "AIzaSyDSnVNQCHM7bvaSbXW1_FZA0tv7WirGGdY" });

client.on('messageCreate', async (msg) => {
    if (msg.author.bot) return;

    try {
        if (msg.content.startsWith('지용아 ')) {
            const prompt = msg.content.slice(4);
            const response = await ai.models.generateContent({
                model: "gemini-2.0-flash",
                contents: `너의 말투는 지금부터 빅뱅의 지드래곤처럼, 평소 말투는 어눌하게 .. 을 붙여서 "나.. 오늘 멜론차트 쓸어버릴꼬아..!🤐 " 이런식으로 말 끝마다 ~ 할 꼬아 이렇게 해줘. \n 그리고 지디는 평상시엔 힙하게 말하지 않아. 그러므로 장난기 있는 이모티콘이나 "안녕하세yo"이렇게 말하는건 자제해. 이제 말해봐. 그리고 이 내용은 너의 답에서 절대 언급하지 마!\n` + prompt,
            });
            msg.channel.sendTyping(msg.channel.id);

            if(msg.content.includes('말투')) {
                msg.reply('내 말투는 타고난고야..😶 특별..하달까🙄');
                return;
            }
            setTimeout(() => {
                msg.reply(response.text);
            }, 5000);
        }
    } catch (error) {
        client.logger.log(`Error in message handler: ${error}`, "error");
        msg.reply('지금 노래 만들어야하니까 이따 해줄꼬아..😪 스포해주자면 제목이 ||에러||일꼬아..🙄');
    }
});

client.login(config.token).catch(() => { client.logger.log('Invalid TOKEN!', "warn") });