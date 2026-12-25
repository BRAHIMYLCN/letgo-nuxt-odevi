import sys,time,json,re,html,pathlib,concurrent.futures as cf
sys.path.insert(0,sys.argv[1]); from ortak import api,get
OUT=pathlib.Path(sys.argv[2]); OUT.mkdir(exist_ok=True)
K={'golf':'Volkswagen Golf VIII','passat':'Volkswagen Passat B8+','clio':'Renault Clio V','megane':'Renault Mégane IV Sedan','togg':'Togg T10X','corolla':'Toyota Corolla (E210) sedan+|Toyota Corolla Altis (E210)','chr':'Toyota C-HR+','c200':'Mercedes-Benz W205+','toros':'Renault 12 Toros|Renault 12',
'iphone13':'IPhone 13','iphone11':'IPhone 11','xiaomi14t':'Xiaomi 14T Pro','redmi14':'Redmi Note 14+|Redmi Note 13+','a55':'Samsung Galaxy A55 5G|Samsung Galaxy A54 5G','zflip':'Samsung Galaxy Z Flip 4|Samsung Galaxy Z Flip','kilif':'Mobile phone covers|IPhone accessories|Mobile phone accessories|Smartphone cases','sarj':'Samsung chargers|Mobile phone chargers',
'kulaklik':'Sony headphones+','tv':'Smart TVs|OLED TVs|LG OLED TVs|Flat panel televisions|LCD televisions|LG Electronics products+','canon':'Canon EOS 250D+|Canon EOS 200D','hoparlor':'JBL speakers+|Bluetooth speakers','tablet':'Samsung Galaxy Tab S9|Samsung Galaxy Tab S8|Samsung Galaxy Tab S7|Samsung Galaxy Tab S6','monitor':'LG monitors','dualsense':'DualSense','korukluk':'Folding cameras|Zeiss Ikon Ikonta',
'masa':'Computer desks|IKEA tables','supurge':'Dyson vacuum cleaners+|Cordless vacuum cleaners','buzdolabi':'Refrigerators','kahve':'Philips coffee machines+|Saeco+|Espresso machines','lambader':'Floor lamps|IKEA lamps',
'pcx':'Honda PCX+','mt07':'Yamaha MT-07','vespa':'Vespa Primavera','cb650r':'Honda CB650R','nmax':'Yamaha NMAX+','wr250f':'Yamaha WR450F','kask':'Motorcycle helmets+','eldiven':'Motorcycle gloves','activa':'Honda Activa','mont':'Motorcycle safety clothing|Motorcycle suits|Motorcycle personal protective equipment|Leather jackets+',
'deri-ceket':'Black leather jackets','af1':'Nike Air Force','adidas-kosu':'Adidas shoes','kot-ceket':'Denim jackets','jean':'Jeans|Blue jeans','casio':'Casio digital watches+','spor-canta':'Duffel bags|Nike bags','deri-canta':'Leather bags|Shoulder bags','gozluk':'Sunglasses','elbise':'Sundresses|Summer dresses',
'mama-sandalyesi':'High chairs+','besik':'Cradles|Cribs','lego':'Lego bricks','lego-araba':'Lego vehicles|Lego automobiles|Lego Technic|Lego sets+','kumandali':'Radio-controlled model cars|RC cars|Radio-controlled cars|Remote-controlled cars|Toy cars','ayi':'Teddy bears','telsiz':'Baby monitors','yapboz':'Wooden puzzles','ucteker':"Children's tricycles",
'gramofon':'Gramophones','radyo':'Philips radio receivers','saat':'Pendulum wall clocks','vazo':'Painted vases|Porcelain vases','daktilo':'Olympia typewriters|Typewriters','plak':'Vinyl singles','cezve':'Cezve','lamba':'Kerosene lamps','sandik':'Wooden chests|Chests',
'kedi-evi':'Cat trees','akvaryum':'Freshwater aquariums|Aquariums','mama-kedi':'Royal Canin|Cat food','mama-kopek':'Dog food','tasima':'Cat carriers|Pet carriers','tasma':'Dog collars','kulube':'Doghouses','kafes':'Bird cages','mama-kabi':'Automatic pet feeders|Pet bowls|Dog bowls','kedi-oyuncak':'Cat toys',
'bianchi':'Bianchi bicycles|City bicycles','kosu-bandi':'Treadmills+','dambil':'Dumbbells','cadir':'Quechua tents','sirt':'Backpacks','top':'Association football balls','raket':'Tennis racquets','kaykay':'Skateboards','mat':'Yoga mats'}
OK=re.compile(r'^(cc0|cc[- ]by(-sa)?[- ][\d.]+|public domain|pd)',re.I)
KOTU=re.compile(r'interior|logo|icon|diagram|drawing|patent|museum|innenraum|cockpit|engine|heck|rear|back seat|dashboard|screenshot|poster|advert|\bmap\b|painting|1[89]\d\d',re.I)
f=OUT/'meta.json'; M=json.loads(f.read_text('utf-8')) if f.exists() else {}
strip=lambda s:html.unescape(re.sub(r'<[^>]+>','',s or '')).strip()
def dosyalar(kat):
    d=api(generator='categorymembers',gcmtitle='Category:'+kat,gcmtype='file',gcmlimit=60,prop='imageinfo',iiprop='url|size|mime|extmetadata',iiurlwidth=330,iiextmetadatafilter='LicenseShortName|LicenseUrl|Artist'); time.sleep(.8)
    r=[]
    for p in d.get('query',{}).get('pages',{}).values():
        i=(p.get('imageinfo') or [{}])[0]; e=i.get('extmetadata',{}); lic=e.get('LicenseShortName',{}).get('value','')
        if i.get('mime') not in('image/jpeg','image/png','image/webp') or not OK.match(lic): continue
        if i['width']<700 or not .75<=i['width']/i['height']<=2.1: continue
        r.append(dict(title=p['title'][5:],page=i['descriptionurl'],thumb=i['thumburl'],url=i['url'],lic=lic,licurl=e.get('LicenseUrl',{}).get('value',''),artist=strip(e.get('Artist',{}).get('value'))[:90]))
    return r
for ad,kats in K.items():
    if ad in M: continue
    h=[]
    for kat in kats.split('|'):
        alt=kat.endswith('+'); kat=kat.rstrip('+'); h+=dosyalar(kat)
        if alt and len(h)<25:
            d=api(list='categorymembers',cmtitle='Category:'+kat,cmtype='subcat',cmlimit=5); time.sleep(.8)
            for c in d['query']['categorymembers'][:4]: h+=dosyalar(c['title'][9:])
        if len(h)>=25: break
    h=list({x['title']:x for x in h}.values()); h.sort(key=lambda x:bool(KOTU.search(x['title'])))
    M[ad]=h; f.write_text(json.dumps(M,ensure_ascii=False),'utf-8'); print(ad,len(h),flush=True)
def indir(a):
    ad,n,x=a; p=OUT/'k'/f'{ad}-{n}.jpg'
    if p.exists(): return
    try: p.write_bytes(get(x['thumb'])); time.sleep(.25)
    except Exception as e: print('HATA',ad,n,e,flush=True)
isler=[(ad,n,x) for ad,h in M.items() for n,x in enumerate(h[:12])]
with cf.ThreadPoolExecutor(2) as ex: list(ex.map(indir,isler))
print('BITTI',len(isler))
