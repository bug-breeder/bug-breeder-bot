# setWebhook | Zalo Bot Platform

TrÃªn trang nÃ y

# setWebhook

[TrÆ°á»c](/docs/apis/getUpdates/)[Káº¿ tiáº¿p](/docs/apis/deleteWebhook/)

Cáº­p nháº­t láº§n cuá»i: 10/12/2025

API cho phÃ©p cáº¥u hÃ¬nh Webhook URL cho Bot cá»§a báº¡n.

  * **URL** : `https://bot-api.zaloplatforms.com/bot${BOT_TOKEN}/setWebhook`
  * **Method** : POST
  * **Response Type** : application/json



#### Sample code[â](/docs/apis/setWebhook/#sample-code "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")

Code demo fallback when rendering server side!

### Parameters[â](/docs/apis/setWebhook/#parameters "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")

TrÆ°á»ng| Kiá»u dá»¯ liá»u| Báº¯t buá»c| MÃ´ táº£| `url`| String| true| URL nháº­n thÃ´ng bÃ¡o dáº¡ng HTTPS.| `secret_token`| String| true| Má»t khÃ³a bÃ­ máº­t tá»« 8 tá»i 256 kÃ½ tá»±, Äá» xÃ¡c thá»±c yÃªu cáº§u tá»« Zalo gá»i vá» há» thá»ng cá»§a báº¡n. Token sáº½ ÄÆ°á»£c ÄÃ­nh kÃ¨m trong header **"X-Bot-Api-Secret-Token"** trong táº¥t cáº£ cÃ¡c yÃªu cáº§u tá»« Zalo gá»i tá»i há» thá»ng cá»§a báº¡n.  
---|---|---|---  
  
### Sample response[â](/docs/apis/setWebhook/#sample-response "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")
    
    
    {  
     "ok": true,  
     "result": {  
       "url": "https://your-webhookurl.com",  
       "updated_at": 1749538250568  
      }  
    }  
    

[TrÆ°á»c](/docs/apis/getUpdates/)[Káº¿ tiáº¿p](/docs/apis/deleteWebhook/)
