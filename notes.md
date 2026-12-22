time to do better job for 2026:
automating auth
orders endpoints + handling cursors / date scroll
web UI

Login page: https://www.tacobell.com/login/yum
Order page: https://www.tacobell.com/profile/orders


saved some HTTP Archive files from devtools network log (won't commit in case of sensitive info)
- dang nevermind, chrome strips a lot of the info from it
- settings > pref > network > allow generate sensitive HAR

final filters I'm using:
tacobell.com -https://www.tacobell.com/_next -/_static/ -/images/ -QFGhM -dam.tacobell.com

might be missing some stuff, but is fine for now
can also hide extension URLs and data URLs under More Filters
oh cool, after applying filters, can right click an entry and copy all listed into unsanitized HAR


---------------------------------------
Trigger OTP Email
POST https://www.tacobell.com/api/userAuth/v1/idp/arrange-credentials
body: {"client_id":"tb_us_web","identifier":"zpangolin@outlook.com","metadata":{"source":"WEB"}}

Submit OTP
POST https://www.tacobell.com/api/userAuth/v1/oidc/oauth2/token
body (form data): client_id=tb_us_web&credential=804215&grant_type=client_credentials&identifier=zpangolin%40outlook.com
response has token

GET https://www.tacobell.com/api/delete-auth-cookies

GET https://www.tacobell.com/tacobellwebservices/v4/tacobell/users
request header has Bearer token (the access_token from /token endpoint)
response has my user info

Initial orders load:
GET https://api.tacobell.com/app/v1/user/orders?cursor=

Subsequent Load More clicks:
GET https://api.tacobell.com/app/v1/user/orders?cursor=IjMwZjI1NjVkLTFmYzQtNGI3NS1iNmM1LTU5MTNlZmUzMjY0ZSI=
GET https://api.tacobell.com/app/v1/user/orders?cursor=ImM3ZGQ1ZWNmLTJlNjAtNDk3Mi1hNzhlLTdjNTZmYzRlODk3YiI=
GET https://api.tacobell.com/app/v1/user/orders?cursor=IjJlYzQwOTUzLTJiYzgtNDEyMS05MzA2LTI0MjhmOTAyMzMzNCI=

Expanding individual orders:
GET https://www.tacobell.com/tacobellwebservices/v4/tacobell/users/current/orders/6904ab00-d80f-471d-bcb8-982451f40873
GET https://www.tacobell.com/tacobellwebservices/v4/tacobell/users/current/orders/8eaae1e3-b213-4500-be59-1b6dee23967f
GET https://www.tacobell.com/tacobellwebservices/v4/tacobell/users/current/orders/abd615b8-cea3-4a27-bb3e-a41b522ff674
GET https://www.tacobell.com/tacobellwebservices/v4/tacobell/users/current/orders/2ec40953-2bc8-4121-9306-2428f9023334

---------------------------------------

load more button: https://api.tacobell.com/app/v1/user/orders?cursor=IjMwZjI1NjVkLTFmYzQtNGI3NS1iNmM1LTU5MTNlZmUzMjY0ZSI=

^ cursor looks base64 encoded
IjMwZjI1NjVkLTFmYzQtNGI3NS1iNmM1LTU5MTNlZmUzMjY0ZSI= decodes to: "30f2565d-1fc4-4b75-b6c5-5913efe3264e"
also looks like I can only scroll back to about a year


performed 3 order expansions too
example: https://www.tacobell.com/tacobellwebservices/v4/tacobell/users/current/orders/6904ab00-d80f-471d-bcb8-982451f40873

When I expanded an order ( https://www.tacobell.com/tacobellwebservices/v4/tacobell/users/current/orders/abd615b8-cea3-4a27-bb3e-a41b522ff674 )
I found "code" and "guid" fields both as "abd615b8-cea3-4a27-bb3e-a41b522ff674"


looked for that guid in one of the orders endpoint responses ( https://api.tacobell.com/app/v1/user/orders?cursor=IjJlYzQwOTUzLTJiYzgtNDEyMS05MzA2LTI0MjhmOTAyMzMzNCI= )
found matching orderID abd615b8-cea3-4a27-bb3e-a41b522ff674

response format is interesting, parent "edges" with "nodes" within
sounds like a graph, is it graphql?

---------------------------------------

How do we get the cursor?
in the first /orders response, I do see the IjMwZjI1NjVkLTFmYzQtNGI3NS1iNmM1LTU5MTNlZmUzMjY0ZSI= cursor, but there are several other fields in the json named cursor too

In the first /orders response, there are 19 matching fields for "cursor"
so maybe each order entry has its own cursor, and doing a fetch with that given cursor loads more from there

"pageInfo" object has "hasNextPage" field (set to true in the first /orders response, and false in the very last /orders fetch)
order entries seem sorted, so I can just take the very last cursor I find

so I should keep fetching last cursor while hasNextPage is true

---------------------------------------

Let me first start with seeing if I can trigger OTP and fetch my user info

---------------------------------------

actually let me first test saving cookies
https://httpbin.org/
GET https://httpbin.org/cookies

---------------------------------------
hitting 403 unauthorized, even for the yum login form page

try out Scrapling?

tried some extra header stuff with curl_cffi, but am giving up for now

---------------------------------------

just captured the data from devtools myself, will focus on parsing it