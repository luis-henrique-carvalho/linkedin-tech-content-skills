#!/usr/bin/env python3
"""Unified media deep module: Iconify icon caching + deterministic GIF/MP4/PDF rendering."""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.parse
import urllib.request
from pathlib import Path

from playwright.sync_api import Page, sync_playwright

REPO_ROOT = Path(__file__).resolve().parent.parent
ICONS_DIR = REPO_ROOT / "assets" / "icons"

ALIASES = {
    "aws-ec2": "logos/aws-ec2",
    "aws-s3": "logos/aws-s3",
    "aws-dynamodb": "logos/aws-dynamodb",
    "aws-lambda": "logos/aws-lambda",
    "aws-sqs": "logos/aws-sqs",
    "aws-sns": "logos/aws-sns",
    "aws-eventbridge": "logos/aws-eventbridge",
    "aws-vpc": "logos/aws-vpc",
    "aws-api-gateway": "logos/aws-api-gateway",
    "aws-cloudfront": "logos/aws-cloudfront",
    "aws-rds": "logos/aws-rds",
    "aws-ecs": "logos/aws-ecs",
    "aws-eks": "logos/aws-eks",
    "aws-elb": "logos/aws-elb",
    "aws-iam": "logos/aws-iam",
    "aws-kms": "logos/aws-kms",
    "python": "logos/python",
    "node": "logos/nodejs-icon",
    "nodejs": "logos/nodejs-icon",
    "java": "logos/java",
    "redis": "logos/redis",
    "docker": "logos/docker-icon",
    "postgres": "logos/postgresql",
    "postgresql": "logos/postgresql",
    "rabbitmq": "logos/rabbitmq-icon",
    "kubernetes": "logos/kubernetes",
    "go": "logos/go",
    "typescript": "logos/typescript-icon",
    "kafka": "logos/kafka-icon",
    "github": "logos/github-icon",
    "globe": "lucide/globe",
    "router": "lucide/router",
    "network": "lucide/network",
    "shield": "lucide/shield-check",
    "server": "lucide/server",
    "lock": "lucide/lock",
}

PREFERRED_PREFIXES = ("logos:", "devicon:", "skill-icons:", "simple-icons:", "lucide:")
ICON_REF_RE = re.compile(r"assets/icons/([a-zA-Z0-9_-]+)\.svg")


def http_get(url: str) -> bytes:
    """Fetch remote bytes with a deterministic User-Agent."""
    req = urllib.request.Request(url, headers={"User-Agent": "linkedin-tech-content-media/1.0"})
    with urllib.request.urlopen(req, timeout=15) as resp:
        return resp.read()


def search_iconify(query: str, limit: int = 10) -> list[str]:
    """Search Iconify API for candidate icon IDs."""
    url = f"https://api.iconify.design/search?query={urllib.parse.quote(query)}&limit={limit}"
    data = json.loads(http_get(url).decode("utf-8"))
    return data.get("icons", [])


def resolve_iconify_id(name: str) -> str | None:
    """Map an icon alias, prefix:name, or search query to an Iconify path."""
    if "/" in name:
        return name
    if ":" in name:
        return name.replace(":", "/", 1)
    if name.lower() in ALIASES:
        return ALIASES[name.lower()]

    candidates = search_iconify(name, limit=20)
    if not candidates:
        return None
    for prefix in PREFERRED_PREFIXES:
        for candidate in candidates:
            if candidate.startswith(prefix):
                return candidate.replace(":", "/", 1)
    return candidates[0].replace(":", "/", 1)


def fetch_icon(name: str, out_dir: Path = ICONS_DIR, force: bool = False, color: str = "#f8f8f2") -> Path | None:
    """Download and cache a single SVG icon in out_dir."""
    out_dir.mkdir(parents=True, exist_ok=True)
    safe_name = name.lower().replace(":", "-").replace("/", "-")
    dest = out_dir / f"{safe_name}.svg"
    if dest.exists() and not force:
        return dest

    iconify_path = resolve_iconify_id(name)
    if not iconify_path:
        print(f"not found: {name}", file=sys.stderr)
        return None

    url = f"https://api.iconify.design/{iconify_path}.svg"
    try:
        svg_text = http_get(url).decode("utf-8")
    except Exception as exc:
        print(f"failed {name} ({url}): {exc}", file=sys.stderr)
        return None

    if "currentColor" in svg_text:
        svg_text = svg_text.replace("currentColor", color)

    dest.write_text(svg_text, encoding="utf-8")
    return dest


def ensure_referenced_icons(html_path: Path, icons_dir: Path = ICONS_DIR) -> list[str]:
    """Ensure every SVG icon referenced by html_path exists locally."""
    html_text = html_path.read_text(encoding="utf-8")
    fetched: list[str] = []
    for name in sorted(set(ICON_REF_RE.findall(html_text))):
        target = icons_dir / f"{name}.svg"
        if not target.exists():
            if fetch_icon(name, out_dir=icons_dir):
                fetched.append(name)
    return fetched


