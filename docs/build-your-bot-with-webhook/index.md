# HÆ°á»ng dáº«n xÃ¢y dá»±ng Zalo Bot sá»­ dá»¥ng cÆ¡ cháº¿ Webhook | Zalo Bot Platform

TrÃªn trang nÃ y

# HÆ°á»ng dáº«n xÃ¢y dá»±ng Zalo Bot sá»­ dá»¥ng cÆ¡ cháº¿ Webhook

[TrÆ°á»c](/docs/build-your-bot/)[Káº¿ tiáº¿p](/docs/build-bot-interaction-with-group/)

Cáº­p nháº­t láº§n cuá»i: 26/1/2026

DÆ°á»i ÄÃ¢y lÃ hÆ°á»ng dáº«n xÃ¢y dá»±ng Zalo Bot sá»­ dá»¥ng cÆ¡ cháº¿ Webhook dÃ nh cho ngÆ°á»i má»i báº¯t Äáº§u:

## Má»¥c tiÃªu[â](/docs/build-your-bot-with-webhook/#má»¥c-tiÃªu "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")

  * Táº¡o má»t bot Zalo sá»­ dá»¥ng cÆ¡ cháº¿ Webhook Äá» nháº­n sá»± kiá»n tá»« ngÆ°á»i dÃ¹ng.
  * Xá»­ lÃ½ cÃ¡c sá»± kiá»n nhÆ° nháº­n tin nháº¯n, gá»­i pháº£n há»i, gá»­i áº£nh,...
  * Hiá»n thá»±c báº±ng NodeJS hoáº·c Python sá»­ dá»¥ng cÃ¡c SDK cÃ³ sáºµn.



## BÆ°á»c 1: Táº¡o Bot[â](/docs/build-your-bot-with-webhook/#bÆ°á»c-1-táº¡o-bot "ÄÆ°á»ng dï¿½ï¿½áº«n trá»±c tiáº¿p Äáº¿n {heading}")

Äá» táº¡o Zalo Bot, vui lÃ²ng lÃ m theo hÆ°á»ng dáº«n [táº¡i ÄÃ¢y](/docs/create-bot/). Sau khi táº¡o Bot, báº¡n sáº½ cÃ³ thÃ´ng tin `Bot Token` Äá» tÃ­ch há»£p API.

## BÆ°á»c 2: Thiáº¿t láº­p Webhook[â](/docs/build-your-bot-with-webhook/#bÆ°á»c-2-thiáº¿t-láº­p-webhook "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")

Báº¡n cáº§n thiáº¿t láº­p Server vá»i domain HTTPS Äá» ÄÄng kÃ½ Webhook nháº­n sá»± kiá»n. Báº¡n cÃ³ thá» dÃ¹ng:

  * Ngrok (dÃ nh cho dev local): ngrok http 3000
  * Render, Railway, Vercel,... (cÃ³ há» trá»£ HTTPS)



Sau ÄÃ³ sá»­ dá»¥ng API [setWebhook](/docs/apis/setWebhook/) Äá» thiáº¿t láº­p Webhook cho Zalo Bot cá»§a báº¡n.

## BÆ°á»c 3: Láº­p trÃ¬nh Bot[â](/docs/build-your-bot-with-webhook/#bÆ°á»c-3-láº­p-trÃ¬nh-bot "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")

Sá»­ dá»¥ng Zalo Bot SDK theo code máº«u bÃªn dÆ°á»i Äá» hiá»n thá»±c logic cho Bot cá»§a báº¡n.

  * Python: Tham kháº£o thÃªm tÃ i liá»u táº¡i [python-zalo-bot](https://pypi.org/project/python-zalo-bot/).
  * Nodejs: Tham kháº£o thÃªm tÃ i liá»u táº¡i [node-zalo-bot](https://www.npmjs.com/package/node-zalo-bot).



Code demo fallback when rendering server side!

[TrÆ°á»c](/docs/build-your-bot/)[Káº¿ tiáº¿p](/docs/build-bot-interaction-with-group/)
