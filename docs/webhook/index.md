# Webhook | Zalo Bot Platform

TrÃªn trang nÃ y

# Webhook

[TrÆ°á»c](/docs/apis/sendChatAction/)[Káº¿ tiáº¿p](/docs/build-your-bot/)

Cáº­p nháº­t láº§n cuá»i: 6/8/2025

Zalo sáº½ gá»­i cÃ¡c **HTTP Request** (phÆ°Æ¡ng thá»©c POST) Äáº¿n Webhook URL báº¡n ÄÃ£ thiáº¿t láº­p khi cÃ³ tÆ°Æ¡ng tÃ¡c tá»« ngÆ°á»i dÃ¹ng hoáº·c cÃ¡c thay Äá»i liÃªn quan tá»i Bot.

Táº¥t cáº£ cÃ¡c request sáº½ ÄÆ°á»£c gá»­i kÃ¨m headers **X-Bot-Api-Secret-Token** vá»i giÃ¡ trá» lÃ `secret_token` báº¡n ÄÃ£ thiáº¿t láº­p trÆ°á»c ÄÃ³, vui lÃ²ng xÃ¡c thá»±c láº¡i token nÃ y trÆ°á»c khi xá»­ lÃ½ Äá» Äáº£m báº£o yÃªu cáº§u há»£p lá».

  * **URL** : `https://your-webhookurl.com`
  * **Method** : POST
  * **Headers** : `X-Bot-Api-Secret-Token`
  * **Request Type** : application/json



máº¹o

NÃªn thiáº¿t láº­p Webhook URL vá»i domain sá»­ dá»¥ng HTTPS Äá» tÄng tÃ­nh báº£o máº­t cho há» thá»ng cá»§a báº¡n. Xem hÆ°á»ng dáº«n thiáº¿t láº­p táº¡i [setWebhook](/docs/apis/setWebhook/).

#### Sample code[â](/docs/webhook/#sample-code "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")

src/backend.ts
    
    
        app.use(express.json());  
        const WEBHOOK_SECRET_TOKEN = 'your-secret-token';  
      
    +   .post("/webhooks", async (req, res) => {  
    +     const secretToken = req.headers["x-bot-api-secret-token"];      
    +     if (secretToken !== WEBHOOK_SECRET_TOKEN) {  
    +       return res.status(403).json({ message: "Unauthorized" });  
    +     }   
    +     let body = req.body;  
    +     // Handle your logic at here  
    +     res.json({ message: "Success" });  
    +   })  
        .listen(port, () => {  
          console.log(`Server running at http://localhost:${port}`);  
        });  
    

### Parameters[â](/docs/webhook/#parameters "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")

Dá»¯ liá»u ÄÆ°á»£c gá»­i tá»« Zalo Server sáº½ lÃ dáº¡ng **JSON object** , gá»m cÃ¡c trÆ°á»ng thÃ´ng tin chÃ­nh sau:

TrÆ°á»ng| Ã nghÄ©a| `ok`| LuÃ´n cÃ³ giÃ¡ trá» `true`| `result`| Dá»¯ liá»u thÃ´ng tin cho sá»± kiá»n, vá»i tá»«ng loáº¡i sá»± kiá»n cÃ³ ÄÆ°á»£c gá»­i kÃ¨m cÃ¡c trÆ°á»ng thÃ´ng tin tÆ°Æ¡ng á»©ng.  
---|---  
  
#### Result[â](/docs/webhook/#result "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")

TrÆ°á»ng| Kiá»u dá»¯ liá»u| Báº¯t buá»c| MÃ´ táº£| `event_name`| String| true| TÃªn sá»± kiá»n, sáº½ nháº­n má»t trong cÃ¡c giÃ¡ trá» sau: 

  * `message.text.received`: nháº­n ÄÆ°á»£c má»t tin nháº¯n vÄn báº£n.
  * `message.image.received`: nháº­n ÄÆ°á»£c má»t tin nháº¯n dáº¡ng hÃ¬nh áº£nh.
  * `message.sticker.received`: nháº­n ÄÆ°á»£c má»t tin nháº¯n Sticker.
  * `message.unsupported.received`: nháº­n ÄÆ°á»£c má»t tin nháº¯n chÆ°a há» trá»£ xá»­ lÃ½.

