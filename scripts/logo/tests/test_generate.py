import importlib.util
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

module_path = Path(__file__).resolve().parents[1] / "generate.py"
spec = importlib.util.spec_from_file_location("offline_provider", module_path)
provider = importlib.util.module_from_spec(spec)
spec.loader.exec_module(provider)

SVG = b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="#123456"/></svg>'
ORIGIN = "https://provider.example"
ASSETS = "https://assets.example"
NAME = "icon.svg"


class Response:
    def __init__(self, body=SVG, status=200, location=None, media="image/svg+xml", length=None, failure=False):
        self.body, self.status, self.location, self.media_type = body, status, location, media
        self.length = len(body) if length is None else length
        self.failure = failure
        self.closed = False

    def __enter__(self):
        return self

    def __exit__(self, *_):
        self.closed = True

    def chunks(self):
        yield self.body[:10]
        if self.failure:
            raise TimeoutError()
        if len(self.body) > 10:
            yield self.body[10:]


class Client:
    offline_fixture = True

    def __init__(self, *responses, addresses=("1.1.1.1",)):
        self.responses = list(responses)
        self.requests = []
        self.resolve_calls = []
        self.address_list = addresses

    def addresses(self, host):
        self.resolve_calls.append(host)
        return self.address_list

    def request(self, url, *, address, headers, timeout):
        self.requests.append((url, address, headers, timeout))
        return self.responses.pop(0)


class BoundaryTests(unittest.TestCase):
    def setUp(self):
        directory = TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name).resolve()

    def run_asset(self, client, url=ORIGIN + "/asset", name=NAME, approved=True, credential="offline-fixture"):
        return provider.fetch_offline_asset(client, url, self.root, name, approved=approved, dummy_credential=credential)

    def deny(self, client, pattern, **kwargs):
        with self.assertRaisesRegex(provider.BoundaryError, pattern):
            self.run_asset(client, **kwargs)
        self.assertEqual(list(self.root.iterdir()), [])

    def test_approved_asset_and_redirect_strip_dummy_authorization(self):
        redirect = Response(status=302, location=ASSETS + "/result")
        response = Response()
        client = Client(redirect, response)
        record = self.run_asset(client)
        self.assertEqual((self.root / NAME).read_bytes(), SVG)
        self.assertEqual(record["sha256"], sha256(SVG).hexdigest())
        self.assertEqual(record["mode"], "OFFLINE_FIXTURE")
        self.assertEqual([row["credentialAttached"] for row in record["origins"]], [True, False])
        self.assertEqual(client.requests[0][2], {"Authorization": "Bearer offline-fixture"})
        self.assertEqual(client.requests[1][2], {})
        self.assertTrue(redirect.closed and response.closed)
        self.assertEqual(len(list(self.root.iterdir())), 1)

    def test_user_authority_required(self):
        client = Client(Response())
        self.deny(client, "approval", approved=False)
        self.assertEqual(client.requests, [])
        self.assertEqual(client.resolve_calls, [])

    def test_other_credentials_denied(self):
        self.deny(Client(Response()), "fixed offline credential", credential="dummy-other")

    def test_unapproved_redirect_denied_before_next_request(self):
        redirect = Response(status=302, location="https://outside.example/asset")
        client = Client(redirect)
        self.deny(client, "origin")
        self.assertEqual(len(client.requests), 1)
        self.assertTrue(redirect.closed)

    def test_private_addresses_deny_before_request(self):
        client = Client(Response(), addresses=("127.0.0.1",))
        self.deny(client, "address")
        self.assertEqual(client.requests, [])

    def test_redirect_limit(self):
        client = Client(*[Response(status=302, location="/another") for _ in range(3)])
        self.deny(client, "redirect limit")
        self.assertEqual(len(client.requests), 3)

    def test_invalid_destination(self):
        self.deny(Client(Response()), "filename|asset name", name="../outside.svg")

    def test_no_overwrite(self):
        output = self.root / NAME
        output.write_bytes(b"existing")
        with self.assertRaisesRegex(provider.BoundaryError, "overwrite"):
            self.run_asset(Client(Response()))
        self.assertEqual(output.read_bytes(), b"existing")
        self.assertEqual(list(self.root.iterdir()), [output])

    def test_unexpected_type(self):
        self.deny(Client(Response(media="text/plain")), "media type")

    def test_oversize(self):
        self.deny(Client(Response(length=provider.MAX_BODY_BYTES+1)), "size")

    def test_unsupported_markup(self):
        self.deny(Client(Response(body=b'<svg xmlns="http://www.w3.org/2000/svg"><unsupported /></svg>')), "element")

    def test_malformed_asset(self):
        self.deny(Client(Response(body=b"<svg")), "SVG payload")

    def test_partial_response(self):
        self.deny(Client(Response(length=len(SVG)+1)), "Incomplete provider body")

    def test_timeout_discards_partial_asset(self):
        response = Response(failure=True)
        self.deny(Client(response), "deadline")
        self.assertTrue(response.closed)

    def test_write_failure_removes_stage(self):
        with patch.object(provider.os, "link", side_effect=PermissionError):
            self.deny(Client(Response()), "unable to publish|Unable to publish")


if __name__ == "__main__":
    unittest.main(verbosity=2)
