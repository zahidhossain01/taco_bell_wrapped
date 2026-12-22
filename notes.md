time to do better job for 2026:
automating auth
orders endpoints + handling cursors / date scroll
web UI

login endpoint: https://www.tacobell.com/login/yum

trigger OTP email:
https://www.tacobell.com/api/userAuth/v1/idp/arrange-credentials

submit otp: /api/userAuth/v1/oidc/oauth2/token

go to https://www.tacobell.com/profile/orders

lotsa requests on load

load more button: https://api.tacobell.com/app/v1/user/orders?cursor=IjMwZjI1NjVkLTFmYzQtNGI3NS1iNmM1LTU5MTNlZmUzMjY0ZSI=

^ cursor looks base64 encoded
IjMwZjI1NjVkLTFmYzQtNGI3NS1iNmM1LTU5MTNlZmUzMjY0ZSI= decodes to: "30f2565d-1fc4-4b75-b6c5-5913efe3264e"

saved some HTTP Archive files from devtools log (won't commit in case of sensitive info)
- dang nevermind, chrome strips a lot of the info from it
- settings > pref > network > allow generate sensitive HAR

recording new HARs
clicked Load More 3 times

performed 3 order expansions too
example: https://www.tacobell.com/tacobellwebservices/v4/tacobell/users/current/orders/6904ab00-d80f-471d-bcb8-982451f40873

also looks like I can only scroll back to about a year


When I expanded an order ( https://www.tacobell.com/tacobellwebservices/v4/tacobell/users/current/orders/abd615b8-cea3-4a27-bb3e-a41b522ff674 )
I found "code" and "guid" fields both as "abd615b8-cea3-4a27-bb3e-a41b522ff674"

looked for that guid in the orders endpoint response ( https://api.tacobell.com/app/v1/user/orders?cursor=IjJlYzQwOTUzLTJiYzgtNDEyMS05MzA2LTI0MjhmOTAyMzMzNCI= )
found orderID abd615b8-cea3-4a27-bb3e-a41b522ff674

response format is interesting, parent "edges" with "nodes" within
sounds like a graph, is it graphql?

to filter out urls in devtools, space separated list with (-) prepended | or just omit the - and click invert box`

final filters I'm using:
tacobell.com -https://www.tacobell.com/_next -/_static/ -/images/ -QFGhM -dam.tacobell.com

might be missing some stuff, but is fine for now

can also hide extension URLs under More Filters

oh cool, after applying filters, can right click an entry and copy all listed into unsanitized HAR



PLAN:
/arrange-credentials
/token
/orders