def _resolve_preview_dir(preview_dir: Path | None, slug: str) -> Path:
    """Guarantee preview PNGs land outside the workspace (in $TMPDIR / tempfile)."""
    if preview_dir is None:
        base = Path(os.environ.get("TMPDIR") or tempfile.gettempdir())
        return Path(tempfile.mkdtemp(prefix=f"conteudo_preview_{slug}_", dir=base))

    resolved = preview_dir.resolve()
    try:
        resolved.relative_to(REPO_ROOT.resolve())
    except ValueError:
        resolved.mkdir(parents=True, exist_ok=True)
        return resolved

    raise ValueError(
        f"Preview directory must live outside the workspace ({REPO_ROOT}); got {resolved}"
    )


def _wait_assets_ready(page: Page) -> None:
    """Wait until web fonts and all <img> / SVG <image> elements finish loading."""
    page.evaluate("() => document.fonts.ready")
    page.evaluate(
        """() => Promise.all([
            ...Array.from(document.querySelectorAll('img')).map((img) =>
                img.complete ? Promise.resolve() : new Promise((res) => {
                    img.addEventListener('load', res, { once: true });
                    img.addEventListener('error', res, { once: true });
                })
            ),
            ...Array.from(document.querySelectorAll('image')).map((img) => {
                const href = img.getAttribute('href') || img.getAttributeNS('http://www.w3.org/1999/xlink', 'href');
                if (!href) return Promise.resolve();
                return fetch(href).then(() => undefined).catch(() => undefined);
            })
        ])"""
    )


