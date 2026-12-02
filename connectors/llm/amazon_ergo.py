import os

try:
    import boto3
except ImportError:
    boto3 = None

MODEL_ID = os.getenv("AMAZON_ERGO_MODEL_ID", "global.amazon.ergo-1.0")
REGION = os.getenv("AWS_REGION", "us-east-1")

def status():
    configured = bool(os.getenv("AWS_ACCESS_KEY_ID") and os.getenv("AWS_SECRET_ACCESS_KEY"))
    return {
        "provider": "amazon_ergo",
        "model": MODEL_ID,
        "configured": configured,
        "runtime": "amazon_bedrock",
        "status": "ready" if configured and boto3 else "not_configured"
    }

def ask(prompt, max_tokens=2048):
    if boto3 is None:
        return "[amazon_ergo connector: boto3 not installed]"
    if not os.getenv("AWS_ACCESS_KEY_ID") or not os.getenv("AWS_SECRET_ACCESS_KEY"):
        return "[amazon_ergo connector: AWS Bedrock credentials not configured]"
    client = boto3.client("bedrock-runtime", region_name=REGION)
    response = client.converse(
        modelId=MODEL_ID,
        messages=[{"role":"user","content":[{"text":prompt}]}],
        inferenceConfig={"maxTokens": max_tokens},
    )
    blocks = response.get("output", {}).get("message", {}).get("content", [])
    text = "".join(b.get("text","") for b in blocks if b.get("text"))
    return text or "[amazon_ergo error: empty response]"
