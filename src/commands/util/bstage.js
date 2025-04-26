require('dotenv').config();
const puppeteer = require('puppeteer');
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
    name: "지드래곤",
    aliases: ["ㅈㄷㄹㄱ", "ㅈㄷㄺ", "지디", "bstage", "gd", "gdragon"],
    description: "지드래곤의 B-stage 상품을 확인해요!",
    category: "유틸리티",
    cooldown: 5,
    run: async (client, message, args) => {
        try {
            const progressMsg = await message.reply('상품 정보를 가져오는 중이에요..!\n진행도: 0%');

            const updateProgress = async (progress) => {
                await progressMsg.edit(`상품 정보를 가져오는 중이에요..!\n진행도: ${progress}`);
            };

            // 카테고리 정의 및 링크
            const categories = {
                'merch': {
                    url: 'https://gdragon.ai/shop/kr?categoryKey=01JKZ70FJTNBN99KKWK4M9S45K',
                    emoji: '🛍️',
                    name: '굿즈'
                },
                'membership': {
                    url: 'https://gdragon.ai/shop/kr?categoryKey=01JH01ATJAKVXRNX284F26Y842',
                    emoji: '🌟',
                    name: '멤버쉽'
                },
                'album': {
                    url: 'https://gdragon.ai/shop/kr?categoryKey=01JKSSQ0B9K5SZY831W6C0PYKT',
                    emoji: '💿',
                    name: '앨범'
                },
                'famday': {
                    url: 'https://gdragon.ai/shop/kr?categoryKey=01JNMH7Q6MY4ZX2C5RV64D1MHH',
                    emoji: '🎉',
                    name: 'FamDay'
                }
            };

            await updateProgress('[🟨⬛⬛⬛⬛⬛⬛⬛](10%)' + '\n-# 브라우저 준비 중..'); 

            const browser = await puppeteer.launch({ 
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security']
            });

            await updateProgress('[🟨🟨⬛⬛⬛⬛⬛⬛](20%)' + '\n-# 브라우저 시작 중..'); 

            const page = await browser.newPage();
            await page.setRequestInterception(true);
            page.on('request', req => {
                const block = ['font'];
                if (block.includes(req.resourceType())) req.abort();
                else req.continue();
            });

            await updateProgress('[🟨🟨🟨⬛⬛⬛⬛⬛](30%)' + '\n-# 브라우저 설정 중..'); 

            await page.setViewport({ width: 1280, height: 900 });
            await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/91.0 Safari/537.36');

            // 모든 카테고리에서 상품 정보 추출
            const products = {};
            let categoryCounter = 0;

            for (const [category, info] of Object.entries(categories)) {
                await updateProgress(`[🟨🟨🟨🟨⬛⬛⬛⬛](40%)` + `\n-# ${info.name} 카테고리 데이터 로딩 중..`);

                try {
                    await page.goto(info.url, {
                        waitUntil: 'domcontentloaded', 
                        timeout: 30000
                    });

                    // 페이지 로딩 대기 (비동기 콘텐츠 로드를 위해)
                    await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 3000)));

                    await updateProgress(`[🟨🟨🟨🟨🟨⬛⬛⬛](${50 + (categoryCounter * 10)}%)` + `\n-# ${info.name} 데이터 추출 중..`);

                    // 상품 정보 추출
                    products[category] = await page.evaluate(() => {
                        // 상품 아이템들 선택
                        const productElements = document.querySelectorAll('.product-card, .product-item, .item, article');
                        
                        if (!productElements || productElements.length === 0) {
                            // 다른 선택자 시도
                            const alternativeElements = document.querySelectorAll('li[class*="product"], div[class*="product"]');
                            if (!alternativeElements || alternativeElements.length === 0) {
                                return [];
                            }
                            
                            // 대체 선택자로 찾은 상품들 매핑
                            return Array.from(alternativeElements).slice(0, 5).map(item => {
                                const titleElement = item.querySelector('h3, h4, .name, .title, [class*="name"], [class*="title"]');
                                const title = titleElement ? titleElement.innerText.trim() : '이름 없음';
                                
                                const priceElement = item.querySelector('.price, .amount, [class*="price"]');
                                const price = priceElement ? priceElement.innerText.trim() : '가격 정보 없음';
                                
                                const image = item.querySelector('img');
                                const imageSrc = image ? image.src : '';
                                
                                // 전체 텍스트 내용 확인
                                const itemText = item.innerText.toLowerCase();
                                
                                // 상태 확인 (품절, 판매 종료, 멤버십 전용)
                                const isSoldOut = itemText.includes('품절') || itemText.includes('sold out');
                                const isEnded = itemText.includes('판매 종료') || itemText.includes('판매종료') || 
                                                itemText.includes('ended') || itemText.includes('sale end');
                                const isMembersOnly = itemText.includes('멤버십') || itemText.includes('membership only') || 
                                                     itemText.includes('members only') || 
                                                     item.querySelector('[class*="member"]') !== null;
                                
                                // 상태 결정
                                let status = '**구매 가능**';
                                if (isSoldOut) status = '**품절**';
                                if (isEnded) status = '**판매 종료**';
                                
                                return {
                                    name: title,
                                    price: price,
                                    status: status,
                                    isMembersOnly: isMembersOnly,
                                    image: imageSrc
                                };
                            });
                        }
                        
                        // 기본 선택자로 찾은 상품들 매핑
                        return Array.from(productElements).slice(0, 5).map(item => {
                            const title = item.querySelector('h3, h4, .name, .title')?.innerText?.trim() || '이름 없음';
                            
                            const priceElement = item.querySelector('.price, .amount');
                            const price = priceElement ? priceElement.innerText.trim() : '가격 정보 없음';
                            
                            const image = item.querySelector('img');
                            const imageSrc = image ? image.src : '';
                            
                            // 전체 텍스트 내용 확인
                            const itemText = item.innerText.toLowerCase();
                            
                            // 상태 확인 (품절, 판매 종료, 멤버십 전용)
                            const isSoldOut = itemText.includes('품절') || itemText.includes('sold out');
                            const isEnded = itemText.includes('판매 종료') || itemText.includes('판매종료') || 
                                            itemText.includes('ended') || itemText.includes('sale end');
                            const isMembersOnly = itemText.includes('멤버십') || itemText.includes('membership only') || 
                                                 itemText.includes('members only') || 
                                                 item.querySelector('[class*="member"]') !== null;
                            
                            // 상태 결정
                            let status = '**구매 가능**';
                            if (isSoldOut) status = '**품절**';
                            if (isEnded) status = '**판매 종료**';
                            
                            return {
                                name: title,
                                price: price,
                                status: status,
                                isMembersOnly: isMembersOnly,
                                image: imageSrc
                            };
                        });
                    });

                    categoryCounter++;
                } catch (error) {
                    console.error(`Error fetching ${category}:`, error);
                    products[category] = [];
                }
            }

            await updateProgress('[🟨🟨🟨🟨🟨🟨🟨⬛](90%)' + '\n-# 브라우저 종료 중..'); 
            await browser.close();
            await updateProgress('[🟨🟨🟨🟨🟨🟨🟨🟨](100%)' + '\n-# 데이터 처리 완료!');

            // 현재 카테고리 설정
            let currentCategory = 'merch'; // 기본값: merch

            // 상품 정보를 표시하는 함수
            const displayProducts = async (category) => {
                currentCategory = category;
                const categoryProducts = products[category] || [];
                const categoryInfo = categories[category];
                
                if (categoryProducts.length === 0) {
                    return await progressMsg.edit({
                        content: `❌ ${categoryInfo.name} 카테고리에 상품이 없거나 찾을 수 없습니다.`,
                        embeds: [],
                        components: [createButtons(category)]
                    });
                }

                const embed = new EmbedBuilder()
                    .setTitle(`${categoryInfo.emoji} G-Dragon - ${categoryInfo.name} 상품`)
                    .setDescription(`**<:search:1360807314520539287>현재 판매 중인 상품**`)
                    .setColor('#FFC300')
                    .setURL(categoryInfo.url)
                    .setTimestamp();

                // 각 상품 정보 추가
                categoryProducts.forEach((product, index) => {
                    let statusText = product.status;
                    
                    // 멤버십 전용 여부 추가
                    const membershipText = product.isMembersOnly ? '<:Membership:1361672155313606734> 멤버십 전용' : '';
                    
                    // 상태 아이콘 추가
                    let statusIcon = '<:Unlock:1361671181257801778>';
                    if (product.status === '품절') statusIcon = '<:Lock:1361671209770680402>';
                    if (product.status === '판매 종료') statusIcon = '<:Lock:1361671209770680402>';
                    
                    // 필드 값 구성
                    let fieldValue = `<:money:1360816347805909053> 가격: ${product.price}\n${statusIcon} 상태: ${statusText}`;
                    
                    // 멤버십 전용이라면 추가
                    if (membershipText) {
                        fieldValue += `\n${membershipText}`;
                    }
                    
                    embed.addFields({
                        name: `${index + 1}. ${product.name}`,
                        value: fieldValue
                    });
                });

                // 이미지가 있는 첫 번째 상품의 이미지를 썸네일로 사용
                const thumbnailProduct = categoryProducts.find(p => p.image);
                if (thumbnailProduct && thumbnailProduct.image) {
                    embed.setThumbnail(thumbnailProduct.image);
                }

                // 버튼 생성
                const buttonRow = createButtons(category);
                
                // 결과 전송
                await progressMsg.edit({
                    content: ' ',
                    embeds: [embed],
                    components: [buttonRow]
                });
            };

            // 버튼 생성 함수
            function createButtons(activeCategory) {
                const buttonRow = new ActionRowBuilder();
                
                Object.entries(categories).forEach(([catId, catInfo]) => {
                    const button = new ButtonBuilder()
                        .setCustomId(`gdragon_${catId}`)
                        .setLabel(`${catInfo.emoji} ${catInfo.name}`)
                        .setStyle(catId === activeCategory ? ButtonStyle.Success : ButtonStyle.Primary);
                    
                    buttonRow.addComponents(button);
                });
                
                return buttonRow;
            }

            // 첫 번째 카테고리 표시
            await displayProducts(currentCategory);

            // 버튼 클릭 이벤트 핸들러
            const filter = i => i.customId.startsWith('gdragon_') && i.user.id === message.author.id;
            const collector = progressMsg.createMessageComponentCollector({ filter, time: 180000 }); // 3분으로 연장

            collector.on('collect', async (interaction) => {
                const selectedCategory = interaction.customId.replace('gdragon_', '');
                await interaction.deferUpdate();
                await displayProducts(selectedCategory);
            });

            collector.on('end', async () => {
                // 버튼 비활성화
                const disabledRow = new ActionRowBuilder();
                
                Object.entries(categories).forEach(([catId, catInfo]) => {
                    const button = new ButtonBuilder()
                        .setCustomId(`gdragon_${catId}`)
                        .setLabel(`${catInfo.emoji} ${catInfo.name}`)
                        .setStyle(catId === currentCategory ? ButtonStyle.Success : ButtonStyle.Primary)
                        .setDisabled(true);
                    
                    disabledRow.addComponents(button);
                });
                
                await progressMsg.edit({
                    components: [disabledRow]
                }).catch(() => {});
            });

        } catch (error) {
            console.error('[error]', error);
            await message.reply(`❌ 오류 발생: ${error.message}`);
        }
    }
};