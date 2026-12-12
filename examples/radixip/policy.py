from http import HTTPStatus

from flask import Flask, request
from radixip import RadixPolicy

app = Flask(__name__)
policy = RadixPolicy.from_yaml("policy.yaml")


@app.get("/hello")
def hello():
    try:
        result = policy.check_request(request.remote_addr or "", request.method, request.path)
    except ValueError:
        return {"decision": "bad_request"}, HTTPStatus.BAD_REQUEST

    decision = result["decision"]
    if decision == "allow":
        return "hello\n"
    if decision == "limit":
        return result, HTTPStatus.TOO_MANY_REQUESTS, {
            "Retry-After": str(result["retry_after_seconds"])
        }
    if decision in {"block", "auto_ban"}:
        return result, HTTPStatus.FORBIDDEN
    return result, HTTPStatus.BAD_REQUEST


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8080)
