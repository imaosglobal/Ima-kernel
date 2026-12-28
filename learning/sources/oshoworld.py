"""Osho World discovery source. Discovery/metadata first; no protected corpus copying."""
import urllib.parse
import urllib.request

BASE="https://oshoworld.com"

def search(question):
    q=urllib.parse.quote(question.strip())
    url=f"{BASE}/?s={q}"
    try:
        req=urllib.request.Request(url,headers={"User-Agent":"IMA-Knowledge-Engine"})
        with urllib.request.urlopen(req,timeout=8) as r:
            data=r.read().decode("utf-8","ignore")
        title="Osho World search"
        return {"content":f"Search/discovery result for: {question}","source":"OshoWorld","url":url,"confidence":0.72,"metadata":{"http_bytes":len(data),"title":title}}
    except Exception:
        return None
