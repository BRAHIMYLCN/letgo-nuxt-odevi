/**
 * Örnek veriyi üretir: npm run seed
 * Çıktı her çalıştırmada aynıdır (rastgelelik yok), bu yüzden data/ klasörü repoda durur.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import type {
  Brand,
  Campaign,
  Category,
  Product,
  ProductCondition,
  ProductVariant,
  Review,
  SeedRow,
  Seller,
  VariantKey,
} from '../types'
import { slugify } from './text'

const NOW = Date.parse('2026-12-25T12:00:00Z')
const HOUR = 3_600_000
const ago = (hours: number) => new Date(NOW - hours * HOUR).toISOString()

const CONDITION: Record<string, ProductCondition> = { s: 'sifir', y: 'yeni-gibi', i: 'iyi', o: 'orta' }
const CONDITION_TEXT: Record<ProductCondition, string> = {
  sifir: 'Ürün sıfırdır, kutusu açılmamıştır.',
  'yeni-gibi': 'Çok az kullanıldı, gözle görülür izi yok.',
  iyi: 'Temiz kullanıldı, ufak kullanım izleri olabilir.',
  orta: 'Kullanım izleri vardır, fotoğraflardan görebilirsiniz.',
}

const categories: Omit<Category, 'productCount'>[] = [
  { slug: 'araba', name: 'Araba', color: '#e1f1ff', image: 'g63-1.webp' },
  { slug: 'telefon', name: 'Telefon', color: '#ffe3e8', image: 'iphone-16-pro-max.webp' },
  { slug: 'elektronik', name: 'Elektronik', color: '#ebe4ff', image: 'ps5.webp' },
  { slug: 'ev-yasam', name: 'Ev & Yaşam', color: '#e2f8f4', image: 'salon-1.webp' },
  { slug: 'motosiklet', name: 'Motosiklet', color: '#ffe7dd', image: 'motor-naked.svg' },
  { slug: 'giyim-aksesuar', name: 'Giyim & Aksesuar', color: '#fff3c4', image: 'ceket-siyah.svg' },
  { slug: 'anne-bebek-oyuncak', name: 'Anne & Bebek & Oyuncak', color: '#ffe9f5', image: 'bebek-arabasi.webp' },
  { slug: 'antika', name: 'Antika', color: '#f3eadb', image: 'gramofon.svg' },
  { slug: 'pet-shop', name: 'Pet Shop', color: '#e8f6dc', image: 'kedi-evi.svg' },
  { slug: 'spor-outdoor', name: 'Spor & Outdoor', color: '#dff3ee', image: 'bisiklet.webp' },
].map((c) => ({ ...c, image: `/images/urunler/${c.image}` }))

const brandNames = [
  'Mercedes-Benz', 'Volkswagen', 'Renault', 'Togg', 'Toyota', 'Apple', 'Samsung', 'Xiaomi', 'Asus', 'Sony',
  'LG', 'Canon', 'JBL', 'IKEA', 'Arçelik', 'Philips', 'Dyson', 'Honda', 'Yamaha', 'Vespa', 'Nike', 'Adidas',
  'Mavi', 'Casio', 'Chicco', 'LEGO', 'Royal Canin', 'Bianchi', 'Quechua', 'Diğer',
]
const brands: Omit<Brand, 'productCount'>[] = brandNames.map((name) => ({ slug: slugify(name), name }))

const SELLERS: [name: string, memberSince: number, rating: number, verified: boolean][] = [
  ['Mehmet K.', 2024, 4.8, true], ['Zeynep A.', 2022, 4.9, true], ['Burak T.', 2025, 4.2, false],
  ['Elif S.', 2021, 5, true], ['Can Y.', 2023, 4.5, false], ['Derya Ö.', 2020, 4.7, true],
  ['Kerem D.', 2026, 4, false], ['Selin B.', 2023, 4.6, true], ['Hakan U.', 2019, 4.4, true],
  ['Ayşe N.', 2024, 4.9, false], ['Oğuz P.', 2022, 4.3, false], ['İrem C.', 2025, 4.8, true],
]
const sellers = SELLERS.map(
  ([name, memberSince, rating, verified], i): Seller => ({ id: `s${i + 1}`, name, memberSince, rating, verified }),
)

const VARIANTS: Record<VariantKey, [group: string, options: [label: string, diff: number, inStock?: boolean][]]> = {
  hafiza: ['Hafıza', [['128 GB', 0], ['256 GB', 3000], ['512 GB', 8000, false]]],
  ram: ['Bellek', [['16 GB', 0], ['32 GB', 6500]]],
  beden: ['Beden', [['S', 0], ['M', 0], ['L', 0], ['XL', 0, false]]],
  numara: ['Numara', [['40', 0], ['41', 0], ['42', 0, false], ['43', 0]]],
  renk: ['Renk', [['Siyah', 0], ['Beyaz', 0], ['Lacivert', 0]]],
}

const rows: Record<string, SeedRow[]> = {
  araba: [
    ['Mercedes-Benz G63 AMG', 'Mercedes-Benz', 30000000, 0, 'y', 'İstanbul', 'g63-1.webp g63-2.webp', 'Garaj arabası, bütün bakımları yetkili serviste yapıldı.'],
    ['Volkswagen Golf 1.5 TSI 2022', 'Volkswagen', 1620000, 1690000, 'i', 'Ankara', 'hatchback-mavi.svg', '48.000 km, değişen parçası yok, iki lokal boyası var.'],
    ['Volkswagen Passat 1.6 TDI 2018', 'Volkswagen', 1385000, 0, 'i', 'Bursa', 'sedan-gri.svg', 'Aile aracıdır, triger seti yeni değişti.'],
    ['Renault Clio Touch 2021', 'Renault', 985000, 0, 'i', 'İzmir', 'hatchback-kirmizi.svg', 'Şehir içinde kullanıldı, kış lastikleriyle verilecek.'],
    ['Renault Megane Sedan 2019', 'Renault', 1090000, 1150000, 'i', 'Konya', 'sedan-beyaz.svg', 'Otomatik vites, sigara içilmedi.'],
    ['Togg T10X Uzun Menzil', 'Togg', 1890000, 0, 'y', 'Ankara', 'suv-mavi.svg', 'Sekiz aylık, garantisi devam ediyor, ev tipi şarj ünitesi dahil.'],
    ['Toyota Corolla Hybrid 2023', 'Toyota', 1575000, 0, 'y', 'Antalya', 'sedan-lacivert.svg', 'Şehir içinde 4 litre yakıyor, servis bakımlı.'],
    ['Toyota C-HR 2020', 'Toyota', 1460000, 1520000, 'i', 'Eskişehir', 'suv-kirmizi.svg', 'Geri görüş kamerası ve ısıtmalı koltuk var.'],
    ['Mercedes-Benz C200 2017', 'Mercedes-Benz', 2240000, 0, 'i', 'İstanbul', 'sedan-siyah.svg', 'Hasar kaydı 12.000 TL, ekspertiz raporu hazır.'],
    ['Renault 12 Toros 1996', 'Renault', 215000, 0, 'o', 'Kayseri', 'sedan-kirmizi.svg', 'Motoru sağlam, kaportasında yaşına göre izler var.'],
  ],
  telefon: [
    ['iPhone 16 Pro Max', 'Apple', 78500, 84000, 'y', 'İstanbul', 'iphone-16-pro-max.webp', 'Pil sağlığı yüzde 98, kutusu ve faturası duruyor.', ['hafiza']],
    ['Samsung Galaxy S25 FE', 'Samsung', 30500, 0, 'y', 'Yalova', 's25-fe-1.webp s25-fe-2.webp s25-fe-3.webp s25-fe-4.webp', 'Faturası mevcut, hiçbir sıkıntısı yok.', ['hafiza', 'renk']],
    ['iPhone 13', 'Apple', 27900, 0, 'i', 'Ankara', 'telefon-mavi.svg', 'Pil sağlığı yüzde 86, ekranında çizik yok.', ['hafiza']],
    ['iPhone 11', 'Apple', 15750, 17000, 'o', 'Adana', 'telefon-siyah.svg', 'Arka camında ince bir çizik var, her şeyi çalışıyor.'],
    ['Samsung Galaxy A55', 'Samsung', 16200, 0, 'i', 'İzmir', 'telefon-mor.svg', 'Kılıf ve ekran koruyucuyla kullanıldı.', ['renk']],
    ['Samsung Galaxy Z Flip', 'Samsung', 24500, 28000, 'i', 'Bursa', 'telefon-mor.svg', 'Menteşesi sağlam, iç ekranı kusursuz.'],
    ['Xiaomi Redmi Note 14', 'Xiaomi', 11900, 0, 's', 'Gaziantep', 'telefon-siyah.svg', 'Hediye geldi, kullanılmadı.', ['hafiza', 'renk']],
    ['Xiaomi 14T Pro', 'Xiaomi', 26750, 29500, 'y', 'İstanbul', 'telefon-mavi.svg', 'Üç aylık, 120W şarj aletiyle birlikte.'],
    ['iPhone Şeffaf Kılıf', 'Apple', 450, 600, 's', 'Mersin', 'kilif.svg', 'MagSafe uyumlu, farklı modeller için de var.'],
    ['Samsung 45W Hızlı Şarj Aleti', 'Samsung', 690, 0, 's', 'Denizli', 'sarj.svg', 'Orijinal, kablosu dahil.'],
  ],
  elektronik: [
    ['Asus ROG Strix G16', 'Asus', 80000, 88000, 'y', 'Ankara', 'asus-rog-1.webp asus-rog-2.webp', 'RTX ekran kartlı, bütün oyunları rahat açıyor.', ['ram']],
    ['MacBook Pro 16"', 'Apple', 62500, 0, 'i', 'İstanbul', 'macbook-pro.webp', 'Yazılımcıdan, pil döngüsü 210.', ['ram']],
    ['PlayStation 5 Pro', 'Sony', 41900, 0, 'y', 'Kocaeli', 'ps5.webp', 'Tek kolla satılık, yanında iki oyun hediye.'],
    ['Sony WH-1000XM5 Kulaklık', 'Sony', 9800, 11500, 'y', 'İzmir', 'kulaklik.svg', 'Gürültü engelleme harika, çantası duruyor.', ['renk']],
    ['LG 55" OLED Televizyon', 'LG', 38500, 43000, 'i', 'Antalya', 'televizyon.svg', 'Taşınma nedeniyle satılık, duvar aparatı dahil.'],
    ['Canon EOS 250D Fotoğraf Makinesi', 'Canon', 21400, 0, 'i', 'Eskişehir', 'fotograf-makinesi.svg', '18-55 lens, çanta ve 64 GB kartla birlikte.'],
    ['JBL Charge 5 Hoparlör', 'JBL', 4650, 5200, 'y', 'Samsun', 'hoparlor.svg', 'Suya dayanıklı, pili bütün gün gidiyor.', ['renk']],
    ['Samsung Galaxy Tab S9', 'Samsung', 19800, 0, 'i', 'Trabzon', 'tablet.svg', 'Kalemi içinde, not almak için birebir.'],
    ['LG 27" Oyuncu Monitörü', 'LG', 8900, 9900, 'i', 'Bursa', 'monitor.svg', '165 Hz, ölü pikseli yok.'],
    ['Sony DualSense Oyun Kolu', 'Sony', 2350, 0, 'i', 'Ankara', 'oyun-kolu.svg', 'Analoglarında kayma yok.'],
  ],
  'ev-yasam': [
    ['L Koltuk Takımı', 'Diğer', 8000, 0, 'i', 'Yalova', 'l-koltuk.webp', 'Kılıfları yıkanabiliyor, evcil hayvansız evden.'],
    ['Modern Salon Takımı', 'Diğer', 46500, 52000, 'y', 'İstanbul', 'salon-1.webp', 'İkili, üçlü ve berjer; sehpası dahil.'],
    ['İskandinav Oturma Grubu', 'IKEA', 27500, 0, 'i', 'İzmir', 'salon-2.webp', 'Ahşap ayaklı, minderleri yeni yıkandı.'],
    ['Arçelik Hamur Yoğurma Makinesi', 'Arçelik', 5400, 6300, 'y', 'Konya', 'hamur-makinesi.webp', 'İki kez kullanıldı, bütün uçları duruyor.'],
    ['Philips Saç Kurutma Makinesi', 'Philips', 1150, 0, 'y', 'Ankara', 'fon-1.webp fon-2.webp', 'Üç ısı kademeli, difüzörüyle birlikte.'],
    ['IKEA Çalışma Masası', 'IKEA', 2900, 0, 'i', 'Eskişehir', 'masa.svg', 'Öğrenci evinden, 120x60 cm, sökülüp verilir.'],
    ['Dyson V11 Kablosuz Süpürge', 'Dyson', 14900, 17500, 'i', 'Bursa', 'supurge.svg', 'Filtresi yeni değişti, dört başlığı var.'],
    ['Arçelik No-Frost Buzdolabı', 'Arçelik', 13500, 0, 'i', 'Adana', 'buzdolabi.svg', 'A sınıfı, asansörlü binadan teslim.'],
    ['Philips Espresso Makinesi', 'Philips', 11200, 12900, 'y', 'Muğla', 'kahve-makinesi.svg', 'Kireç temizliği yapıldı, sütlü içecek de yapıyor.'],
    ['IKEA Lambader', 'IKEA', 780, 0, 'i', 'Kocaeli', 'lambader.svg', 'Ampulü üzerinde, 160 cm boyunda.'],
  ],
  motosiklet: [
    ['Honda PCX 125 2023', 'Honda', 148000, 0, 'y', 'İzmir', 'scooter-gri.svg', '6.200 km, arka çanta ve koruma demiri takılı.'],
    ['Yamaha MT-07 2021', 'Yamaha', 425000, 445000, 'i', 'İstanbul', 'motor-naked.svg', 'Düşmesi yok, lastikleri yeni.'],
    ['Vespa Primavera 150', 'Vespa', 239000, 0, 'y', 'Antalya', 'scooter-mint.svg', 'Hafta sonu kullanıldı, kapalı garajda duruyor.'],
    ['Honda CB650R', 'Honda', 468000, 0, 'y', 'Ankara', 'motor-kirmizi.svg', 'Quickshifter var, bakımı yeni yapıldı.'],
    ['Yamaha NMAX 155 2022', 'Yamaha', 162500, 170000, 'i', 'Mersin', 'scooter-mavi.svg', 'Kuryelikte kullanılmadı, tek sahibinden.'],
    ['Yamaha WR250F Cross', 'Yamaha', 298000, 0, 'o', 'Denizli', 'motor-cross.svg', 'Arazi motorudur, plakası yoktur.'],
    ['Kapalı Motosiklet Kaskı', 'Diğer', 3200, 3900, 'y', 'Bursa', 'kask.svg', 'Güneş vizörlü, hiç darbe almadı.', ['beden']],
    ['Yazlık Motosiklet Eldiveni', 'Diğer', 850, 0, 's', 'İzmir', 'eldiven.svg', 'Dokunmatik ekran uyumlu, etiketi üzerinde.', ['beden']],
    ['Honda Activa 125', 'Honda', 96000, 0, 'i', 'Gaziantep', 'scooter-kirmizi.svg', 'Az yakar, muayenesi yeni.'],
    ['Motosiklet Montu Korumalı', 'Diğer', 4100, 4800, 'i', 'Ankara', 'ceket-siyah.svg', 'Dirsek ve omuz korumaları içinde.', ['beden']],
  ],
  'giyim-aksesuar': [
    ['Nike Air Force 1', 'Nike', 2650, 3400, 'y', 'İstanbul', 'ayakkabi-beyaz.svg', 'İki kez giyildi, kutusuyla.', ['numara']],
    ['Adidas Koşu Ayakkabısı', 'Adidas', 1900, 0, 'i', 'Ankara', 'ayakkabi-mavi.svg', 'Tabanı hiç aşınmadı.', ['numara']],
    ['Mavi Kot Ceket', 'Mavi', 890, 1250, 'i', 'İzmir', 'ceket-kot.svg', 'Oversize kalıp, rengi solmadı.', ['beden']],
    ['Mavi Slim Fit Jean', 'Mavi', 650, 0, 'i', 'Bursa', 'jean.svg', 'Boyu kısaltılmadı.', ['beden']],
    ['Siyah Deri Ceket', 'Diğer', 3800, 4600, 'i', 'İstanbul', 'ceket-siyah.svg', 'Gerçek deri, astarı sağlam.', ['beden']],
    ['Casio Vintage Kol Saati', 'Casio', 1350, 0, 'y', 'Eskişehir', 'kol-saati.svg', 'Pili yeni, kayışı çizilmemiş.'],
    ['Nike Spor Çanta', 'Nike', 980, 1200, 'i', 'Kayseri', 'canta-spor.svg', 'Ayakkabı bölmesi var.'],
    ['Deri Omuz Çantası', 'Diğer', 1450, 0, 'y', 'Antalya', 'canta-deri.svg', 'El yapımı, iç cebi fermuarlı.'],
    ['Polarize Güneş Gözlüğü', 'Diğer', 720, 950, 's', 'Muğla', 'gozluk.svg', 'Kılıfı ve bezi yanında.'],
    ['Çiçekli Yazlık Elbise', 'Diğer', 540, 0, 'y', 'Adana', 'elbise.svg', 'Bir düğünde giyildi, kuru temizlemesi yapıldı.', ['beden']],
  ],
  'anne-bebek-oyuncak': [
    ['Travel Sistem Bebek Arabası', 'Chicco', 9750, 11900, 'i', 'İstanbul', 'bebek-arabasi.webp', 'Ana kucağı dahil, tekerleri sessiz.'],
    ['Chicco Mama Sandalyesi', 'Chicco', 3400, 0, 'i', 'Ankara', 'mama-sandalyesi.svg', 'Yüksekliği ayarlanıyor, katlanınca az yer kaplıyor.'],
    ['Ahşap Anne Yanı Beşik', 'Chicco', 4200, 4900, 'y', 'İzmir', 'besik.svg', 'Altı ay kullanıldı, yatağı temiz.'],
    ['LEGO Büyük Yaratıcı Kutu', 'LEGO', 1650, 0, 'y', 'Bursa', 'lego.svg', '790 parça, eksiği yok.'],
    ['LEGO Yarış Arabası Seti', 'LEGO', 2900, 3500, 's', 'Kocaeli', 'oyuncak-araba.svg', 'Kapalı kutu, hediyelik.'],
    ['Kumandalı Oyuncak Araba', 'Diğer', 890, 0, 'i', 'Samsun', 'oyuncak-araba.svg', 'Şarj edilebilir pilli, iki hızlı.'],
    ['Büyük Boy Peluş Ayı', 'Diğer', 750, 900, 'y', 'Denizli', 'pelus-ayi.svg', '90 cm, yıkandı ve paketlendi.'],
    ['Philips Bebek Telsizi', 'Philips', 1980, 0, 'i', 'Konya', 'bebek-telsizi.svg', 'Kapsama alanı geniş, adaptörü var.'],
    ['Ahşap Yapboz Seti', 'Diğer', 320, 0, 'y', 'Eskişehir', 'yapboz.svg', 'Üç yaş ve üzeri, altı farklı resim.'],
    ['Üç Tekerlekli Çocuk Bisikleti', 'Diğer', 1750, 2100, 'i', 'Trabzon', 'cocuk-bisikleti.svg', 'Ebeveyn kontrol kolu var.'],
  ],
  antika: [
    ['Pirinç Borulu Gramofon', 'Diğer', 18500, 0, 'i', 'İstanbul', 'gramofon.svg', 'Çalışır durumda, üç taş plak hediye.'],
    ['1960 Model Lambalı Radyo', 'Philips', 6200, 0, 'o', 'İzmir', 'radyo.svg', 'Ses veriyor, ahşap kasası orijinal.'],
    ['Sarkaçlı Duvar Saati', 'Diğer', 7400, 8200, 'i', 'Ankara', 'duvar-saati.svg', 'Yarım saatte bir çalıyor, bakımı yapıldı.'],
    ['El Boyaması Porselen Vazo', 'Diğer', 3900, 0, 'i', 'Kütahya', 'vazo.svg', 'Çatlağı yok, altında imzası var.'],
    ['Mekanik Daktilo', 'Diğer', 4800, 5500, 'i', 'Bursa', 'daktilo.svg', 'Türkçe klavye, şeridi yeni.'],
    ['Körüklü Fotoğraf Makinesi', 'Diğer', 5300, 0, 'o', 'Eskişehir', 'fotograf-makinesi.svg', 'Dekor ya da koleksiyon için.'],
    ['45\'lik Plak Koleksiyonu', 'Diğer', 2600, 0, 'i', 'İstanbul', 'plak.svg', '35 adet Türkçe plak, kapakları tam.'],
    ['Bakır Cezve Takımı', 'Diğer', 1900, 2300, 'i', 'Gaziantep', 'cezve.svg', 'El dövmesi, yeni kalaylandı.'],
    ['Eski Gaz Lambası', 'Diğer', 1350, 0, 'o', 'Kayseri', 'gaz-lambasi.svg', 'Camı orijinal, fitili değişti.'],
    ['Osmanlı Tarzı Sandık', 'Diğer', 9800, 11000, 'i', 'Konya', 'sandik.svg', 'Ceviz ağacı, kilidi çalışıyor.'],
  ],
  'pet-shop': [
    ['Tırmalamalı Kedi Evi', 'Diğer', 1850, 2300, 'y', 'İstanbul', 'kedi-evi.svg', 'Üç katlı, bizimki hiç ilgilenmedi.'],
    ['60 Litre Akvaryum Seti', 'Diğer', 2700, 0, 'i', 'Ankara', 'akvaryum.svg', 'Filtre, ısıtıcı ve aydınlatması var.'],
    ['Royal Canin Kedi Maması 10 kg', 'Royal Canin', 2450, 2800, 's', 'İzmir', 'mama-kedi.svg', 'Kapalı paket, son kullanma 2027.'],
    ['Royal Canin Köpek Maması 15 kg', 'Royal Canin', 3300, 0, 's', 'Bursa', 'mama-kopek.svg', 'Yanlış alındı, paketi açılmadı.'],
    ['Kedi Taşıma Çantası', 'Diğer', 690, 0, 'i', 'Antalya', 'tasima-cantasi.svg', 'Uçak kabinine uygun boyutta.'],
    ['Ayarlanabilir Köpek Tasması', 'Diğer', 280, 350, 's', 'Mersin', 'tasma.svg', 'Orta ve büyük ırklar için.', ['renk']],
    ['Ahşap Köpek Kulübesi', 'Diğer', 3600, 0, 'i', 'Muğla', 'kulube.svg', 'Su geçirmez çatılı, sökülebilir.'],
    ['Muhabbet Kuşu Kafesi', 'Diğer', 950, 0, 'i', 'Adana', 'kafes.svg', 'Yemlik ve salıncağı içinde.'],
    ['Otomatik Mama Kabı', 'Xiaomi', 1990, 2400, 'y', 'Kocaeli', 'mama-kabi.svg', 'Telefondan saat kuruluyor.'],
    ['Kedi Oyuncak Seti', 'Diğer', 190, 0, 's', 'Samsun', 'kedi-oyuncak.svg', 'Olta, top ve fareden oluşan 6 parça.'],
  ],
  'spor-outdoor': [
    ['Bianchi Dağ Bisikleti', 'Bianchi', 5500, 0, 'i', 'Eskişehir', 'bisiklet.webp', '27.5 jant, 21 vites, zinciri yeni yağlandı.'],
    ['Bianchi Şehir Bisikleti', 'Bianchi', 7200, 8000, 'y', 'İzmir', 'sehir-bisikleti.svg', 'Sepetli, çamurluğu ve ışığı var.'],
    ['Katlanır Koşu Bandı', 'Diğer', 12800, 14500, 'i', 'Ankara', 'kosu-bandi.svg', '110 kg taşıma, eğim ayarlı.'],
    ['Ayarlanabilir Dambıl Seti 20 kg', 'Diğer', 2150, 0, 'y', 'Bursa', 'dambil.svg', 'İki bar ve sekiz ağırlık.'],
    ['Quechua 3 Kişilik Kamp Çadırı', 'Quechua', 2890, 3400, 'i', 'Muğla', 'cadir.svg', 'İki dakikada kuruluyor, su almıyor.'],
    ['Quechua 50 Litre Trekking Çantası', 'Quechua', 1650, 0, 'y', 'Trabzon', 'canta-sirt.svg', 'Yağmurluğu cebinde.'],
    ['Adidas Futbol Topu', 'Adidas', 790, 990, 's', 'Samsun', 'futbol-topu.svg', '5 numara, halı saha için uygun.'],
    ['Tenis Raketi', 'Diğer', 1450, 0, 'i', 'Antalya', 'raket.svg', 'Kordajı yeni yapıldı, kılıfıyla.'],
    ['Kaykay', 'Diğer', 1100, 1350, 'i', 'İstanbul', 'kaykay.svg', 'Kanada akçaağacı, rulmanları temiz.'],
    ['Pilates Matı ve Bant Seti', 'Diğer', 420, 0, 's', 'Denizli', 'mat.svg', '10 mm kalınlık, üç dirençli bant.', ['renk']],
  ],
}

const FEATURED = new Set([
  'iPhone 16 Pro Max', 'Bianchi Dağ Bisikleti', 'Mercedes-Benz G63 AMG', 'Asus ROG Strix G16',
  'L Koltuk Takımı', 'PlayStation 5 Pro', 'Samsung Galaxy S25 FE', 'Travel Sistem Bebek Arabası',
])

const brandSlugs = new Set(brands.map((b) => b.slug))

const products: Product[] = Object.entries(rows).flatMap(([categorySlug, list], c) =>
  list.map(([title, brand, price, oldPrice, condition, city, images, note, variants = []], i): Product => {
    // Her kategoriye 100 numara ayrılır; sona ilan eklemek öteki ilanların numarasını değiştirmez
    const id = c * 100 + i + 1
    const order = c * 10 + i + 1
    const state = CONDITION[condition]
    if (!state || !brandSlugs.has(slugify(brand))) throw new Error(`Hatalı satır: ${title}`)
    return {
      id,
      slug: `${slugify(title)}-${id}`,
      title,
      description: `${note} ${CONDITION_TEXT[state]}`,
      categorySlug,
      brandSlug: slugify(brand),
      price,
      oldPrice: oldPrice || null,
      condition: state,
      city,
      images: images.split(' ').map((file) => `/images/urunler/${file}`),
      variants: variants.flatMap((key): ProductVariant[] => {
        const [group, options] = VARIANTS[key]
        return options.map(([label, priceDiff, inStock = true]) => ({
          id: slugify(`${group} ${label}`),
          group,
          label,
          priceDiff,
          inStock,
        }))
      }),
      sellerId: `s${((order * 7) % sellers.length) + 1}`,
      // Araç ve büyük eşya kargoyla gitmez
      freeShipping: price < 15000 && order % 3 !== 0 && categorySlug !== 'araba',
      featured: FEATURED.has(title),
      // Kategoriler listede karışsın diye ilan saatleri dağıtılır (en eskisi yaklaşık 6 hafta)
      createdAt: ago(((order * 37) % 101) * 10 + (order % 7)),
    }
  }),
)

const COMMENTS: [number, string][] = [
  [5, 'Anlatıldığı gibi çıktı, satıcı çok ilgiliydi.'],
  [4, 'Ürün güzel, teslimat bir gün gecikti.'],
  [5, 'Fiyatına göre çok iyi, tereddütsüz alın.'],
  [3, 'İş görüyor ama fotoğraftakinden biraz daha yıpranmış.'],
  [5, 'Elden teslim aldım, birlikte kontrol ettik. Teşekkürler.'],
  [4, 'Paketleme özenliydi, memnunum.'],
  [2, 'Beklediğim gibi değildi, iade ettim.'],
]
const AUTHORS = ['Deniz', 'Ece', 'Mert', 'Gizem', 'Tolga', 'Pınar', 'Emre', 'Nazlı', 'Serkan']

const reviews: Review[] = products
  .flatMap((p) => Array.from({ length: p.id % 5 }, (_, i) => ({ p, i })))
  .map(({ p, i }, index) => {
    const [rating, comment] = COMMENTS[(p.id + i * 3) % COMMENTS.length]!
    // Yorum ilandan sonra yazılır: ilanın yaşının %5'i ile %94'ü arası
    const listingAge = (NOW - Date.parse(p.createdAt)) / HOUR
    const share = (5 + ((p.id * 13 + i * 71) % 90)) / 100
    return {
      id: index + 1,
      productId: p.id,
      author: AUTHORS[(p.id * 2 + i) % AUTHORS.length]!,
      rating,
      comment,
      createdAt: ago(listingAge * share),
    }
  })

const CAMPAIGNS: Campaign[] = [
  { slug: 'telefon-firsatlari', title: 'Telefonunu yenile', subtitle: 'İndirimli telefon ve aksesuarlar tek yerde', image: 'iphone-16-pro-max.webp', colors: ['#e0293f', '#ff8a5c'], filter: { kategori: 'telefon', indirimli: true } },
  { slug: 'kargo-bizden', title: 'Kargo bizden', subtitle: 'Ücretsiz kargolu ilanlar kapına gelsin', image: 'hamur-makinesi.webp', colors: ['#0b7d6e', '#58cfa9'], filter: { ucretsizKargo: true } },
  { slug: 'evini-yenile', title: 'Evini baştan yarat', subtitle: 'Koltuktan kahve makinesine ikinci el ev eşyası', image: 'salon-2.webp', colors: ['#c0532f', '#f0a45d'], filter: { kategori: 'ev-yasam' } },
  { slug: 'oyun-zamani', title: 'Oyun zamanı', subtitle: 'Konsol, monitör ve oyuncu bilgisayarları', image: 'asus-rog-1.webp', colors: ['#4b2bbf', '#a064f5'], filter: { kategori: 'elektronik' } },
]
const campaigns = CAMPAIGNS.map((c) => ({ ...c, image: `/images/urunler/${c.image}` }))

const dir = new URL('./data/', import.meta.url)
mkdirSync(dir, { recursive: true })
for (const [name, value] of Object.entries({ products, categories, brands, sellers, reviews, campaigns })) {
  writeFileSync(new URL(`${name}.json`, dir), `${JSON.stringify(value, null, 2)}\n`)
  console.log(`${name}.json: ${value.length} kayıt`)
}
