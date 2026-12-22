time to do better job for 2026:
automating auth
orders endpoints + handling cursors / date scroll
web UI

login endpoint: https://www.tacobell.com/login/yum
paste otp: /api/userAuth/v1/oidc/oauth2/token

go to https://www.tacobell.com/profile/orders

lotsa requests on load

load more button: https://api.tacobell.com/app/v1/user/orders?cursor=IjMwZjI1NjVkLTFmYzQtNGI3NS1iNmM1LTU5MTNlZmUzMjY0ZSI=

