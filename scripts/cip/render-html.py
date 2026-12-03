#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
CIP HTML Presentation Renderer

Generates a professional HTML presentation from CIP mockup images
with detailed descriptions, concepts, and brand guidelines.
"""

import argparse
import json
import os
import sys
import base64
import html
import re
import stat
import struct
import zlib
from tempfile import NamedTemporaryFile
from pathlib import Path
from datetime import datetime

# Add parent directory for imports
sys.path.insert(0, str(Path(__file__).parent))
from core import search, get_cip_brief

# Deliverable descriptions for presentation
DELIVERABLE_INFO = {
    "business card": {
        "title": "Business Card",
        "concept": "First impression touchpoint for professional networking",
        "purpose": "Creates memorable brand recall during business exchanges",
        "specs": "Standard 3.5 x 2 inches, premium paper stock"
    },
    "letterhead": {
        "title": "Letterhead",
        "concept": "Official correspondence identity",
        "purpose": "Establishes credibility and professionalism in written communications",
        "specs": "A4/Letter size, digital and print versions"
    },
    "document template": {
        "title": "Document Template",
        "concept": "Branded document system for internal and external use",
        "purpose": "Ensures consistent brand representation across all documents",
        "specs": "Multiple formats: Word, PDF, Google Docs compatible"
    },
    "reception signage": {
        "title": "Reception Signage",
        "concept": "Brand presence in physical office environment",
        "purpose": "Creates strong first impression for visitors and reinforces brand identity",
        "specs": "3D dimensional letters, backlit LED options, premium materials"
    },
    "office signage": {
        "title": "Office Signage",
        "concept": "Wayfinding and brand presence system",
        "purpose": "Guides visitors while maintaining consistent brand experience",
        "specs": "Modular system with directional and informational signs"
    },
    "polo shirt": {
        "title": "Polo Shirt",
        "concept": "Professional team apparel",
        "purpose": "Creates unified team identity and brand ambassadorship",
        "specs": "Premium pique cotton, embroidered logo on left chest"
    },
    "t-shirt": {
        "title": "T-Shirt",
        "concept": "Casual brand apparel",
        "purpose": "Extends brand reach through everyday wear and promotional events",
        "specs": "High-quality cotton, screen print or embroidery options"
    },
    "vehicle": {
        "title": "Vehicle Branding",
        "concept": "Mobile brand advertising",
        "purpose": "Transforms fleet into moving billboards for maximum visibility",
        "specs": "Partial or full wrap, vinyl graphics, weather-resistant"
    },
    "van": {
        "title": "Van Branding",
        "concept": "Commercial vehicle identity",
        "purpose": "Professional fleet presence for service and delivery operations",
        "specs": "Full wrap design, high-visibility contact information"
    },
    "car": {
        "title": "Car Branding",
        "concept": "Executive vehicle identity",
        "purpose": "Professional presence for corporate and sales teams",
        "specs": "Subtle branding, door panels and rear window"
    },
    "envelope": {
        "title": "Envelope",
        "concept": "Branded mail correspondence",
        "purpose": "Extends brand identity to all outgoing mail",
        "specs": "DL, C4, C5 sizes with logo placement"
    },
    "folder": {
        "title": "Presentation Folder",
        "concept": "Document organization with brand identity",
        "purpose": "Professional presentation of proposals and materials",
        "specs": "A4/Letter pocket folder with die-cut design"
    }
}


def _workspace_directory(value):
    root = Path.cwd().resolve(strict=True)
    raw = Path(value)
    direct = raw if raw.is_absolute() else root / raw
    if ".." in direct.parts or not direct.is_relative_to(root):
        raise RuntimeError("Directory is outside the local workspace")
    entry = direct
    while entry != root:
        meta = entry.lstat()
        if not stat.S_ISDIR(meta.st_mode) or getattr(meta, "st_file_attributes", 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT:
            raise RuntimeError("Linked or invalid directory")
        entry = entry.parent
    if direct != direct.resolve(strict=True):
        raise RuntimeError("Linked directory")
    return direct


def get_image_base64(image_path):
    meta = image_path.lstat()
    if (not stat.S_ISREG(meta.st_mode) or meta.st_nlink != 1
            or getattr(meta, "st_file_attributes", 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT):
        raise RuntimeError("Only direct PNG images are supported")
    with image_path.open("rb") as image:
        content = image.read(1024 * 1024 + 1)
    if not 45 <= len(content) <= 1024 * 1024 or content[:8] != b"\x89PNG\r\n\x1a\n":
        raise RuntimeError("PNG format or size unsupported")
    return base64.b64encode(_inert_png(content)).decode("ascii")


def _inert_png(content):
    offset = 8
    stride = height = None
    compressed = []
    finished_data = False
    canonical = [content[:8]]
    while offset + 12 <= len(content):
        start = offset
        length, kind = struct.unpack_from(">I4s", content, offset)
        offset += 12 + length
        if offset > len(content) or not re.fullmatch(rb"[A-Za-z]{4}", kind):
            raise RuntimeError("Incomplete PNG chunk")
        body = content[start+8:offset-4]
        if zlib.crc32(kind + body) != struct.unpack_from(">I", content, offset-4)[0]:
            raise RuntimeError("PNG integrity check failed")
        if kind == b"IHDR" and start == 8 and length == 13:
            width, height, depth, color, compression, filter_method, interlace = struct.unpack(">IIBBBBB", body)
            channels = {0:1, 2:3, 4:2, 6:4}.get(color)
            if not 0 < width <= 4096 or not 0 < height <= 4096 or depth != 8 or not channels or any((compression, filter_method, interlace)):
                raise RuntimeError("PNG encoding unsupported")
            stride = width * channels + 1
            if stride * height > 16 * 1024 * 1024:
                raise RuntimeError("PNG decoded size unsupported")
        elif stride is None:
            raise RuntimeError("PNG header missing")
        elif kind == b"IDAT" and not finished_data:
            compressed.append(body)
        elif kind == b"IEND" and length == 0 and offset == len(content) and compressed:
            decoder = zlib.decompressobj()
            try:
                raw = decoder.decompress(b"".join(compressed), stride * height + 1)
            except zlib.error:
                raise RuntimeError("Invalid PNG pixel data") from None
            if len(raw) != stride*height or not decoder.eof or decoder.unused_data or any(mode > 4 for mode in raw[::stride]):
                raise RuntimeError("Incomplete or invalid PNG scanlines")
            canonical.append(content[start:offset])
            return b"".join(canonical)
        elif 65 <= kind[0] <= 90:
            raise RuntimeError("Unsupported critical PNG chunk")
        else:
            finished_data = bool(compressed)
            continue
        canonical.append(content[start:offset])
    raise RuntimeError("PNG is missing complete image data")


def _publish_html(images_dir, output_path, html_content):
    target = Path(output_path) if output_path is not None else images_dir / "cip-presentation.html"
    folder = _workspace_directory(target.parent)
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9-]{0,62}\.html", target.name):
        raise RuntimeError("Invalid presentation filename")
    target = folder / target.name
    temporary = None
    try:
        with NamedTemporaryFile(mode="w", encoding="utf-8", dir=folder, prefix=".cip-", delete=False) as output:
            temporary = Path(output.name)
            output.write(html_content)
        os.link(temporary, target)
    finally:
        if temporary is not None:
            temporary.unlink(missing_ok=True)
    return target


def get_deliverable_info(filename):
    """Extract deliverable type from filename and get info"""
    filename_lower = filename.lower()
    for key, info in DELIVERABLE_INFO.items():
        if key.replace(" ", "-") in filename_lower or key.replace(" ", "_") in filename_lower:
            return info
    # Default info
    return {
        "title": filename.replace("-", " ").replace("_", " ").title(),
        "concept": "Brand identity application",
        "purpose": "Extends brand presence across touchpoints",
        "specs": "Custom specifications"
    }


def generate_html(brand_name, industry, images_dir, output_path=None, style=None):
    """Generate HTML presentation from CIP images"""

    images_dir = _workspace_directory(images_dir)
    from itertools import islice
    images = sorted(islice(images_dir.glob("*.png"), 17))
    if not 1 <= len(images) <= 16 or sum(path.lstat().st_size for path in images) > 8 * 1024 * 1024:
        raise RuntimeError("Local PNG inventory is not within the supported bounds")

    # Get CIP brief for brand info
    brief = get_cip_brief(brand_name, industry, style)
    style_info = brief.get("style", {})
    industry_info = brief.get("industry", {})

    # Build HTML
    html_parts = [f'''<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{html.escape(str(brand_name), quote=True)} - Corporate Identity Program</title>
    <style>
        * {{
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }}
        body {{
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
            background: #0a0a0a;
            color: #ffffff;
            line-height: 1.6;
        }}
        .hero {{
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            text-align: center;
            padding: 4rem 2rem;
            background: linear-gradient(135deg, #1a1a2e 0%, #0a0a0a 100%);
        }}
        .hero h1 {{
            font-size: 4rem;
            font-weight: 700;
            letter-spacing: -0.02em;
            margin-bottom: 1rem;
            background: linear-gradient(135deg, #ffffff 0%, #888888 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }}
        .hero .subtitle {{
            font-size: 1.5rem;
            color: #888;
            margin-bottom: 3rem;
        }}
        .hero .meta {{
            display: flex;
            gap: 3rem;
            flex-wrap: wrap;
            justify-content: center;
        }}
        .hero .meta-item {{
            text-align: center;
        }}
        .hero .meta-label {{
            font-size: 0.75rem;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            color: #666;
            margin-bottom: 0.5rem;
        }}
        .hero .meta-value {{
            font-size: 1rem;
            color: #ccc;
        }}
        .section {{
            padding: 6rem 2rem;
            max-width: 1400px;
            margin: 0 auto;
        }}
        .section-title {{
            font-size: 2.5rem;
            font-weight: 600;
            margin-bottom: 1rem;
            color: #fff;
        }}
        .section-subtitle {{
            font-size: 1.1rem;
            color: #888;
            margin-bottom: 4rem;
            max-width: 600px;
        }}
        .deliverable {{
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 4rem;
            margin-bottom: 8rem;
            align-items: center;
        }}
        .deliverable:nth-child(even) {{
            direction: rtl;
        }}
        .deliverable:nth-child(even) > * {{
            direction: ltr;
        }}
        .deliverable-image {{
            position: relative;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        }}
        .deliverable-image img {{
            width: 100%;
            height: auto;
            display: block;
        }}
        .deliverable-content {{
            padding: 2rem 0;
        }}
        .deliverable-title {{
            font-size: 2rem;
            font-weight: 600;
            margin-bottom: 1rem;
            color: #fff;
        }}
        .deliverable-concept {{
            font-size: 1.1rem;
            color: #aaa;
            margin-bottom: 1.5rem;
            font-style: italic;
        }}
        .deliverable-purpose {{
            font-size: 1rem;
            color: #888;
            margin-bottom: 1.5rem;
            line-height: 1.8;
        }}
        .deliverable-specs {{
            display: inline-block;
            padding: 0.5rem 1rem;
            background: rgba(255, 255, 255, 0.05);
            border-radius: 8px;
            font-size: 0.85rem;
            color: #666;
        }}
        .color-palette {{
            display: flex;
            gap: 1rem;
            margin-top: 2rem;
        }}
        .color-swatch {{
            width: 60px;
            height: 60px;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        }}
        .footer {{
            text-align: center;
            padding: 4rem 2rem;
            border-top: 1px solid #222;
            color: #666;
        }}
        .footer p {{
            margin-bottom: 0.5rem;
        }}
        @media (max-width: 900px) {{
            .hero h1 {{
                font-size: 2.5rem;
            }}
            .deliverable {{
                grid-template-columns: 1fr;
                gap: 2rem;
            }}
            .deliverable:nth-child(even) {{
                direction: ltr;
            }}
        }}
    </style>
</head>
<body>
    <section class="hero">
        <h1>{html.escape(str(brand_name), quote=True)}</h1>
        <p class="subtitle">Corporate Identity Program</p>
        <div class="meta">
            <div class="meta-item">
                <div class="meta-label">Industry</div>
                <div class="meta-value">{html.escape(str(industry_info.get("Industry", industry.title())), quote=True)}</div>
            </div>
            <div class="meta-item">
                <div class="meta-label">Style</div>
                <div class="meta-value">{html.escape(str(style_info.get("Style Name", "Corporate")), quote=True)}</div>
            </div>
            <div class="meta-item">
                <div class="meta-label">Mood</div>
                <div class="meta-value">{html.escape(str(style_info.get("Mood", "Professional")), quote=True)}</div>
            </div>
            <div class="meta-item">
                <div class="meta-label">Deliverables</div>
                <div class="meta-value">{len(images)} Items</div>
            </div>
        </div>
    </section>

    <section class="section">
        <h2 class="section-title">Brand Applications</h2>
        <p class="section-subtitle">
            Comprehensive identity system designed to maintain consistency
            across all brand touchpoints and communications.
        </p>
''']

    # Add each deliverable
    for i, image_path in enumerate(images):
        info = get_deliverable_info(image_path.stem)
        img_src = "data:image/png;base64," + get_image_base64(image_path)

        html_parts.append(f'''
        <div class="deliverable">
            <div class="deliverable-image">
                <img src="{img_src}" alt="{html.escape(str(info['title']), quote=True)}" loading="lazy">
            </div>
            <div class="deliverable-content">
                <h3 class="deliverable-title">{html.escape(str(info['title']), quote=True)}</h3>
                <p class="deliverable-concept">{html.escape(str(info['concept']), quote=True)}</p>
                <p class="deliverable-purpose">{html.escape(str(info['purpose']), quote=True)}</p>
                <span class="deliverable-specs">{html.escape(str(info['specs']), quote=True)}</span>
            </div>
        </div>
''')

    # Close HTML
    html_parts.append(f'''
    </section>

    <footer class="footer">
        <p><strong>{html.escape(str(brand_name), quote=True)}</strong> Corporate Identity Program</p>
        <p>Generated on {datetime.now().strftime("%B %d, %Y")}</p>
        <p style="margin-top: 1rem; font-size: 0.8rem;">Powered by CIP Design Skill</p>
    </footer>
</body>
</html>
''')

    html_content = "".join(html_parts)

    output_path = _publish_html(images_dir, output_path, html_content)

    print(f"✅ HTML presentation generated: {output_path}")
    return str(output_path)


def main():
    parser = argparse.ArgumentParser(
        description="Generate HTML presentation from CIP mockups",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  # Generate HTML from CIP images directory
  python render-html.py --brand "TopGroup" --industry "consulting" --images ./topgroup-cip

  # Specify output path
  python render-html.py --brand "TopGroup" --industry "consulting" --images ./cip --output presentation.html
        """
    )

    parser.add_argument("--brand", "-b", required=True, help="Brand name")
    parser.add_argument("--industry", "-i", default="technology", help="Industry type")
    parser.add_argument("--style", "-s", help="Design style")
    parser.add_argument("--images", required=True, help="Directory containing CIP mockup images")
    parser.add_argument("--output", "-o", help="Output HTML file path")

    args = parser.parse_args()

    try:
        generate_html(args.brand, args.industry, args.images, args.output, args.style)
    except (OSError, RuntimeError, ValueError):
        print("INCOMPLETE: CIP input or output did not meet the local boundary", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
