"""Desktop launcher: python app.py"""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
import os,threading,webbrowser
os.chdir(Path(__file__).resolve().parent)
server=ThreadingHTTPServer(("127.0.0.1",8765),SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url="http://127.0.0.1:8765/index.html"
try:
 import webview
 webview.create_window("Shards of the Crescent",url,width=1280,height=800,min_size=(900,600))
 webview.start()
except ImportError:
 print("لنافذة تطبيق: pip install pywebview")
 webbrowser.open(url)
 input("اضغطي Enter لإيقاف الخادم...")
server.shutdown()
