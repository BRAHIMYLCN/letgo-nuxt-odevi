/**
 * Örnek veriyi üretir: npm run seed
 * Çıktı her çalıştırmada aynıdır (rastgelelik yok), bu yüzden data/ klasörü repoda durur.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import type {
  Banner,
  Brand,
  Campaign,
  Product,
  ProductCondition,
  ProductVariant,
  Review,
  SeedRow,
  Seller,
  SellerKind,
  Stored,
  StoredCategory,
  StoredProduct,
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

const CATEGORIES: Omit<StoredCategory, 'subcategories'>[] = [
  { slug: 'araba', name: 'Araba', color: '#b81622', image: '/images/kategoriler/trend-araba.webp' },
  { slug: 'telefon', name: 'Telefon', color: '#b81622', image: '/images/kategoriler/trend-telefon.webp' },
  { slug: 'elektronik', name: 'Elektronik', color: '#b81622', image: '/images/kategoriler/trend-elektronik.webp' },
  { slug: 'ev-yasam', name: 'Ev & Yaşam', color: '#b81622', image: '/images/kategoriler/trend-ev-yasam.webp' },
  { slug: 'motosiklet', name: 'Motosiklet', color: '#b81622', image: '/images/kategoriler/trend-motosiklet.webp' },
  { slug: 'giyim-aksesuar', name: 'Giyim & Aksesuar', color: '#b81622', image: '/images/kategoriler/trend-giyim-aksesuar.webp' },
  { slug: 'anne-bebek-oyuncak', name: 'Anne & Bebek & Oyuncak', color: '#b81622', image: '/images/kategoriler/trend-anne-bebek-oyuncak.webp' },
  { slug: 'antika', name: 'Antika', color: '#b81622', image: '/images/kategoriler/trend-antika.webp' },
  { slug: 'pet-shop', name: 'Pet Shop', color: '#b81622', image: '/images/kategoriler/trend-pet-shop.webp' },
  { slug: 'spor-outdoor', name: 'Spor & Outdoor', color: '#b81622', image: '/images/kategoriler/trend-spor-outdoor.webp' },
]

const brandNames = [
  'Mercedes-Benz', 'Volkswagen', 'Renault', 'Togg', 'Toyota', 'Apple', 'Samsung', 'Xiaomi', 'Asus', 'Sony',
  'LG', 'Canon', 'JBL', 'IKEA', 'Arçelik', 'Philips', 'Dyson', 'Honda', 'Yamaha', 'Vespa', 'Nike', 'Adidas',
  'Mavi', 'Casio', 'Chicco', 'LEGO', 'Royal Canin', 'Bianchi', 'Quechua', 'Diğer',
]
const brands: Stored<Brand>[] = brandNames.map((name) => ({ slug: slugify(name), name }))

const SELLERS: [name: string, memberSince: number, rating: number, verified: boolean, kind?: SellerKind][] = [
  ['Mehmet K.', 2024, 4.8, true], ['Zeynep A.', 2022, 4.9, true, 'plus'], ['Çınar Pazarlama', 2025, 4.2, true, 'kurumsal'],
  ['Elif S.', 2021, 5, true, 'plus'], ['Can Y.', 2023, 4.5, false], ['Derya Ö.', 2020, 4.7, true],
  ['Akasya Mağaza', 2026, 4, true, 'kurumsal'], ['Selin B.', 2023, 4.6, true], ['Hakan U.', 2019, 4.4, true],
  ['Ayşe N.', 2024, 4.9, false], ['Deniz Ticaret', 2022, 4.3, true, 'kurumsal'], ['İrem C.', 2025, 4.8, true, 'plus'],
]
const sellers = SELLERS.map(
  ([name, memberSince, rating, verified, kind = 'bireysel'], i): Seller => ({
    id: `s${i + 1}`, name, kind, memberSince, rating, verified,
  }),
)

const DISTRICTS: Record<string, string[]> = {
  İstanbul: ['Kadıköy', 'Beşiktaş', 'Üsküdar', 'Şişli'], Ankara: ['Çankaya', 'Keçiören', 'Yenimahalle'],
  İzmir: ['Karşıyaka', 'Bornova', 'Konak'], Bursa: ['Nilüfer', 'Osmangazi'], Konya: ['Selçuklu', 'Meram'],
  Antalya: ['Muratpaşa', 'Konyaaltı'], Eskişehir: ['Odunpazarı', 'Tepebaşı'], Kayseri: ['Melikgazi', 'Kocasinan'],
  Yalova: ['Merkez', 'Çınarcık'], Adana: ['Seyhan', 'Çukurova'], Gaziantep: ['Şahinbey', 'Şehitkamil'],
  Mersin: ['Yenişehir', 'Mezitli'], Denizli: ['Pamukkale', 'Merkezefendi'], Kocaeli: ['İzmit', 'Gebze'],
  Samsun: ['Atakum', 'İlkadım'], Trabzon: ['Ortahisar', 'Akçaabat'], Muğla: ['Bodrum', 'Fethiye'],
  Kütahya: ['Merkez', 'Tavşanlı'],
}

const VARIANTS: Record<VariantKey, [group: string, options: [label: string, diff: number, inStock?: boolean][]]> = {
  hafiza: ['Hafıza', [['128 GB', 0], ['256 GB', 3000], ['512 GB', 8000, false]]],
  ram: ['Bellek', [['16 GB', 0], ['32 GB', 6500]]],
  beden: ['Beden', [['S', 0], ['M', 0], ['L', 0], ['XL', 0, false]]],
  numara: ['Numara', [['40', 0], ['41', 0], ['42', 0, false], ['43', 0]]],
  renk: ['Renk', [['Siyah', 0], ['Beyaz', 0], ['Lacivert', 0]]],
}

const rows: Record<string, SeedRow[]> = {
  araba: [
    ['Mercedes-Benz G63 AMG', 'SUV', 'Mercedes-Benz', 30000000, 0, 'y', 'İstanbul', 'g63-1.webp g63-2.webp', 'Garaj arabası, bütün bakımları yetkili serviste yapıldı.'],
    ['Volkswagen Golf 1.5 TSI 2022', 'Hatchback', 'Volkswagen', 1620000, 1690000, 'i', 'Ankara', 'vw-golf.webp', '48.000 km, değişen parçası yok, iki lokal boyası var.'],
    ['Volkswagen Passat 1.6 TDI 2018', 'Sedan', 'Volkswagen', 1385000, 0, 'i', 'Bursa', 'vw-passat.webp', 'Aile aracıdır, triger seti yeni değişti.'],
    ['Renault Clio Touch 2021', 'Hatchback', 'Renault', 985000, 0, 'i', 'İzmir', 'renault-clio.webp', 'Şehir içinde kullanıldı, kış lastikleriyle verilecek.'],
    ['Renault Megane Sedan 2019', 'Sedan', 'Renault', 1090000, 1150000, 'i', 'Konya', 'renault-megane.webp', 'Otomatik vites, sigara içilmedi.'],
    ['Togg T10X Uzun Menzil', 'SUV', 'Togg', 1890000, 0, 'y', 'Ankara', 'togg-t10x.webp', 'Sekiz aylık, garantisi devam ediyor, ev tipi şarj ünitesi dahil.'],
    ['Toyota Corolla Hybrid 2023', 'Sedan', 'Toyota', 1575000, 0, 'y', 'Antalya', 'toyota-corolla.webp', 'Şehir içinde 4 litre yakıyor, servis bakımlı.'],
    ['Toyota C-HR 2020', 'SUV', 'Toyota', 1460000, 1520000, 'i', 'Eskişehir', 'toyota-chr.webp', 'Geri görüş kamerası ve ısıtmalı koltuk var.'],
    ['Mercedes-Benz C200 2017', 'Sedan', 'Mercedes-Benz', 2240000, 0, 'i', 'İstanbul', 'mercedes-c200.webp', 'Hasar kaydı 12.000 TL, ekspertiz raporu hazır.'],
    ['Renault 12 Toros 1996', 'Klasik Araç', 'Renault', 215000, 0, 'o', 'Kayseri', 'renault-toros.webp', 'Motoru sağlam, kaportasında yaşına göre izler var.'],
  ],
  telefon: [
    ['iPhone 16 Pro Max', 'Cep Telefonu', 'Apple', 78500, 84000, 'y', 'İstanbul', 'iphone-16-pro-max.webp', 'Pil sağlığı yüzde 98, kutusu ve faturası duruyor.', ['hafiza']],
    ['Samsung Galaxy S25 FE', 'Cep Telefonu', 'Samsung', 30500, 0, 'y', 'Yalova', 's25-fe-1.webp s25-fe-2.webp s25-fe-3.webp s25-fe-4.webp', 'Faturası mevcut, hiçbir sıkıntısı yok.', ['hafiza', 'renk']],
    ['iPhone 13', 'Cep Telefonu', 'Apple', 27900, 0, 'i', 'Ankara', 'iphone-13.webp', 'Pil sağlığı yüzde 86, ekranında çizik yok.', ['hafiza']],
    ['iPhone 11', 'Cep Telefonu', 'Apple', 15750, 17000, 'o', 'Adana', 'iphone-11.webp', 'Arka camında ince bir çizik var, her şeyi çalışıyor.'],
    ['Samsung Galaxy A55', 'Cep Telefonu', 'Samsung', 16200, 0, 'i', 'İzmir', 'galaxy-a55.webp', 'Kılıf ve ekran koruyucuyla kullanıldı.', ['renk']],
    ['Samsung Galaxy Z Flip', 'Cep Telefonu', 'Samsung', 24500, 28000, 'i', 'Bursa', 'galaxy-z-flip.webp', 'Menteşesi sağlam, iç ekranı kusursuz.'],
    ['Xiaomi Redmi Note 14', 'Cep Telefonu', 'Xiaomi', 11900, 0, 's', 'Gaziantep', 'redmi-note-14.webp', 'Hediye geldi, kullanılmadı.', ['hafiza', 'renk']],
    ['Xiaomi 14T Pro', 'Cep Telefonu', 'Xiaomi', 26750, 29500, 'y', 'İstanbul', 'xiaomi-14t-pro.webp', 'Üç aylık, 120W şarj aletiyle birlikte.'],
    ['iPhone Şeffaf Kılıf', 'Kılıf & Koruyucu', 'Apple', 450, 600, 's', 'Mersin', 'iphone-kilif.webp', 'MagSafe uyumlu, farklı modeller için de var.'],
    ['Samsung 45W Hızlı Şarj Aleti', 'Şarj & Kablo', 'Samsung', 690, 0, 's', 'Denizli', 'samsung-sarj.webp', 'Orijinal, kablosu dahil.'],
  ],
  elektronik: [
    ['Asus ROG Strix G16', 'Bilgisayar & Tablet', 'Asus', 80000, 88000, 'y', 'Ankara', 'asus-rog-1.webp asus-rog-2.webp', 'RTX ekran kartlı, bütün oyunları rahat açıyor.', ['ram']],
    ['MacBook Pro 16"', 'Bilgisayar & Tablet', 'Apple', 62500, 0, 'i', 'İstanbul', 'macbook-pro.webp', 'Yazılımcıdan, pil döngüsü 210.', ['ram']],
    ['PlayStation 5 Pro', 'Oyun & Konsol', 'Sony', 41900, 0, 'y', 'Kocaeli', 'ps5.webp', 'Tek kolla satılık, yanında iki oyun hediye.'],
    ['Sony WH-1000XM5 Kulaklık', 'Ses Sistemleri', 'Sony', 9800, 11500, 'y', 'İzmir', 'sony-kulaklik.webp', 'Gürültü engelleme harika, çantası duruyor.', ['renk']],
    ['LG 55" OLED Televizyon', 'Televizyon & Monitör', 'LG', 38500, 43000, 'i', 'Antalya', 'lg-oled-tv.webp', 'Taşınma nedeniyle satılık, duvar aparatı dahil.'],
    ['Canon EOS 250D Fotoğraf Makinesi', 'Fotoğraf & Kamera', 'Canon', 21400, 0, 'i', 'Eskişehir', 'canon-250d.webp', '18-55 lens, çanta ve 64 GB kartla birlikte.'],
    ['JBL Charge 5 Hoparlör', 'Ses Sistemleri', 'JBL', 4650, 5200, 'y', 'Samsun', 'jbl-hoparlor.webp', 'Suya dayanıklı, pili bütün gün gidiyor.', ['renk']],
    ['Samsung Galaxy Tab S9', 'Bilgisayar & Tablet', 'Samsung', 19800, 0, 'i', 'Trabzon', 'galaxy-tab-s9.webp', 'Kalemi içinde, not almak için birebir.'],
    ['LG 27" Oyuncu Monitörü', 'Televizyon & Monitör', 'LG', 8900, 9900, 'i', 'Bursa', 'lg-monitor.webp', '165 Hz, ölü pikseli yok.'],
    ['Sony DualSense Oyun Kolu', 'Oyun & Konsol', 'Sony', 2350, 0, 'i', 'Ankara', 'sony-dualsense.webp', 'Analoglarında kayma yok.'],
  ],
  'ev-yasam': [
    ['L Koltuk Takımı', 'Mobilya', 'Diğer', 8000, 0, 'i', 'Yalova', 'l-koltuk.webp', 'Kılıfları yıkanabiliyor, evcil hayvansız evden.'],
    ['Modern Salon Takımı', 'Mobilya', 'Diğer', 46500, 52000, 'y', 'İstanbul', 'salon-1.webp', 'İkili, üçlü ve berjer; sehpası dahil.'],
    ['İskandinav Oturma Grubu', 'Mobilya', 'IKEA', 27500, 0, 'i', 'İzmir', 'salon-2.webp', 'Ahşap ayaklı, minderleri yeni yıkandı.'],
    ['Arçelik Hamur Yoğurma Makinesi', 'Küçük Ev Aletleri', 'Arçelik', 5400, 6300, 'y', 'Konya', 'hamur-makinesi.webp', 'İki kez kullanıldı, bütün uçları duruyor.'],
    ['Philips Saç Kurutma Makinesi', 'Kişisel Bakım', 'Philips', 1150, 0, 'y', 'Ankara', 'fon-1.webp fon-2.webp', 'Üç ısı kademeli, difüzörüyle birlikte.'],
    ['IKEA Çalışma Masası', 'Mobilya', 'IKEA', 2900, 0, 'i', 'Eskişehir', 'ikea-masa.webp', 'Öğrenci evinden, 120x60 cm, sökülüp verilir.'],
    ['Dyson V11 Kablosuz Süpürge', 'Küçük Ev Aletleri', 'Dyson', 14900, 17500, 'i', 'Bursa', 'dyson-supurge.webp', 'Filtresi yeni değişti, dört başlığı var.'],
    ['Arçelik No-Frost Buzdolabı', 'Beyaz Eşya', 'Arçelik', 13500, 0, 'i', 'Adana', 'arcelik-buzdolabi.webp', 'A sınıfı, asansörlü binadan teslim.'],
    ['Philips Espresso Makinesi', 'Küçük Ev Aletleri', 'Philips', 11200, 12900, 'y', 'Muğla', 'philips-espresso.webp', 'Kireç temizliği yapıldı, sütlü içecek de yapıyor.'],
    ['IKEA Lambader', 'Aydınlatma', 'IKEA', 780, 0, 'i', 'Kocaeli', 'ikea-lambader.webp', 'Ampulü üzerinde, 160 cm boyunda.'],
  ],
  motosiklet: [
    ['Honda PCX 125 2023', 'Scooter', 'Honda', 148000, 0, 'y', 'İzmir', 'honda-pcx.webp', '6.200 km, arka çanta ve koruma demiri takılı.'],
    ['Yamaha MT-07 2021', 'Yol & Arazi Motoru', 'Yamaha', 425000, 445000, 'i', 'İstanbul', 'yamaha-mt-07.webp', 'Düşmesi yok, lastikleri yeni.'],
    ['Vespa Primavera 150', 'Scooter', 'Vespa', 239000, 0, 'y', 'Antalya', 'vespa-primavera.webp', 'Hafta sonu kullanıldı, kapalı garajda duruyor.'],
    ['Honda CB650R', 'Yol & Arazi Motoru', 'Honda', 468000, 0, 'y', 'Ankara', 'honda-cb650r.webp', 'Quickshifter var, bakımı yeni yapıldı.'],
    ['Yamaha NMAX 155 2022', 'Scooter', 'Yamaha', 162500, 170000, 'i', 'Mersin', 'yamaha-nmax.webp', 'Kuryelikte kullanılmadı, tek sahibinden.'],
    ['Yamaha WR250F Cross', 'Yol & Arazi Motoru', 'Yamaha', 298000, 0, 'o', 'Denizli', 'yamaha-wr250f.webp', 'Arazi motorudur, plakası yoktur.'],
    ['Kapalı Motosiklet Kaskı', 'Kask & Ekipman', 'Diğer', 3200, 3900, 'y', 'Bursa', 'motosiklet-kaski.webp', 'Güneş vizörlü, hiç darbe almadı.', ['beden']],
    ['Yazlık Motosiklet Eldiveni', 'Kask & Ekipman', 'Diğer', 850, 0, 's', 'İzmir', 'motosiklet-eldiveni.webp', 'Dokunmatik ekran uyumlu, etiketi üzerinde.', ['beden']],
    ['Honda Activa 125', 'Scooter', 'Honda', 96000, 0, 'i', 'Gaziantep', 'honda-activa.webp', 'Az yakar, muayenesi yeni.'],
    ['Motosiklet Montu Korumalı', 'Kask & Ekipman', 'Diğer', 4100, 4800, 'i', 'Ankara', 'motosiklet-montu.webp', 'Dirsek ve omuz korumaları içinde.', ['beden']],
  ],
  'giyim-aksesuar': [
    ['Nike Air Force 1', 'Ayakkabı', 'Nike', 2650, 3400, 'y', 'İstanbul', 'nike-af1.webp', 'İki kez giyildi, kutusuyla.', ['numara']],
    ['Adidas Koşu Ayakkabısı', 'Ayakkabı', 'Adidas', 1900, 0, 'i', 'Ankara', 'adidas-kosu.webp', 'Tabanı hiç aşınmadı.', ['numara']],
    ['Mavi Kot Ceket', 'Giyim', 'Mavi', 890, 1250, 'i', 'İzmir', 'kot-ceket.webp', 'Oversize kalıp, rengi solmadı.', ['beden']],
    ['Mavi Slim Fit Jean', 'Giyim', 'Mavi', 650, 0, 'i', 'Bursa', 'mavi-jean.webp', 'Boyu kısaltılmadı.', ['beden']],
    ['Siyah Deri Ceket', 'Giyim', 'Diğer', 3800, 4600, 'i', 'İstanbul', 'siyah-deri-ceket.webp', 'Gerçek deri, astarı sağlam.', ['beden']],
    ['Casio Vintage Kol Saati', 'Saat & Gözlük', 'Casio', 1350, 0, 'y', 'Eskişehir', 'casio-saat.webp', 'Pili yeni, kayışı çizilmemiş.'],
    ['Nike Spor Çanta', 'Çanta', 'Nike', 980, 1200, 'i', 'Kayseri', 'spor-canta.webp', 'Ayakkabı bölmesi var.'],
    ['Deri Omuz Çantası', 'Çanta', 'Diğer', 1450, 0, 'y', 'Antalya', 'deri-canta.webp', 'El yapımı, iç cebi fermuarlı.'],
    ['Polarize Güneş Gözlüğü', 'Saat & Gözlük', 'Diğer', 720, 950, 's', 'Muğla', 'gunes-gozlugu.webp', 'Kılıfı ve bezi yanında.'],
    ['Çiçekli Yazlık Elbise', 'Giyim', 'Diğer', 540, 0, 'y', 'Adana', 'yazlik-elbise.webp', 'Bir düğünde giyildi, kuru temizlemesi yapıldı.', ['beden']],
  ],
  'anne-bebek-oyuncak': [
    ['Travel Sistem Bebek Arabası', 'Bebek Arabası', 'Chicco', 9750, 11900, 'i', 'İstanbul', 'bebek-arabasi.webp', 'Ana kucağı dahil, tekerleri sessiz.'],
    ['Chicco Mama Sandalyesi', 'Bebek Odası', 'Chicco', 3400, 0, 'i', 'Ankara', 'mama-sandalyesi.webp', 'Yüksekliği ayarlanıyor, katlanınca az yer kaplıyor.'],
    ['Ahşap Anne Yanı Beşik', 'Bebek Odası', 'Chicco', 4200, 4900, 'y', 'İzmir', 'ahsap-besik.webp', 'Altı ay kullanıldı, yatağı temiz.'],
    ['LEGO Büyük Yaratıcı Kutu', 'Oyuncak', 'LEGO', 1650, 0, 'y', 'Bursa', 'lego-kutu.webp', '790 parça, eksiği yok.'],
    ['LEGO Yarış Arabası Seti', 'Oyuncak', 'LEGO', 2900, 3500, 's', 'Kocaeli', 'lego-araba.webp', 'Kapalı kutu, hediyelik.'],
    ['Kumandalı Oyuncak Araba', 'Oyuncak', 'Diğer', 890, 0, 'i', 'Samsun', 'kumandali-araba.webp', 'Şarj edilebilir pilli, iki hızlı.'],
    ['Büyük Boy Peluş Ayı', 'Oyuncak', 'Diğer', 750, 900, 'y', 'Denizli', 'pelus-ayi.webp', '90 cm, yıkandı ve paketlendi.'],
    ['Philips Bebek Telsizi', 'Bebek Odası', 'Philips', 1980, 0, 'i', 'Konya', 'bebek-telsizi.webp', 'Kapsama alanı geniş, adaptörü var.'],
    ['Ahşap Yapboz Seti', 'Oyuncak', 'Diğer', 320, 0, 'y', 'Eskişehir', 'ahsap-yapboz.webp', 'Üç yaş ve üzeri, altı farklı resim.'],
    ['Üç Tekerlekli Çocuk Bisikleti', 'Oyuncak', 'Diğer', 1750, 2100, 'i', 'Trabzon', 'uc-tekerlekli-bisiklet.webp', 'Ebeveyn kontrol kolu var.'],
  ],
  antika: [
    ['Pirinç Borulu Gramofon', 'Müzik & Radyo', 'Diğer', 18500, 0, 'i', 'İstanbul', 'gramofon.webp', 'Çalışır durumda, üç taş plak hediye.'],
    ['1960 Model Lambalı Radyo', 'Müzik & Radyo', 'Philips', 6200, 0, 'o', 'İzmir', 'lambali-radyo.webp', 'Ses veriyor, ahşap kasası orijinal.'],
    ['Sarkaçlı Duvar Saati', 'Saat & Dekor', 'Diğer', 7400, 8200, 'i', 'Ankara', 'duvar-saati.webp', 'Yarım saatte bir çalıyor, bakımı yapıldı.'],
    ['El Boyaması Porselen Vazo', 'Saat & Dekor', 'Diğer', 3900, 0, 'i', 'Kütahya', 'porselen-vazo.webp', 'Çatlağı yok, altında imzası var.'],
    ['Mekanik Daktilo', 'Koleksiyon', 'Diğer', 4800, 5500, 'i', 'Bursa', 'mekanik-daktilo.webp', 'Türkçe klavye, şeridi yeni.'],
    ['Körüklü Fotoğraf Makinesi', 'Koleksiyon', 'Diğer', 5300, 0, 'o', 'Eskişehir', 'koruklu-makine.webp', 'Dekor ya da koleksiyon için.'],
    ['45\'lik Plak Koleksiyonu', 'Müzik & Radyo', 'Diğer', 2600, 0, 'i', 'İstanbul', 'plak-koleksiyonu.webp', '35 adet Türkçe plak, kapakları tam.'],
    ['Bakır Cezve Takımı', 'Eski Ev Eşyası', 'Diğer', 1900, 2300, 'i', 'Gaziantep', 'bakir-cezve.webp', 'El dövmesi, yeni kalaylandı.'],
    ['Eski Gaz Lambası', 'Saat & Dekor', 'Diğer', 1350, 0, 'o', 'Kayseri', 'gaz-lambasi.webp', 'Camı orijinal, fitili değişti.'],
    ['Osmanlı Tarzı Sandık', 'Eski Ev Eşyası', 'Diğer', 9800, 11000, 'i', 'Konya', 'osmanli-sandik.webp', 'Ceviz ağacı, kilidi çalışıyor.'],
  ],
  'pet-shop': [
    ['Tırmalamalı Kedi Evi', 'Yuva & Kafes', 'Diğer', 1850, 2300, 'y', 'İstanbul', 'kedi-evi.webp', 'Üç katlı, bizimki hiç ilgilenmedi.'],
    ['60 Litre Akvaryum Seti', 'Akvaryum', 'Diğer', 2700, 0, 'i', 'Ankara', 'akvaryum.webp', 'Filtre, ısıtıcı ve aydınlatması var.'],
    ['Royal Canin Kedi Maması 10 kg', 'Mama & Mama Kabı', 'Royal Canin', 2450, 2800, 's', 'İzmir', 'kedi-mamasi.webp', 'Kapalı paket, son kullanma 2027.'],
    ['Royal Canin Köpek Maması 15 kg', 'Mama & Mama Kabı', 'Royal Canin', 3300, 0, 's', 'Bursa', 'kopek-mamasi.webp', 'Yanlış alındı, paketi açılmadı.'],
    ['Kedi Taşıma Çantası', 'Tasma & Taşıma', 'Diğer', 690, 0, 'i', 'Antalya', 'kedi-tasima.webp', 'Uçak kabinine uygun boyutta.'],
    ['Ayarlanabilir Köpek Tasması', 'Tasma & Taşıma', 'Diğer', 280, 350, 's', 'Mersin', 'kopek-tasmasi.webp', 'Orta ve büyük ırklar için.', ['renk']],
    ['Ahşap Köpek Kulübesi', 'Yuva & Kafes', 'Diğer', 3600, 0, 'i', 'Muğla', 'kopek-kulubesi.webp', 'Su geçirmez çatılı, sökülebilir.'],
    ['Muhabbet Kuşu Kafesi', 'Yuva & Kafes', 'Diğer', 950, 0, 'i', 'Adana', 'kus-kafesi.webp', 'Yemlik ve salıncağı içinde.'],
    ['Otomatik Mama Kabı', 'Mama & Mama Kabı', 'Xiaomi', 1990, 2400, 'y', 'Kocaeli', 'otomatik-mama-kabi.webp', 'Telefondan saat kuruluyor.'],
    ['Kedi Oyuncak Seti', 'Evcil Oyuncağı', 'Diğer', 190, 0, 's', 'Samsun', 'kedi-oyuncak.webp', 'Olta, top ve fareden oluşan 6 parça.'],
  ],
  'spor-outdoor': [
    ['Bianchi Dağ Bisikleti', 'Bisiklet & Kaykay', 'Bianchi', 5500, 0, 'i', 'Eskişehir', 'bisiklet.webp', '27.5 jant, 21 vites, zinciri yeni yağlandı.'],
    ['Bianchi Şehir Bisikleti', 'Bisiklet & Kaykay', 'Bianchi', 7200, 8000, 'y', 'İzmir', 'bianchi-sehir.webp', 'Sepetli, çamurluğu ve ışığı var.'],
    ['Katlanır Koşu Bandı', 'Fitness', 'Diğer', 12800, 14500, 'i', 'Ankara', 'kosu-bandi.webp', '110 kg taşıma, eğim ayarlı.'],
    ['Ayarlanabilir Dambıl Seti 20 kg', 'Fitness', 'Diğer', 2150, 0, 'y', 'Bursa', 'dambil-seti.webp', 'İki bar ve sekiz ağırlık.'],
    ['Quechua 3 Kişilik Kamp Çadırı', 'Kamp & Doğa', 'Quechua', 2890, 3400, 'i', 'Muğla', 'kamp-cadiri.webp', 'İki dakikada kuruluyor, su almıyor.'],
    ['Quechua 50 Litre Trekking Çantası', 'Kamp & Doğa', 'Quechua', 1650, 0, 'y', 'Trabzon', 'trekking-cantasi.webp', 'Yağmurluğu cebinde.'],
    ['Adidas Futbol Topu', 'Top & Raket', 'Adidas', 790, 990, 's', 'Samsun', 'futbol-topu.webp', '5 numara, halı saha için uygun.'],
    ['Tenis Raketi', 'Top & Raket', 'Diğer', 1450, 0, 'i', 'Antalya', 'tenis-raketi.webp', 'Kordajı yeni yapıldı, kılıfıyla.'],
    ['Kaykay', 'Bisiklet & Kaykay', 'Diğer', 1100, 1350, 'i', 'İstanbul', 'kaykay.webp', 'Kanada akçaağacı, rulmanları temiz.'],
    ['Pilates Matı ve Bant Seti', 'Fitness', 'Diğer', 420, 0, 's', 'Denizli', 'pilates-mati.webp', '10 mm kalınlık, üç dirençli bant.', ['renk']],
  ],
}

const FEATURED = new Set([
  'iPhone 16 Pro Max', 'Bianchi Dağ Bisikleti', 'Mercedes-Benz G63 AMG', 'Asus ROG Strix G16',
  'L Koltuk Takımı', 'PlayStation 5 Pro', 'Samsung Galaxy S25 FE', 'Travel Sistem Bebek Arabası',
])

const brandSlugs = new Set(brands.map((b) => b.slug))

/** Araç gibi pahalı ilanlarda ödeme noterde ya da bankada yapılır, site araya girmez. */
function paymentOf(price: number, order: number): Product['payment'] {
  if (price >= 90000 || order % 5 === 0) return null
  return order % 2 ? 'guvenli' : 'kartla'
}

