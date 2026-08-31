import urllib.request

req = urllib.request.Request('http://127.0.0.1:8001/api/students')
with urllib.request.urlopen(req, timeout=10) as response:
    print(response.read().decode())
