"""OSHOmedia discovery source. Official source discovery only."""
import urllib.parse
import urllib.request

BASE="https://oshomedia.blog.osho.com"

def search(question):
    q=urllib.parse.quote(question.strip())
    url=f"{BASE}/?s={q}"
    try:
        req=urllib.request.Request(url,headers={"User-Agent":"IMA-Knowledge-Engine"})
        with urllib.request.urlopen(req,timeout=8) as r:
            data=r.read().decode("utf-8","ignore")
        return {"content":f"Official OSHOmedia discovery result for: {question}","source":"OSHOmedia","url":url,"confidence":0.8,"metadata":{"http_bytes":len(data)}}
    except Exception:
        return None
