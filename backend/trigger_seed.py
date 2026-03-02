import requests
try:
    res = requests.post("http://127.0.0.1:8000/seed")
    print(res.status_code)
    print(res.json())
except Exception as e:
    print(e)
