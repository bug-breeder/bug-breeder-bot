# HÆ°á»ng dáº«n sá»­ dá»¥ng Zalo Bot tÆ°Æ¡ng tÃ¡c vá»i NhÃ³m Chat | Zalo Bot Platform

TrÃªn trang nÃ y

# HÆ°á»ng dáº«n sá»­ dá»¥ng Zalo Bot tÆ°Æ¡ng tÃ¡c vá»i NhÃ³m Chat

[TrÆ°á»c](/docs/build-your-bot-with-webhook/)[Káº¿ tiáº¿p](/docs/error-code/)

Cáº­p nháº­t láº§n cuá»i: 17/12/2025

LÆ°u Ã½

TÃ­nh nÄng Äang trong giai Äoáº¡n thá»­ nghiá»m ná»i bá», sáº½ ÄÆ°á»£c ra máº¯t trong thá»i gian tá»i.

DÆ°á»i ÄÃ¢y lÃ hÆ°á»ng dáº«n chi tiáº¿t vá» cÃ¡ch ÄÆ°a Zalo Bot vÃ o hoáº¡t Äá»ng trong mÃ´i trÆ°á»ng nhÃ³m chat (Group) vÃ quy táº¯c tÆ°Æ¡ng tÃ¡c giá»¯a thÃ nh viÃªn vÃ Bot.

## Má»¥c tiÃªu[â](/docs/build-bot-interaction-with-group/#má»¥c-tiÃªu "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")

  * Hiá»u quy trÃ¬nh má»i Bot vÃ o nhÃ³m chat trÃªn Zalo App.
  * Náº¯m ÄÆ°á»£c cÆ¡ cháº¿ Bot nháº­n tin nháº¯n trong nhÃ³m
  * XÃ¡c Äá»nh ÄÆ°á»£c ID cá»§a nhÃ³m Äá» gá»­i pháº£n há»i.



## BÆ°á»c 1: Chuáº©n bá»[â](/docs/build-bot-interaction-with-group/#bÆ°á»c-1-chuáº©n-bá» "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")

TrÆ°á»c khi báº¯t Äáº§u, Äáº£m báº£o báº¡n ÄÃ£ hoÃ n thÃ nh viá»c táº¡o Bot vÃ thiáº¿t láº­p mÃ´i trÆ°á»ng (Webhook hoáº·c Polling) theo cÃ¡c hÆ°á»ng dáº«n trÆ°á»c:

  * [Táº¡o Bot vÃ láº¥y Token](/docs/create-bot/)
  * [XÃ¢y dá»±ng Bot vá»i Webhook](/docs/build-your-bot-with-webhook/) hoáº·c [Polling](/docs/build-your-bot/)



## BÆ°á»c 2: ThÃªm Bot vÃ o NhÃ³m Chat[â](/docs/build-bot-interaction-with-group/#bÆ°á»c-2-thÃªm-bot-vÃ o-nhÃ³m-chat "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")

Bot cáº§n ÄÆ°á»£c má»i vÃ o nhÃ³m chat Äá» cÃ³ thá» tÆ°Æ¡ng tÃ¡c vá»i cÃ¡c thÃ nh viÃªn trong nhÃ³m. Thá»±c hiá»n theo cÃ¡c bÆ°á»c sau Äá» thÃªm Bot vÃ o nhÃ³m:

![](/images/img_a.png)

**Chi tiáº¿t cÃ¡c bÆ°á»c:**

  1. **Láº¥y Link Bot:** Má» Mini app [Zalo Bot Creator](https://zalo.me/app/link/zapps/3082563950095582238/) chá»n bot cáº§n thÃªm vÃ o group Äá» vÃ o trang thÃ´ng tin cá»§a Bot
  2. **Chia sáº» vÃ o nhÃ³m:** á» má»¥c **"Má»i Bot vÃ o nhÃ³m"** nháº¥n nÃºt chia sáº» hoáº·c gá»­i link nÃ y vÃ o nhÃ³m chat mÃ báº¡n muá»n thÃªm Bot.
  3. **KÃ­ch hoáº¡t:** Táº¡i giao diá»n chat cá»§a nhÃ³m, trÆ°á»ng nhÃ³m nháº¥n vÃ o link Bot vá»«a gá»­i.
  4. **XÃ¡c nháº­n:** Má»t popup sáº½ hiá»n ra yÃªu cáº§u xÃ¡c nháº­n **"ThÃªm Bot vÃ o NhÃ³m"** , hÃ£y nháº¥n **XÃ¡c nháº­n**.
  5. **HoÃ n táº¥t:** Bot sáº½ gá»­i tin nháº¯n chÃ o má»«ng hoáº·c thÃ´ng bÃ¡o ÄÃ£ tham gia nhÃ³m thÃ nh cÃ´ng.



## BÆ°á»c 3: TÆ°Æ¡ng tÃ¡c vá»i Bot trong NhÃ³m[â](/docs/build-bot-interaction-with-group/#bÆ°á»c-3-tÆ°Æ¡ng-tÃ¡c-vá»i-bot-trong-nhÃ³m "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")

Sau khi bot ÄÆ°á»£c thÃªm thÃ nh cÃ´ng vÃ o group thÃ¬ cÃ¡c thÃ nh viÃªn cÃ³ thá» tÆ°Æ¡ng tÃ¡c vá»i bot theo cÃ¡ch sau.

  * **CÃ¡c tin nháº¯n tráº£ lá»i trá»±c tiáº¿p Äáº¿n tin nháº¯n cá»§a bot (reply message):** Bot sáº½ nháº­n ÄÆ°á»£c sá»± kiá»n khi cÃ³ ngÆ°á»i dÃ¹ng "Tráº£ lá»i" (Quote) má»t tin nháº¯n mÃ Bot ÄÃ£ gá»­i trÆ°á»c ÄÃ³.
  * **CÃ¡c tin nháº¯n mÃ bot ÄÆ°á»£c nháº¯c Äáº¿n (mention):** Bot sáº½ nháº­n ÄÆ°á»£c sá»± kiá»n khi ngÆ°á»i dÃ¹ng gÃµ `@` vÃ chá»n tÃªn cá»§a Bot trong tin nháº¯n.



### Xá»­ lÃ½ dá»¯ liá»u Webhook[â](/docs/build-bot-interaction-with-group/#xá»­-lÃ½-dá»¯-liá»u-webhook "ÄÆ°á»ng dáº«n trá»±c tiáº¿p Äáº¿n {heading}")

Khi sá»± kiá»n xáº£y ra, Bot sáº½ nháº­n ÄÆ°á»£c tin nháº¯n cÃ³ cáº¥u trÃºc dá»¯ liá»u JSON gá»­i vá» Server. Vui lÃ²ng tham kháº£o cáº¥u trÃºc máº«u **[táº¡i ÄÃ¢y](/docs/webhook/#sample-response)**.

**LÆ°u Ã½ khi xá»­ lÃ½:**

  * **ID cá»§a group** sáº½ ÄÆ°á»£c láº¥y á» trÆ°á»ng `chat.id` trong dá»¯ liá»u nháº­n vá».
  * Bot cÃ³ thá» sá»­ dá»¥ng giÃ¡ trá» `chat.id` nÃ y Äá» gá»­i API pháº£n há»i tin nháº¯n vÃ o ÄÃºng nhÃ³m chat ÄÃ³.



[TrÆ°á»c](/docs/build-your-bot-with-webhook/)[Káº¿ tiáº¿p](/docs/error-code/)
