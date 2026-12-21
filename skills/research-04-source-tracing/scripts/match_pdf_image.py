"""Find identical decoded images in a PDF. No network or file writes."""

import argparse
import json
import sys
from pathlib import Path


def compare(pdf, image, page_numbers):
    from PIL import Image
    from pypdf import PdfReader

    reader = PdfReader(str(pdf))
    numbers = list(dict.fromkeys(page_numbers)) if page_numbers else range(1, len(reader.pages) + 1)
    if not numbers or min(numbers) < 1 or max(numbers) > len(reader.pages):
        raise ValueError(f"PDF 页序应在 1 到 {len(reader.pages)} 之间")
    with Image.open(image) as source:
        size = source.size
        expected = source.convert("RGBA").tobytes()

    hits, failures = [], []
    checked = 0
    for number in numbers:
        try:
            images = reader.pages[number - 1].images
            count = len(images)
        except Exception as error:
            failures.append({"page": number, "error": str(error)})
            continue
        for idx in range(count):
            try:
                entry = images[idx]
                actual = entry.image
                if actual is None:
                    raise ValueError("无法解码")
                if actual.size == size and actual.convert("RGBA").tobytes() == expected:
                    hits.append({"page": number, "image": entry.name, "index": idx + 1})
                checked += 1
            except Exception as error:
                failures.append({"page": number, "index": idx + 1, "error": str(error)})

    if hits:
        result = "嵌入图片像素相同，仍需核对版面、图号、图注及上下文。"
    elif not checked:
        result = "未读到可比的嵌入图片，请直接查看渲染页。"
    else:
        result = "未检出逐像素相同的嵌入图片。缩放、裁切、重绘或矢量图需查看渲染页。"
    return {
        "result": result,
        "width": size[0],
        "height": size[1],
        "pages_checked": len(numbers),
        "images_checked": checked,
        "matches": hits,
        "unreadable": failures,
    }


def main():
    parser = argparse.ArgumentParser(description="只读比对本地图片和 PDF 中的嵌入位图。需 pypdf 与 Pillow。")
    parser.add_argument("pdf", type=Path)
    parser.add_argument("image", type=Path)
    parser.add_argument("--pages", nargs="+", type=int, help="指定 PDF 文件页序，从 1 开始，默认全篇")
    args = parser.parse_args()
    try:
        data = compare(args.pdf, args.image, args.pages)
    except ImportError as error:
        print(f"缺少依赖，请使用含 pypdf 和 Pillow 的 Python 环境。{error}", file=sys.stderr)
        return 2
    except Exception as error:
        print(f"无法完成比对。{error}", file=sys.stderr)
        return 2
    print(json.dumps(data, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
