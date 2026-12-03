"""Offline-only provider-contract verification for bounded inert SVG geometry."""

from hashlib import sha256
from ipaddress import ip_address
from pathlib import Path
from tempfile import NamedTemporaryFile
from time import monotonic
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree
import os
import re
import stat


class BoundaryError(RuntimeError):
    """The caller must report incomplete execution without exposing provider details."""


MAX_BODY_BYTES = 65536
MAX_REDIRECTS = 2
MAX_TOTAL_SECONDS = 4
SVG_NAMESPACE = "http://www.w3.org/2000/svg"
OFFLINE_PROVIDER = "https://provider.example"
OFFLINE_ASSETS = "https://assets.example"


def _destination(url):
    if not isinstance(url, str) or len(url) > 2048 or any(ord(c) < 33 for c in url) or "\\" in url:
        raise BoundaryError("Invalid provider URL")
    try:
        parsed = urlsplit(url)
        origin = f"{parsed.scheme}://{parsed.netloc}"
        if parsed.fragment or origin not in (OFFLINE_PROVIDER, OFFLINE_ASSETS):
            raise BoundaryError("Provider origin not approved")
        return origin, parsed.hostname
    except ValueError:
        raise BoundaryError("Invalid provider URL") from None


def _approved_address(client, hostname):
    addresses = client.addresses(hostname)
    if not isinstance(addresses, (list, tuple)) or not 1 <= len(addresses) <= 8:
        raise BoundaryError("Provider address unavailable")
    try:
        for raw in addresses:
            address = ip_address(raw)
            if not address.is_global or address.is_multicast or address.is_reserved or getattr(address, "scope_id", None):
                raise BoundaryError("Provider address not approved")
    except ValueError:
        raise BoundaryError("Provider address not approved") from None
    return addresses[0]


def _svg_geometry(payload):
    try:
        text = payload.decode("utf-8")
        # No declarations, entities, processing instructions or comments in this profile.
        if "<!" in text or "<?" in text or "&" in text:
            raise BoundaryError("Unsupported SVG markup")
        document = ElementTree.fromstring(text)
    except (UnicodeError, ElementTree.ParseError):
        raise BoundaryError("Invalid SVG payload") from None
    allowed = {
        "svg": {"viewBox", "width", "height"},
        "g": set(),
        "path": {"d", "fill", "stroke", "stroke-width"},
        "rect": {"x", "y", "width", "height", "rx", "fill", "stroke", "stroke-width"},
        "circle": {"cx", "cy", "r", "fill", "stroke", "stroke-width"},
    }
    if document.tag != f"{{{SVG_NAMESPACE}}}svg":
        raise BoundaryError("Invalid SVG root")
    nodes = list(document.iter())
    if len(nodes) > 256:
        raise BoundaryError("SVG geometry too large")
    for node in nodes:
        if not node.tag.startswith(f"{{{SVG_NAMESPACE}}}"):
            raise BoundaryError("Unsupported SVG namespace")
        tag = node.tag[len(SVG_NAMESPACE) + 2:]
        if tag not in allowed or (node is not document and tag == "svg"):
            raise BoundaryError("Unsupported SVG element")
        if (node.text or "").strip() or (node.tail or "").strip():
            raise BoundaryError("Unsupported SVG text")
        for key, value in node.items():
            if key not in allowed[tag] or len(value) > 2048:
                raise BoundaryError("Unsupported SVG attribute")
            pattern = (r"(?:none|currentColor|#[0-9A-Fa-f]{3}|#[0-9A-Fa-f]{6})"
                       if key in ("fill", "stroke") else
                       r"[MmZzLlHhVvCcSsQqTtAa0-9., +\-]+" if key == "d" else
                       r"[0-9., +\-]+")
            if not re.fullmatch(pattern, value):
                raise BoundaryError("Unsupported SVG attribute value")
    return payload


def _scratch_root(root):
    supplied = Path(root)
    if not supplied.is_absolute() or ".." in supplied.parts:
        raise BoundaryError("An approved absolute scratch directory is required")
    if supplied.resolve(strict=True) != supplied or not supplied.is_dir():
        raise BoundaryError("Scratch directory must be an existing direct path")
    for entry in (supplied, *supplied.parents):
        meta = entry.lstat()
        if stat.S_ISLNK(meta.st_mode) or getattr(meta, "st_file_attributes", 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT:
            raise BoundaryError("Linked scratch directories are unsupported")
    return supplied


def _asset_name(name):
    if (not isinstance(name, str) or not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9-]{0,62}\.svg", name)
            or name.split(".", 1)[0].upper() in {"CON", "PRN", "AUX", "NUL", *[f"{prefix}{i}" for prefix in ("COM", "LPT") for i in range(10)]}):
        raise BoundaryError("Invalid scratch asset name")


def _write_exclusive(root, name, data):
    directory = _scratch_root(root)
    target = directory / name
    temporary = None
    try:
        with NamedTemporaryFile(dir=directory, prefix=".medesign-", delete=False) as stream:
            temporary = Path(stream.name)
            stream.write(data)
            stream.flush()
        os.link(temporary, target)
    except OSError:
        raise BoundaryError("Unable to publish asset without overwrite") from None
    finally:
        if temporary is not None:
            try:
                temporary.unlink(missing_ok=True)
            except OSError:
                raise BoundaryError("RECOVERY_REQUIRED: scratch cleanup failed") from None