function installmentsOf(price: number, payment: Product['payment']): number {
  if (!payment || price < 1000) return 0
  return price < 5000 ? 3 : 6
}

const products: StoredProduct[] = Object.entries(rows).flatMap(([categorySlug, list], c) =>
  list.map(([title, sub, brand, price, oldPrice, condition, city, images, note, variants = []], i): StoredProduct => {
    // Her kategoriye 100 numara ayrılır; sona ilan eklemek öteki ilanların numarasını değiştirmez
    const id = c * 100 + i + 1
    const order = c * 10 + i + 1
    const state = CONDITION[condition]
    const districts = DISTRICTS[city]
    if (!state || !districts || !brandSlugs.has(slugify(brand))) throw new Error(`Hatalı satır: ${title}`)
    const payment = paymentOf(price, order)
    return {
      id,
      slug: `${slugify(title)}-${id}`,
      title,
      description: `${note} ${CONDITION_TEXT[state]}`,
      categorySlug,
      subcategory: { slug: slugify(sub), name: sub },
      brandSlug: slugify(brand),
      price,
      oldPrice: oldPrice || null,
      stock: state === 'sifir' ? 5 : 1,
      condition: state,
      city,
      district: districts[order % districts.length]!,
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
      payment,
      installments: installmentsOf(price, payment),
      featured: FEATURED.has(title),
      // Kategoriler listede karışsın diye ilan saatleri dağıtılır (en eskisi yaklaşık 6 hafta)
      createdAt: ago(((order * 37) % 101) * 10 + (order % 7)),
    }
  }),
)

