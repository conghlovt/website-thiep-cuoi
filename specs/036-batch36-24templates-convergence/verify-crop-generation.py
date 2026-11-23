"""Check both crop publishers against pre-cropped and full-image inputs."""
import importlib.util
from pathlib import Path
from tempfile import TemporaryDirectory
import xml.etree.ElementTree as ET
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]


def load(name):
    spec = importlib.util.spec_from_file_location(name, ROOT / 'scripts' / (name + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


with TemporaryDirectory(prefix='batch36-crop-') as directory:
    public = Path(directory)
    manifest = load('build-clean-image-manifest')
    importer = load('import-cinelove-source')
    manifest.PUBLIC = importer.PUBLIC = public
    importer.DESTINATION = public / 'legacy/cinelove/config'
    for filename, size, expected in [
        ('already-cropped.png', (340, 340), [0, 0, 340, 340]),
        ('full.png', (1200, 800), [734, 25, 340, 340]),
        ('different-cache.png', (300, 300), [0, 0, 300, 300]),
    ]:
        Image.new('RGB', size, '#dec').save(public / filename)
        crop = '734,25,340,340'
        generated = manifest.make_views('photo', '/' + filename, size,
                                        ['https://assets.cinelove.me/photo.png?crop=' + crop])
        paths = [generated['crops'][crop], importer.crop_view('/' + filename, crop)]
        for url in paths:
            svg = ET.parse(public / url.lstrip('/')).getroot()
            assert list(map(float, svg.attrib['viewBox'].split())) == expected, url
            image = svg.find('{http://www.w3.org/2000/svg}image')
            assert image is not None and image.attrib['href'].startswith('data:image/png;base64,')
    assert importer.crop_view('/full.png', '0,0,0,340') is None
print('PASS: both publishers preserve full crops and reset already-cropped cache offsets')
