import os
import unittest
from unittest.mock import patch, MagicMock

from connectors.llm import amazon_ergo

class AmazonErgoConnectorTests(unittest.TestCase):
    def test_status_without_credentials_is_not_configured(self):
        with patch.dict(os.environ, {}, clear=True):
            self.assertEqual(amazon_ergo.status()["status"], "not_configured")

    def test_ask_uses_bedrock_converse(self):
        fake = MagicMock()
        fake.converse.return_value = {"output":{"message":{"content":[{"text":"ok"}]}}}
        with patch.dict(os.environ, {
            "AWS_ACCESS_KEY_ID":"test",
            "AWS_SECRET_ACCESS_KEY":"test",
            "AWS_REGION":"us-east-1",
            "AMAZON_ERGO_MODEL_ID":"global.amazon.ergo-1.0",
        }, clear=True), patch.object(amazon_ergo, "boto3", MagicMock()) as b:
            b.client.return_value = fake
            self.assertEqual(amazon_ergo.ask("hello"), "ok")
            fake.converse.assert_called_once()
            self.assertEqual(fake.converse.call_args.kwargs["modelId"], "global.amazon.ergo-1.0")

if __name__ == "__main__":
    unittest.main()