// Alt kategoriler ilan satırlarından çıkar; ilanı olmayan alt kategori hiç oluşmaz
const categories = CATEGORIES.map((c): StoredCategory => {
  const own = products.filter((p) => p.categorySlug === c.slug).map((p) => p.subcategory)
  return {
    ...c,
    image: c.image.startsWith('/') ? c.image : `/images/urunler/${c.image}`,
    subcategories: [...new Map(own.map((s) => [s.slug, s])).values()],
  }
})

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

const banners: Banner[] = [
  {
    id: 'b1',
    kicker: 'aracının alıcısı',
    title: 'ikinci elde hazır!',
    subtitle: 'İlan beklemeden, doğrulanmış satıcılarla güvenli araç ilanlarını hemen keşfet.',
    ctaLabel: 'hemen keşfet',
    to: '/kategori/araba',
    image: '/images/kampanya/hero-araba.webp',
    colors: ['#0c1b2e', '#ff3f55'],
  },
  {
    id: 'b2',
    kicker: 'telefonunu yenile',
    title: 'güvenle kapında!',
    subtitle: 'İndirimli telefon ve aksesuarlar taksit ve alıcı korumasıyla seni bekliyor.',
    ctaLabel: 'fırsatları gör',
    to: '/kampanya/telefon-firsatlari',
    image: '/images/kampanya/hero-telefon.webp',
    colors: ['#0c1b2e', '#d6243b'],
  },
  {
    id: 'b3',
    kicker: 'evini baştan yarat',
    title: 'temiz fırsatlar!',
    subtitle: 'Koltuktan kahve makinesine seçili ikinci el ev eşyalarını incele.',
    ctaLabel: 'keşfet',
    to: '/kampanya/evini-yenile',
    image: '/images/urunler/salon-2.webp',
    colors: ['#0c1b2e', '#c0532f'],
  },
  {
    id: 'b4',
    kicker: 'oyun zamanı',
    title: 'kurulumunu güçlendir!',
    subtitle: 'Konsol, monitör ve oyuncu bilgisayarlarında seçili ilanlar tek yerde.',
    ctaLabel: 'incele',
    to: '/kampanya/oyun-zamani',
    image: '/images/urunler/asus-rog-1.webp',
    colors: ['#0c1b2e', '#4b2bbf'],
  },
]

const dir = new URL('./data/', import.meta.url)
mkdirSync(dir, { recursive: true })
for (const [name, value] of Object.entries({ products, categories, brands, sellers, reviews, campaigns, banners })) {
  writeFileSync(new URL(`${name}.json`, dir), `${JSON.stringify(value, null, 2)}\n`)
  console.log(`${name}.json: ${value.length} kayıt`)
}
