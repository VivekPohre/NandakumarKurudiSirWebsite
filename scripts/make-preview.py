# Turns dist-preview/index.html into a page body for the claude.ai preview
# (the preview host adds its own <html>/<head>/<body> wrapper).
import re, sys, pathlib
d = pathlib.Path(sys.argv[1])
html = (d / 'index.html').read_text(encoding='utf8')
head = re.search(r'<head>(.*?)</head>', html, re.S).group(1)
body = re.search(r'<body[^>]*>(.*)</body>', html, re.S).group(1)
head = re.sub(r'<meta charset[^>]*>|<meta name="viewport"[^>]*>', '', head)
head = re.sub(r'<title>.*?</title>', '<title>Pt. Nandakumar Kurudi</title>', head)
(d / 'preview.html').write_text(head + '\n' + body, encoding='utf8')
