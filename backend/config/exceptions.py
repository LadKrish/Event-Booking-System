from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    """Return all DRF errors as {"error": {"code": ..., "message": ...}}."""
    response = exception_handler(exc, context)
    if response is None:
        return None

    code = getattr(exc, "default_code", "error")
    if isinstance(response.data, dict) and "detail" in response.data:
        message = str(response.data["detail"])
    elif isinstance(response.data, dict):
        first_key = next(iter(response.data))
        val = response.data[first_key]
        message = str(val[0] if isinstance(val, list) else val)
    elif isinstance(response.data, list):
        message = str(response.data[0])
    else:
        message = str(response.data)

    response.data = {"error": {"code": str(code), "message": message}}
    return response
