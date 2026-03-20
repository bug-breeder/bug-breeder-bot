# Sá»­ dá»¥ng API | Zalo Bot Platform

TrÃªn trang nÃ y

# Sá»­ dá»¥ng API

[TrÆ°á»c](/docs/authorize/)[Káº¿ tiáº¿p](/docs/apis/getMe/)

Cáº­p nháº­t láº§n cuá»i: 10/12/2025

Äá» gá»­i yÃªu cáº§u Äáº¿n há» thá»ng Open APIs cá»§a Zalo Bot, báº¡n sá»­ dá»¥ng Bot Token ÄÃ£ ÄÆ°á»£c cáº¥p vÃ lÃ m theo hÆ°á»ng dáº«n bÃªn dÆ°á»i.

### Äá»nh dáº¡ng URL[â](/docs/call-api/#Äá»nh-dáº¡ng-url "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")

Táº¥t cáº£ cÃ¡c truy váº¥n Äáº¿n Zalo Bot API **pháº£i ÄÆ°á»£c thá»±c hiá»n qua giao thá»©c HTTPS** vÃ cÃ³ Äá»nh dáº¡ng nhÆ° sau:
    
    
    https://bot-api.zaloplatforms.com/bot<BOT_TOKEN>/<functionName>  
    

**VÃ­ dá»¥** :
    
    
    https://bot-api.zaloplatforms.com/bot123456789:abc123xyz/getMe  
    

* * *

### PhÆ°Æ¡ng thá»©c HTTP há» trá»£[â](/docs/call-api/#phÆ°Æ¡ng-thá»©c-http-há»-trá»£ "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")

  * `GET`
  * `POST`



* * *

### CÃ¡ch truyá»n tham sá»[â](/docs/call-api/#cÃ¡ch-truyá»n-tham-sá» "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")

Zalo Bot há» trá»£ cáº£ 2 phÆ°Æ¡ng thá»©c HTTP GET vÃ POST cho táº¥t cáº£ cÃ¡c API, vá»i cÃ¡c cÃ¡ch Äá» truyá»n tham sá» nhÆ° sau:

  * **Chuá»i truy váº¥n URL (query string)**  
VÃ­ dá»¥: `...?chat_id=123456&text=Hello`

  * **`application/x-www-form-urlencoded`**  
Dáº¡ng form tiÃªu chuáº©n (dÃ¹ng vá»i POST ÄÆ¡n giáº£n)

  * **`application/json`**  
Gá»­i payload dáº¡ng JSON-object

  * **`multipart/form-data`**  
DÃ¹ng khi cáº§n **táº£i lÃªn file** nhÆ° áº£nh, tÃ i liá»u,...




Tuy nhiÃªn, báº¡n nÃªn cÃ¢n nháº¯c sá»­ dá»¥ng phÆ°Æ¡ng thá»©c **HTTP GET** cho cÃ¡c API dÃ¹ng Äá» **truy xuáº¥t dá»¯ liá»u** vÃ **POST** cho cÃ¡c API **dÃ¹ng Äá» thay Äá»i** (ghi/cáº­p nháº­t) thÃ´ng tin dá»¯ liá»u.

* * *

### Pháº£n há»i tá»« API[â](/docs/call-api/#pháº£n-há»i-tá»«-api "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")

Pháº£n há»i tá»« Zalo Bot API luÃ´n lÃ dáº¡ng **JSON-object** , gá»m cÃ¡c trÆ°á»ng thÃ´ng tin chÃ­nh sau:

TrÆ°á»ng| Ã nghÄ©a| `ok`| `true` náº¿u thÃ nh cÃ´ng, `false` náº¿u cÃ³ lá»i| `result`| Dá»¯ liá»u tráº£ vá» náº¿u thÃ nh cÃ´ng| `description`| MÃ´ táº£ lá»i ngáº¯n gá»n (náº¿u cÃ³)| `error_code`| MÃ£ lá»i há» thá»ng  
---|---  
  
* * *

### LÆ°u Ã½[â](/docs/call-api/#lÆ°u-Ã½ "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")

  * Táº¥t cáº£ truy váº¥n gá»­i Äáº¿n Zalo Bot API pháº£i sá»­ dá»¥ng encoding **UTF-8**.
  * CÃ¡c tÃªn **API (method name)** cÃ³ phÃ¢n biá»t chá»¯ hoa vÃ chá»¯ thÆ°á»ng.



[TrÆ°á»c](/docs/authorize/)[Káº¿ tiáº¿p](/docs/apis/getMe/)
