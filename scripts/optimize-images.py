from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SOURCES = ROOT / 'product-images'
DEST = ROOT / 'assets' / 'products'
PRODUCTS = {
    'oriental-oud': 'Oriental Oud', 'oud-noor': 'Oud Noor',
    'rose-milk': 'Rose Milk', 'hugo-boss': 'Hugo Boss', 'dolce-vita': 'Dolce Vita',
}
WIDTHS = (420, 640, 860)

for product, folder in PRODUCTS.items():
    directory = SOURCES / folder
    # Base image first, followed by numbered variants in the source folder.
    files = sorted(directory.glob('*.jpeg'), key=lambda p: (p.stem.endswith((' (1)', ' (2)', ' (3)')), p.name))
    if len(files) != 4:
        raise SystemExit(f'{directory}: expected 4 images, found {len(files)}')
    for index, source in enumerate(files, 1):
        with Image.open(source) as original:
            image = ImageOps.exif_transpose(original).convert('RGB')
            for width in WIDTHS:
                height = round(image.height * width / image.width)
                optimized = image.resize((width, height), Image.Resampling.LANCZOS)
                optimized.save(DEST / f'{product}-{index}-{width}.webp', 'WEBP', quality=80, method=6)
