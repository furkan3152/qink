# Yayın rehberi

Sıra önemli. Baştan sona git, adım atlama. Kontratları kurmak için tarayıcı cüzdanın yeter, komut satırı gerekmez.

## 0. Önce şunlara karar ver

- **Fiyat.** OpenSea ilk satıştan %10 alır. Ink'teki benzer koleksiyonlar çoğunlukla ücretsiz ile 0,001 ETH arasında çıktı.
- **Cüzdan.** Koleksiyonun sahibi olacak yeni bir cüzdan aç. İçinde Ink ağında biraz ETH olsun. Kontratları da OpenSea Studio'yu da bu cüzdanla açacaksın.
- **Ödeme adresi.** Mint gelirinin gideceği adres. Aynı cüzdan da olur.
- **Tarih.** Ink'in planlanan ağ güncellemesi 11 Ocak 2027, 16.00 UTC civarı. Mint'i o güne koyma.
- **İsim.** Ink'te "Quantink" adında başka bir kedi koleksiyonu var. ABD'de "QINK" için marka hakkı iddia eden bir baskı firması da var. Duyurmadan önce bir bilene sor.

## 1. Resimleri IPFS'e yükle

Bilgisayarında Node 22 kurulu olmalı.

```bash
cd art && node tools/pack.mjs pictures
```

Çıkan `art/dist/pictures` klasörünü (yaklaşık 400 MB, 10.000 dosya) Pinata gibi bir hizmete klasör olarak yükle. Ücretsiz plan bu kadar dosyaya yetmeyebilir, önce sınırına bak. Sana bir CID verecek. Onu ve sitenin adresini yaz:

```bash
node tools/pack.mjs metadata ipfs://RESIM_CID https://SITE_ADRESI
```

Çıkan `art/dist/metadata` klasörünü de yükle, ikinci CID'yi al. Komutun son satırındaki `provenance` değerini sakla.

## 2. Kontratları kur

Sitede `/desk` sayfasını aç, cüzdanı bağla ve sırayla bas: kanarya, kediler, denetçi, mahzen, bağla. Kanaryanın ödülü geri alınamaz, 0 da yazabilirsin.

Aynı sayfada resimleri yaz:

| Alan | Değer |
|---|---|
| Islak kedi | `ipfs://METADATA_CID/wet` |
| Asıl klasör | `ipfs://METADATA_CID/` (sondaki `/` şart) |
| Parmak izi | 1. adımdaki `provenance` değeri. İlk mint'ten sonra yazılamaz |

Her kontratın yanındaki **Doğrulama dosyası**nı indir, **doğrulama sayfası**nı aç. Orada "Standard JSON input" seçeneğini, derleyici olarak `v0.8.38` sürümünü seçip dosyayı yükle.

## 3. OpenSea Studio

1. `opensea.io/studio` adresine **aynı cüzdanla** gir. Kediler kontratının adresini aratıp koleksiyon ayarlarını aç.
2. Ad, açıklama ve görseller `brand/` klasöründe. `avatar.png` logo, `banner.png` masaüstü kapağı, `banner-phone.png` telefon kapağı, `preview-1` ile `preview-4` örnekler.
3. Royalty oranını yaz. **"Enforce" seçeneğini açma:** kasaya girişi ve çıkışı engelleyebilir.
4. Drop'u kur: fiyat, başlangıç ve bitiş, cüzdan başına sınır, ödeme adresi. Birden çok aşama varsa cüzdan sınırları toplanır.
5. Mint sırasında arzı da fiyatı da yükseltme.

**Önce prova yap.** Kurulum, mint, kurutma ve kasa, Ink ağının bir kopyasında gerçek SeaDrop kontratıyla denendi ve geçti. Denenemeyen tek yer Studio'nun kendisi: kendi kurduğun kontratı nasıl tanıdığı. Koleksiyonu duyurmadan önce masadan ayrı bir deneme takımı kur, Studio'da aç, bir tane mint et, kasaya koy, geri al. Studio kontratı görmezse duyuruyu yapma.

## 4. Siteyi canlıya al