| `message`| String| false| Náº¿u lÃ sá»± kiá»n cÃ³ tin nháº¯n má»i, báº¡n sáº½ nháº­n ÄÆ°á»£c thÃ´ng tin chi tiáº¿t vá» message. TÃ¹y theo tá»«ng loáº¡i tin nháº¯n sáº½ cÃ³ thÃªm cÃ¡c trÆ°á»ng thÃ´ng tin tÆ°Æ¡ng á»©ng. Tham kháº£o báº£ng Äáº·c táº£ bÃªn dÆ°á»i  
---|---|---|---  
  
### Sample response[â](/docs/webhook/#sample-response "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")
    
    
    {  
      "ok": true,  
      "result": {  
        "message": {  
          "from": {  
            "id": "6ede9afa66b88fe6d6a9",  
            "display_name": "Ted",  
            "is_bot": false  
          },  
          "chat": {  
            "id": "6ede9afa66b88fe6d6a9",  
            "chat_type": "PRIVATE"  
          },  
          "text": "Xin chÃ o",  
          "message_id": "2d758cb5e222177a4e35",  
          "date": 1750316131602  
        },  
        "event_name": "message.text.received"  
      }  
    }  
    

#### Message[â](/docs/webhook/#message "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")

TrÆ°á»ng| Kiá»u dá»¯ liá»u| Báº¯t buá»c| MÃ´ táº£| `from`| JSON object| true| ThÃ´ng tin ngÆ°á»i gá»­i tin nháº¯n| `chat`| JSON object| true| ThÃ´ng tin cuá»c trÃ² chuyá»n. Trong ÄÃ³ `chat_type` sáº½ lÃ má»t trong cÃ¡c giÃ¡ trá»: 

  * `PRIVATE`: cuá»c há»i thoáº¡i cÃ¡ nhÃ¢n.
  * `GROUP`: cuá»c há»i thoáº¡i vá»i nhÃ³m (Sáº¯p ra máº¯t).

Sá»­ dá»¥ng `chat.id` Äá» gá»­i tin nháº¯n pháº£n há»i tá»i cuá»c trÃ² chuyá»n.| `text`| String| false| Ná»i dung cá»§a tin nháº¯n vÄn báº£n| `photo`| String| false| ÄÆ°á»ng dáº«n hÃ¬nh áº£nh cá»§a tin nháº¯n hÃ¬nh áº£nh| `caption`| String| false| Ná»i dung vÄn báº£n ÄÆ°á»£c gá»­i kÃ¨m tin nháº¯n hÃ¬nh áº£nh| `sticker`| String| false| Truyá»n vÃ o stricker láº¥y tá»« nguá»n: <https://stickers.zaloapp.com/>. Vui lÃ²ng xem video hÆ°á»ng dáº«n táº¡i ÄÃ¢y: <https://vimeo.com/649330161>| `url`| String| false| ÄÆ°á»ng dáº«n cá»§a sticker  
---|---|---|---  
  
cáº£nh bÃ¡o

TrÆ°á»ng há»£p tÃ i khoáº£n ngÆ°á»i gá»­i tin nháº¯n thuá»c nhÃ³m Äá»i tÆ°á»£ng Äáº·c biá»t (bao gá»m nhÆ°ng khÃ´ng giá»i háº¡n: tráº» em, ngÆ°á»i khuyáº¿t táº­t, ngÆ°á»i khÃ´ng biáº¿t chá»¯,...), thay vÃ¬ nháº­n ná»i dung tin nháº¯n, há» thá»ng cá»§a báº¡n sáº½ nháº­n ÄÆ°á»£c sá»± kiá»n webhook **message.unsupported.received** , nháº±m Äáº£m báº£o viá»c xá»­ lÃ½ dá»¯ liá»u tuÃ¢n thá»§ quy Äá»nh phÃ¡p luáº­t hiá»n hÃ nh.

[TrÆ°á»c](/docs/apis/sendChatAction/)[Káº¿ tiáº¿p](/docs/build-your-bot/)