def _render_infographic(
    html_path: Path,
    output_path: Path,
    preview_dir: Path,
    width: int,
    height: int,
    fps: int,
    duration: float,
    scale: int,
    mp4: bool,
) -> dict:
    """Render an animated 800x1000 SVG infographic into GIF/MP4 + temp preview PNGs."""
    total_frames = max(1, round(fps * duration))
    tmpdir = Path(tempfile.mkdtemp(prefix="svg_render_"))
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            page = browser.new_page(
                viewport={"width": width, "height": height},
                device_scale_factor=scale,
            )
            page.goto(html_path.resolve().as_uri(), wait_until="load")
            _wait_assets_ready(page)
            has_render = page.evaluate("() => typeof window.renderAt === 'function'")
            if not has_render:
                browser.close()
                raise RuntimeError(
                    f"{html_path.name} does not expose window.renderAt(t) from editorial-kit.js"
                )
            for idx in range(total_frames):
                t = idx / total_frames
                page.evaluate(f"window.renderAt({t:.6f})")
                page.screenshot(path=str(tmpdir / f"frame_{idx:04d}.png"))
            browser.close()

        output_path.parent.mkdir(parents=True, exist_ok=True)
        pattern = str(tmpdir / "frame_%04d.png")

        if mp4 or output_path.suffix.lower() == ".mp4":
            subprocess.run(
                [
                    "ffmpeg", "-y", "-framerate", str(fps), "-i", pattern,
                    "-vf", f"scale={width}:{height}:flags=lanczos,format=yuv420p",
                    "-c:v", "libx264", "-preset", "slow", "-crf", "16",
                    "-movflags", "+faststart", str(output_path),
                ],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
        else:
            palette = tmpdir / "palette.png"
            scale_filter = f"scale={width}:{height}:flags=lanczos" if scale > 1 else "null"
            subprocess.run(
                [
                    "ffmpeg", "-y", "-framerate", str(fps), "-i", pattern,
                    "-vf", f"{scale_filter},palettegen=max_colors=256:stats_mode=full",
                    str(palette),
                ],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            subprocess.run(
                [
                    "ffmpeg", "-y", "-framerate", str(fps), "-i", pattern, "-i", str(palette),
                    "-lavfi", f"[0:v]{scale_filter}[v];[v][1:v]paletteuse=dither=none",
                    "-loop", "0", str(output_path),
                ],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )

        preview_file = preview_dir / f"{html_path.stem}-preview.png"
        mobile_preview_file = preview_dir / f"{html_path.stem}-mobile-390.png"
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(output_path), "-vframes", "1", str(preview_file)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        subprocess.run(
            [
                "ffmpeg", "-y", "-i", str(preview_file),
                "-vf", "scale=390:-1:flags=lanczos",
                str(mobile_preview_file),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        return {
            "kind": "mp4" if (mp4 or output_path.suffix.lower() == ".mp4") else "gif",
            "output": str(output_path.resolve()),
            "bytes": output_path.stat().st_size,
            "frames": total_frames,
            "previews": [str(preview_file), str(mobile_preview_file)],
        }
    finally:
        shutil.rmtree(tmpdir, ignore_errors=True)


def _render_carousel(html_path: Path, output_path: Path, preview_dir: Path, scale: int = 2) -> dict:
    """Render a 1080x1350 multi-slide HTML carousel into PDF + high-DPI slide PNGs."""
    output_path.parent.mkdir(parents=True, exist_ok=True)
    previews: list[str] = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1080, "height": 1350}, device_scale_factor=scale)
        page.goto(html_path.resolve().as_uri(), wait_until="load")
        _wait_assets_ready(page)

        page.pdf(
            path=str(output_path),
            width="1080px",
            height="1350px",
            print_background=True,
            margin={"top": "0px", "right": "0px", "bottom": "0px", "left": "0px"},
            prefer_css_page_size=True,
        )

        slides = page.locator("section.slide")
        count = slides.count()
        for idx in range(count):
            slide_png = preview_dir / f"slide-{idx + 1:02d}.png"
            slides.nth(idx).screenshot(path=str(slide_png))
            previews.append(str(slide_png))

        browser.close()

    return {
        "kind": "carousel-pdf",
        "output": str(output_path.resolve()),
        "bytes": output_path.stat().st_size,
        "slides": count,
        "previews": previews,
    }


def render_media(
    html_path: Path,
    output_path: Path | None = None,
    *,
    width: int = 800,
    height: int = 1000,
    fps: int = 25,
    duration: float = 4.8,
    scale: int = 2,
    mp4: bool = False,
    preview_dir: Path | None = None,
) -> dict:
    """Render an HTML visual (auto-detecting carousel vs infographic) and return metadata."""
    if not html_path.exists():
        raise FileNotFoundError(f"HTML file not found: {html_path}")

    html_text = html_path.read_text(encoding="utf-8")
    is_carousel = "section class=\"slide\"" in html_text or "section class='slide'" in html_text
    if output_path is None:
        ext = ".pdf" if is_carousel else (".mp4" if mp4 else ".gif")
        output_path = html_path.with_suffix(ext)

    fetched_icons = ensure_referenced_icons(html_path)
    resolved_preview_dir = _resolve_preview_dir(preview_dir, html_path.stem)

    if is_carousel or output_path.suffix.lower() == ".pdf":
        result = _render_carousel(html_path, output_path, resolved_preview_dir, scale=scale)
    else:
        result = _render_infographic(
            html_path, output_path, resolved_preview_dir, width, height, fps, duration, scale, mp4
        )
    result["fetchedIcons"] = fetched_icons
    return result


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Unified media pipeline for linkedin-tech-content-skills")
    sub = parser.add_subparsers(dest="command", required=True)

    p_icons = sub.add_parser("icons", help="Download/search SVG icons from Iconify into assets/icons/")
    p_icons.add_argument("icons", nargs="*", help="Icon names or Iconify IDs")
    p_icons.add_argument("--search", help="Search Iconify without downloading")
    p_icons.add_argument("--out", type=Path, default=ICONS_DIR)
    p_icons.add_argument("--color", default="#f8f8f2")
    p_icons.add_argument("--force", action="store_true")

    p_render = sub.add_parser("render", help="Render HTML infographic (GIF/MP4) or carousel (PDF)")
    p_render.add_argument("html", type=Path)
    p_render.add_argument("output", type=Path, nargs="?", default=None)
    p_render.add_argument("--width", type=int, default=800)
    p_render.add_argument("--height", type=int, default=1000)
    p_render.add_argument("--fps", type=int, default=25)
    p_render.add_argument("--duration", type=float, default=4.8)
    p_render.add_argument("--scale", type=int, default=2)
    p_render.add_argument("--mp4", action="store_true")
    p_render.add_argument("--preview-dir", type=Path, default=None)
    p_render.add_argument("--json", action="store_true")

    return parser


def main() -> None:
    parser = build_parser()
    args = parser.parse_args()

    if args.command == "icons":
        if args.search:
            for item in search_iconify(args.search, limit=20):
                print(item)
            return
        if not args.icons:
            parser.error("Provide at least one icon name or --search <query>")
        ok = 0
        for icon in args.icons:
            res = fetch_icon(icon, out_dir=args.out, force=args.force, color=args.color)
            if res:
                print(f"ready: {res.name}")
                ok += 1
        if ok == 0:
            sys.exit(1)
        return

    if args.command == "render":
        result = render_media(
            args.html,
            args.output,
            width=args.width,
            height=args.height,
            fps=args.fps,
            duration=args.duration,
            scale=args.scale,
            mp4=args.mp4,
            preview_dir=args.preview_dir,
        )
        if args.json:
            print(json.dumps(result, ensure_ascii=False))
        else:
            mb = result["bytes"] / (1024 * 1024)
            print(f"Generated {result['output']} ({mb:.2f} MB) | previews: {result['previews']}")


if __name__ == "__main__":
    main()
