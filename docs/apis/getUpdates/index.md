# getUpdates | Zalo Bot Platform

TrÃªn trang nÃ y

# getUpdates

[TrÆ°á»c](/docs/apis/getMe/)[Káº¿ tiáº¿p](/docs/apis/setWebhook/)

Cáº­p nháº­t láº§n cuá»i: 10/12/2025

Há» thá»ng Zalo há» trá»£ 2 cÃ¡ch **Äá»c láº­p vÃ loáº¡i trá»« láº«n nhau** Äá» bot cá»§a báº¡n nháº­n ÄÆ°á»£c cÃ¡c tin nháº¯n má»i:

  1. Sá»­ dá»¥ng phÆ°Æ¡ng thá»©c `getUpdates`, dá»±a trÃªn cÆ¡ cháº¿ long polling.
  2. Sá»­ dá»¥ng [Webhook](/docs/webhook/).



LÆ°u Ã½

PhÆ°Æ¡ng thá»©c `getUpdates` sáº½ khÃ´ng hoáº¡t Äá»ng náº¿u báº¡n ÄÃ£ thiáº¿t láº­p Webhook trÆ°á»c ÄÃ³ (khi ÄÃ³, vui lÃ²ng sá»­ dá»¥ng phÆ°Æ¡ng thá»©c [deleteWebhook](/docs/apis/deleteWebhook/) Äá» xÃ³a cáº¥u hÃ¬nh Webhook trÆ°á»c khi sá»­ dá»¥ng API nÃ y). Chá» nÃªn sá»­ dá»¥ng API nÃ y Äá» cháº¡y local, trong mÃ´i trÆ°á»ng development, thá»­ nghiá»m, vá»i mÃ´i trÆ°á»ng production, báº¡n nÃªn thiáº¿t láº­p Webhook Äá» trÃ¡nh bá» lá»¡ event.

  * **URL** : `https://bot-api.zaloplatforms.com/bot${BOT_TOKEN}/getUpdates`
  * **Method** : POST
  * **Response Type** : application/json



#### Sample code[â](/docs/apis/getUpdates/#sample-code "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")

Code demo fallback when rendering server side!

### Parameters[â](/docs/apis/getUpdates/#parameters "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")

TrÆ°á»ng| Kiá»u dá»¯ liá»u| Báº¯t buá»c| MÃ´ táº£| `timeout`| String| false| Thá»i gian timeout cá»§a HTTP Request tÃ­nh theo giÃ¢y. Máº·c Äá»nh há» thá»ng sáº½ láº¥y thá»i gian timeout lÃ 30 giÃ¢y.  
---|---|---|---  
  
### Sample response[â](/docs/apis/getUpdates/#sample-response "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")

Dá»¯ liá»u tin nháº¯n nháº­n ÄÆ°á»£c sáº½ lÃ dáº¡ng JSON object, tham kháº£o dá»¯ liá»u máº«u tÆ°Æ¡ng tá»± táº¡i [Webhook](/docs/webhook/).

máº¹o

Xem hÆ°á»ng dáº«n xÃ¢y dá»±ng Chatbot cÆ¡ báº£n vá»i cÆ¡ cháº¿ getUpdates [táº¡i ÄÃ¢y](/docs/build-your-bot/).

[TrÆ°á»c](/docs/apis/getMe/)[Káº¿ tiáº¿p](/docs/apis/setWebhook/)
