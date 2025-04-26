require('dotenv').config();
const puppeteer = require('puppeteer');
const { EmbedBuilder, AttachmentBuilder } = require('discord.js');

module.exports = {
    name: '위버스',
    aliases: ["ㅇㅄ", "ㅇㅂㅅ"],
    description: '빅뱅의 위버스 상품을 가져와요!',
    category: "유틸리티",
    cooldown: 5,
    run: async (client, message, args) => {
        try {
            const progressMsg = await message.reply('현재 검색중이에요..!\n진행도: 0%');

            const updateProgress = async (progress) => {
                await progressMsg.edit(`현재 검색중이에요..!\n진행도: ${progress}`);
            };

            if (!process.env.WEVERSE_EMAIL || !process.env.WEVERSE_PASSWORD) {
                return await message.reply('⚠️ .env 파일에 WEVERSE_EMAIL 및 WEVERSE_PASSWORD가 누락되었습니다.');
            }
    
            await updateProgress('[🟨⬛⬛⬛⬛⬛⬛](10%)'  + '\n-# 아이디와 비밀번호 확인 중.. '); 

            const browser = await puppeteer.launch({ 
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            });

            await updateProgress('[🟨🟨⬛⬛⬛⬛⬛](20%)' + '\n-# 브라우저 시작 중..'); 

            const page = await browser.newPage();
            await page.setRequestInterception(true);
            page.on('request', req => {
                const block = ['image', 'stylesheet', 'font'];
                if (block.includes(req.resourceType())) req.abort();
                else req.continue();
            });

            await updateProgress('[🟨🟨🟨⬛⬛⬛⬛⬛](30%)' + '\n-# 브라우저 설정 중..');

            await page.setViewport({ width: 1280, height: 800 });
            await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/91.0 Safari/537.36');

            await updateProgress('[🟨🟨🟨🟨⬛⬛⬛⬛](40%)' + '\n-# 페이지 로딩 중..');

            await page.goto('https://shop.weverse.io/ko/shop/KRW/artists/228/sales/37035', {
                waitUntil: 'domcontentloaded',
                timeout: 30000
            });

            await updateProgress('[🟨🟨🟨🟨🟨⬛⬛⬛](60%)' + '\n-# 로그인 중..'); 

            await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 5000)));

            await updateProgress('[🟨🟨🟨🟨🟨🟨⬛⬛](80%)' + '\n-# 데이터 추출 중..'); 

            const product = await page.evaluate(() => {
                const title = document.querySelector('h1, h2, h3, .title')?.innerText?.trim() || document.title?.split('-')[0].trim() || '이름 없음';
                const priceMatch = document.body.innerText.match(/[₩￦][\d,]+|[\d,]+원/);
                const price = priceMatch ? priceMatch[0] : '가격 없음';
                const bodyText = document.body.innerText.toLowerCase();
                const isSoldOut = bodyText.includes('품절') || bodyText.includes('sold out');
                const image = document.querySelector('img')?.src || '';

                return {
                    name: title,
                    price,
                    status: isSoldOut ? '품절' : '구매 가능',
                    image
                };
            });

            await updateProgress('[🟨🟨🟨🟨🟨🟨🟨⬛](90%)' + '\n-# 데이터 처리 중..'); 

            await browser.close();

            await updateProgress('[🟨🟨🟨🟨🟨🟨🟨🟨](100%)' + '\n-# 데이터 처리 완료!');

            if (!product || product.name === '이름 없음') {
                return await message.reply('❌ 상품을 찾을 수 없습니다. 페이지 구조가 변경되었거나 로딩에 실패했습니다.');
            }

            const file = new AttachmentBuilder('src/image/BangBong.png', { name: 'BangBong.png' });
            const embed = new EmbedBuilder()
                .setTitle('<:serach:1360807314520539287> 현재 판매 중인 상품')
                .setDescription(`**${product.name}**`)
                .addFields(
                    { name: '<:money:1360816347805909053> 가격', value: product.price, inline: true },
                    { name: '<:info2:1360815172150755519> 상태', value: product.status, inline: true }
                )
                .setThumbnail('attachment://BangBong.png')
                .setColor('#e4e457')
                .setTimestamp();

            await progressMsg.edit({ content: ' ', embeds: [embed], files: [file] });

        } catch (error) {
            console.error('[error]', error);
            await message.reply(`❌ 오류 발생: ${error.message}`);
        }
    },
};