Masadaki "Siteyi aç" kutusunu kopyala, `site/src/deployed.json` dosyasına yapıştır, `opensea` alanına koleksiyon sayfanın adresini yaz ve gönder. Site o an zinciri okumaya başlar ama hiçbir kapı kendiliğinden açılmaz.

Kapıları sen açarsın. `site/src/doors.ts` dosyasında ilgili kelimeyi `true` yap ve gönder:

| Kelime | Ne açılır | Ne zaman |
|---|---|---|
| `cats` | 3.333 kedinin galerisi | Şu an açık |
| `mint` | Ana sayfadaki mint düğmesi | OpenSea sayfası hazır olunca. `opensea` boşsa açılmaz |
| `vaults` | Gerçek kasalar | Kediler kuruyunca |
| `canary` | Kanaryanın ödülü | Kanarya kontratı kurulunca |
| `practice` | Deneme kasası | Şu an kapalı. İstersen kasalardan önce açabilirsin |

`vaults` kapalıyken en alt katta şantiye var: kedi kasayı inşa ediyor. `vaults` açılınca yerine bitmiş mahzen gelir, ama önce o odadaki kedinin kareleri `site/scripts/cast.mjs` ile hazırlanmalı. Yoksa site kediyi canlı çizer ve telefonlarda takılır.

Site `https://qinks.app` adresinde, Render'dan yayınlanıyor. Alan adı ve DNS Cloudflare'de. Güvenlik kuralları sayfanın içinde de var, o yüzden Render'da da geçerli. Site oradan yayında kalabilir.

### Mint listesi (gece vardiyası)

Bunun kapısı kodda değil, `/admin` sayfasında.

1. `/admin` sayfasına giriş koduyla gir, **Cüzdanımı ekle**ye bas ve imzala. Kod o anda kapanır, bundan sonra yalnızca cüzdanla girilir. Ekipten başkasını adresiyle eklersin.
2. Duyuruyu X'te paylaş (`docs/x.md`), linkini kutuya yapıştır, **Listeyi aç**a bas.
3. Otomatik kontrol yalnızca insan mı bot mu diye bakar, WL vermez. Sunucu iki gönderinin yazılan kullanıcı adına ait olduğunu ve bizim gönderimizle ilgili olduğunu X'e sorar. Doğruysa **İnsan** olur. X'in göstermediği gönderiler **Belirsiz**de kalır ve beş dakikada bir beşer beşer yeniden sorulur. Emin olduğun kişiyi **İnsan** düğmesiyle kendin geçirirsin.
4. WL'yi sen dağıtırsın: **İnsan** sekmesinde tek tek **WL ver**e ya da **Ekrandakilere WL ver**e bas. Bota ve belirsize WL verilemez, toplam 1.111 kişide durur. Herkes durumunu `/check` sayfasında kullanıcı adıyla görür: insan olan "Not a bot" kartını, WL verilen "On the list" kartını alır.
5. **WL verilen cüzdanlar** düğmesi listeyi dosya olarak indirir, OpenSea Studio'daki ön mint aşamasına onu yüklersin.

Sunucu `list/` klasöründe, Cloudflare'de çalışıyor. Site yeni bir alan adına taşınırsa yeni adresi sunucudaki `SITES` değerine ekle, yoksa başvurular reddedilir.

## 5. Mint bitince

1. Masada **Başlat**: mint kapanır, sırayı belirleyecek blok seçilir. 3.333'ten az çıktıysa sayı orada kalır.
2. Bir iki dakika sonra **Kurut**: yüzler ortaya çıkar. Birkaç saat içinde basmayı unutma, çok gecikirse yeni blok seçilir.
3. OpenSea'de resimler eski kalırsa koleksiyonu yenilet.
4. Ink'in kendi listesine başvur: `tally.so/r/rDB4yM`

## Söyleme, söyle

- Söyleme: "hack'lenemez", "kuantuma karşı %100 güvenli", "OpenSea/Ink/Kraken ortağıyız".
- Söyle: "Kasa, FIPS 205 imzasıyla açılıyor. Kontratlar henüz bağımsız denetimden geçmedi."

Kasalara büyük para konmadan önce bağımsız bir denetim yaptır. Bu, bu projedeki en önemli eksik.
