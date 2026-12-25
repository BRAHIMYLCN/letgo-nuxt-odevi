import json,time,urllib.request,urllib.parse,urllib.error
UA={'User-Agent':'student-photo-picker/1.0 (educational; python-urllib)'}
def get(u,deneme=5):
    for i in range(deneme):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40).read()
        except urllib.error.HTTPError as e:
            if e.code!=429: raise
            time.sleep(int(e.headers.get('retry-after') or 10)+2)
    raise RuntimeError('429')
def api(**p):
    return json.loads(get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(action='query',format='json',**p))))