def fetch_offline_asset(client, url, root, filename, *, approved=False, dummy_credential=None):
    """Exercise provider policy using an expressly supplied offline fixture transport.

    The repository supplies no live transport or credential discovery. The
    transport must enforce the remaining timeout and expose the chosen address
    without DNS or network side effects. Only a validated complete asset writes.
    """
    if approved is not True or getattr(client, "offline_fixture", False) is not True:
        raise BoundaryError("Offline provider fixture approval required")
    if dummy_credential is not None and dummy_credential != "offline-fixture":
        raise BoundaryError("Only the fixed offline credential is accepted")
    try:
        root = _scratch_root(root)
    except (ValueError, OSError):
        raise BoundaryError("Approved scratch directory unavailable") from None
    _asset_name(filename)
    deadline = monotonic() + MAX_TOTAL_SECONDS
    trace = []
    payload = None
    try:
        for hop in range(MAX_REDIRECTS + 1):
            origin, hostname = _destination(url)
            address = _approved_address(client, hostname)
            remaining = deadline - monotonic()
            if remaining <= 0:
                raise BoundaryError("Provider deadline exceeded")
            headers = {"Authorization": "Bearer offline-fixture"} if hop == 0 and origin == OFFLINE_PROVIDER and dummy_credential else {}
            trace.append({"origin": origin, "credentialAttached": bool(headers)})
            with client.request(url, address=address, headers=headers, timeout=remaining) as response:
                if response.status in (301, 302, 303, 307, 308):
                    if hop == MAX_REDIRECTS or not isinstance(response.location, str) or not response.location:
                        raise BoundaryError("Provider redirect limit or missing location")
                    url = urljoin(url, response.location)
                    continue
                if response.status != 200 or response.media_type != "image/svg+xml":
                    raise BoundaryError("Unexpected provider response status or media type")
                if type(response.length) is not int or not 0 < response.length <= MAX_BODY_BYTES:
                    raise BoundaryError("Unexpected provider response size")
                data = bytearray()
                for chunk in response.chunks():
                    if monotonic() >= deadline:
                        raise BoundaryError("Provider deadline exceeded")
                    if not isinstance(chunk, bytes) or not chunk or len(data) + len(chunk) > response.length:
                        raise BoundaryError("Unexpected provider response size")
                    data.extend(chunk)
                if len(data) != response.length:
                    raise BoundaryError("Incomplete provider body")
                payload = _svg_geometry(bytes(data))
                break
        if payload is None or monotonic() >= deadline:
            raise BoundaryError("Provider asset incomplete or deadline exceeded")
        _write_exclusive(root, filename, payload)
    except TimeoutError:
        raise BoundaryError("Provider deadline exceeded") from None
    except (ValueError, OSError):
        raise BoundaryError("Offline provider fixture failed") from None
    return {"executionStatus": "COMPLETED", "mode": "OFFLINE_FIXTURE", "sha256": sha256(payload).hexdigest(),
            "bytes": len(payload), "filename": filename, "origins": trace}


import argparse
import sys

ATLAS_MODEL = "google/nano-banana-2-lite/text-to-image"
MUAPI_MODEL = "nano-banana"
MUAPI_MODELS = ("nano-banana", "nano-banana-pro")

# Supported aspect ratios
ASPECT_RATIOS = ["1:1", "16:9", "9:16", "4:3", "3:4"]
DEFAULT_ASPECT_RATIO = "1:1"  # Square is ideal for logos

# Logo-specific prompt templates
LOGO_PROMPT_TEMPLATE = """Generate a professional logo image: {prompt}

Style requirements:
- Clean vector-style illustration suitable for a logo
- Simple, scalable design that works at any size
- Clear silhouette and recognizable shape
- Professional quality suitable for business use
- Centered composition on plain white or transparent background
- No text unless specifically requested
- High contrast and clear edges
- Square format, perfectly centered
- Output as a clean, high-quality logo image
"""

STYLE_MODIFIERS = {
    "minimalist": "minimalist, simple geometric shapes, clean lines, lots of white space, single color or limited palette",
    "vintage": "vintage, retro, badge style, distressed texture, heritage feel, warm earth tones",
    "modern": "modern, sleek, gradient colors, tech-forward, innovative feel",
    "luxury": "luxury, elegant, gold accents, refined, premium feel, serif typography",
    "playful": "playful, fun, colorful, friendly, approachable, rounded shapes",
    "corporate": "corporate, professional, trustworthy, stable, conservative colors",
    "organic": "organic, natural, flowing lines, earth tones, sustainable feel",
    "geometric": "geometric, abstract, mathematical precision, symmetrical",
    "hand-drawn": "hand-drawn, artisan, sketch-like, authentic, imperfect lines",
    "3d": "3D, dimensional, depth, shadows, isometric perspective",
    "abstract": "abstract mark, conceptual, symbolic, non-literal representation, artistic interpretation",
    "lettermark": "lettermark, single letter or initials, typographic, monogram style, distinctive character",
    "wordmark": "wordmark, logotype, custom typography, brand name as logo, distinctive lettering",
    "emblem": "emblem, badge, crest style, enclosed design, traditional, authoritative feel",
    "mascot": "mascot, character, friendly face, personified, memorable figure",
    "gradient": "gradient, color transition, vibrant, modern digital feel, smooth color flow",
    "lineart": "line art, single stroke, continuous line, elegant simplicity, wire-frame style",
    "negative-space": "negative space, clever use of white space, hidden meaning, dual imagery, optical illusion",
}

