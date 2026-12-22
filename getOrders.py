import requests
from requests.exceptions import RequestException
import json
import pickle
from pathlib import Path
import signal
import sys

cookieFile = Path('session.cookies.pkl')
session = requests.Session()



def main():
    if cookieFile.exists() and cookieFile.is_file():
        with cookieFile.open('rb') as f:
            cookieJar = pickle.load(f)
            session.cookies.update(cookieJar)
            print(f'Loaded Cookies:\n{session.cookies.get_dict()}')

    # check if cookie is expired? not sure which though...
    
    r = session.get('https://www.tacobell.com/login/yum')
    print(f'{r.status_code}')
    print(f'{r.content}')

    trigger_otp_resp = session.post(
        'https://www.tacobell.com/api/userAuth/v1/idp/arrange-credentials',
        json={"client_id":"tb_us_web","identifier":"zpangolin@outlook.com","metadata":{"source":"WEB"}}
    )
    
    print(f'{trigger_otp_resp.status_code}')
    print(f'{trigger_otp_resp.content}')




def handle_exit_signal(signum, frame):
    sys.exit(0) # Raises SystemExit

if __name__ == "__main__":
    try:
        signal.signal(signal.SIGTERM, handle_exit_signal)
        main()
    except (KeyboardInterrupt, SystemExit, RequestException) as e:
        print(f'{e}')
    finally:
        with cookieFile.open('wb') as f:
            pickle.dump(session.cookies, f)
            print(f'Saved cookies to {cookieFile}')
