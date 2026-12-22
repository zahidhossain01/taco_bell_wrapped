import json
import signal
import sys
from pathlib import Path

import urllib3
from curl_cffi import requests
from curl_cffi.requests.exceptions import RequestException

BASE = 'https://www.tacobell.com'
cookieFile = Path('session.cookies.json')

# verification disabled because of the corporate TLS-inspecting proxy
urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

# impersonate="chrome" mimics Chrome's TLS/HTTP2 fingerprint AND sets a matching
# User-Agent / sec-ch-ua, so do not override those headers by hand.
session = requests.Session(impersonate='chrome', verify=False)

DOC_HEADERS = {
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    'Upgrade-Insecure-Requests': '1',
    'Sec-Fetch-Dest': 'document',
    'Sec-Fetch-Mode': 'navigate',
    'Sec-Fetch-Site': 'none',
    'Sec-Fetch-User': '?1',
}

XHR_HEADERS = {
    'Accept': 'application/json, text/plain, */*',
    'Accept-Language': 'en-US,en;q=0.9',
    'Content-Type': 'application/json',
    'Origin': BASE,
    'Referer': f'{BASE}/login/yum',
    'Sec-Fetch-Dest': 'empty',
    'Sec-Fetch-Mode': 'cors',
    'Sec-Fetch-Site': 'same-origin',
}


def load_cookies():
    if not cookieFile.is_file():
        return
    for c in json.loads(cookieFile.read_text()):
        session.cookies.set(c['name'], c['value'], domain=c['domain'], path=c['path'])
    print(f'Loaded {len(session.cookies.jar)} cookies')


def save_cookies():
    data = [
        {'name': c.name, 'value': c.value, 'domain': c.domain, 'path': c.path}
        for c in session.cookies.jar
    ]
    cookieFile.write_text(json.dumps(data, indent=2))
    print(f'Saved {len(data)} cookies to {cookieFile}')


def main():
    load_cookies()

    # Warm-up: visit like a browser so Akamai cookies (bm_sz, ak_bmsc, _abck) get set.
    r = session.get(f'{BASE}/', headers=DOC_HEADERS)
    print(f'GET / -> {r.status_code}')
    r = session.get(f'{BASE}/login/yum', headers={**DOC_HEADERS, 'Sec-Fetch-Site': 'same-origin'})
    print(f'GET /login/yum -> {r.status_code}')
    if r.status_code == 403:
        print(r.text[:300])
        print('Still blocked by Akamai; see notes about browser bootstrap.')
        return

    # NOTE: this sends a real OTP to the mailbox. Don't run repeatedly.
    resp = session.post(
        f'{BASE}/api/userAuth/v1/idp/arrange-credentials',
        headers=XHR_HEADERS,
        json={'client_id': 'tb_us_web', 'identifier': 'zpangolin@outlook.com', 'metadata': {'source': 'WEB'}},
    )
    print(f'POST arrange-credentials -> {resp.status_code}')
    print(resp.text[:500])


def handle_exit_signal(signum, frame):
    sys.exit(0)  # Raises SystemExit


if __name__ == '__main__':
    try:
        signal.signal(signal.SIGTERM, handle_exit_signal)
        main()
    except (KeyboardInterrupt, SystemExit, RequestException) as e:
        print(f'{e}')
    finally:
        save_cookies()
