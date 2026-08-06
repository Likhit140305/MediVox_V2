from urllib.parse import parse_qs
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser
from rest_framework_simplejwt.tokens import AccessToken
from accounts.models import User

@database_sync_to_async
def get_user(token_key):
    try:
        access_token = AccessToken(token_key)
        user_id = access_token["user_id"]
        return User.objects.get(id=user_id, is_active=True)
    except Exception:
        return AnonymousUser()

class JWTAuthMiddleware:
    """
    Middleware to authenticate WebSockets using JWT access token from cookies.
    """
    def __init__(self, inner):
        self.inner = inner

    async def __call__(self, scope, receive, send):
        from http.cookies import SimpleCookie
        headers = dict(scope.get("headers", []))
        
        cookie_header = headers.get(b"cookie", b"").decode("utf-8")
        token = None
        
        if cookie_header:
            cookie = SimpleCookie(cookie_header)
            if "mvx_access" in cookie:
                token = cookie["mvx_access"].value
        
        if not token:
            query_string = scope.get("query_string", b"").decode("utf-8")
            params = parse_qs(query_string)
            if "token" in params:
                token = params["token"][0]
        
        if token:
            scope["user"] = await get_user(token)
        else:
            scope["user"] = AnonymousUser()
            
        return await self.inner(scope, receive, send)