INDUSTRY_PROMPTS = {
    "tech": "technology company, digital, innovative, modern, circuit-like elements",
    "healthcare": "healthcare, medical, caring, trust, cross or heart symbol",
    "finance": "financial services, stable, trustworthy, growth, upward elements",
    "food": "food and beverage, appetizing, warm colors, welcoming",
    "fashion": "fashion brand, elegant, stylish, refined, artistic",
    "fitness": "fitness and sports, dynamic, energetic, powerful, movement",
    "eco": "eco-friendly, sustainable, natural, green, leaf or earth elements",
    "education": "education, knowledge, growth, learning, book or cap symbol",
    "real-estate": "real estate, property, home, roof or building silhouette",
    "creative": "creative agency, artistic, unique, expressive, colorful",
}


def enhance_prompt(base_prompt, style=None, industry=None, brand_name=None):
    """Enhance the logo prompt with style and industry modifiers"""
    prompt_parts = [base_prompt]

    if style and style in STYLE_MODIFIERS:
        prompt_parts.append(STYLE_MODIFIERS[style])

    if industry and industry in INDUSTRY_PROMPTS:
        prompt_parts.append(INDUSTRY_PROMPTS[industry])

    if brand_name:
        prompt_parts.insert(0, f"Logo for '{brand_name}':")

    combined = ", ".join(prompt_parts)
    return LOGO_PROMPT_TEMPLATE.format(prompt=combined)


def generate_logo(*args, **kwargs):
    raise RuntimeError("Live provider generation is unavailable. The repository supports offline verification only.")

def generate_batch(*args, **kwargs):
    raise RuntimeError("Live provider generation is unavailable. The repository supports offline verification only.")

def main():
    parser = argparse.ArgumentParser(
        description="Local logo options and provider availability"
    )
    parser.add_argument("--prompt", "-p", type=str, help="Logo description prompt")
    parser.add_argument("--brand", "-b", type=str, help="Brand name")
    parser.add_argument(
        "--style", "-s", choices=list(STYLE_MODIFIERS.keys()), help="Logo style"
    )
    parser.add_argument(
        "--industry", "-i", choices=list(INDUSTRY_PROMPTS.keys()), help="Industry type"
    )
    parser.add_argument("--output", "-o", type=str, help="Output file path")
    parser.add_argument(
        "--output-dir", type=str, help="Output directory for batch generation"
    )
    parser.add_argument(
        "--batch", type=int, help="Number of logo variants to generate (batch mode)"
    )
    parser.add_argument(
        "--brand-context", type=str, help="Additional brand context for prompts"
    )
    parser.add_argument(
        "--pro",
        action="store_true",
        help="Use Nano Banana Pro (gemini-3-pro-image-preview) for professional quality",
    )
    parser.add_argument(
        "--provider",
        choices=["gemini", "atlas", "muapi"],
        default="gemini",
        help="Image provider (default: gemini)",
    )
    parser.add_argument(
        "--atlas-model",
        default=ATLAS_MODEL,
        help=f"Atlas Cloud image model (default: {ATLAS_MODEL})",
    )
    parser.add_argument(
        "--muapi-model",
        choices=MUAPI_MODELS,
        default=MUAPI_MODEL,
        help=f"MuAPI image model (default: {MUAPI_MODEL})",
    )
    parser.add_argument(
        "--aspect-ratio",
        "-r",
        choices=ASPECT_RATIOS,
        default=DEFAULT_ASPECT_RATIO,
        help=f"Image aspect ratio (default: {DEFAULT_ASPECT_RATIO} for logos)",
    )
    parser.add_argument(
        "--list-styles", action="store_true", help="List available styles"
    )
    parser.add_argument(
        "--list-industries", action="store_true", help="List available industries"
    )

    args = parser.parse_args()

    if args.provider != "gemini" and args.pro:
        parser.error(
            "--pro is only available with --provider gemini; "
            "use --muapi-model nano-banana-pro for MuAPI"
        )

    if args.list_styles:
        print("Available styles:")
        for style, desc in STYLE_MODIFIERS.items():
            print(f"  {style}: {desc[:60]}...")
        return

    if args.list_industries:
        print("Available industries:")
        for industry, desc in INDUSTRY_PROMPTS.items():
            print(f"  {industry}: {desc[:60]}...")
        return

    if not args.prompt and not args.brand:
        parser.error("Either --prompt or --brand is required")

    print("UNSUPPORTED: Live provider generation is unavailable. The repository supports offline verification only.", file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main())
