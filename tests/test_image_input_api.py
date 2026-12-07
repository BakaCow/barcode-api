"""Image normalization contracts shared by the barcode and POS upload routes."""

import base64
from io import BytesIO
from pathlib import Path

from fastapi.testclient import TestClient
from PIL import Image, PngImagePlugin
import pytest
import zxingcpp


API_KEY = "test-only-image-input-api-key"
QR_TEXT = "audit-16-bit-PNG"


@pytest.fixture
def api(monkeypatch):
    monkeypatch.syspath_prepend(str(Path(__file__).resolve().parents[1]))
    monkeypatch.setenv("BARCODE_API_KEY", API_KEY)
    import app

    return app


@pytest.fixture(params=["read", "pos"])
def upload(request, api):
    with TestClient(api.app, headers={"X-API-Key": API_KEY}, raise_server_exceptions=False) as client:
        def post(content):
            file = ("image.png", content, "image/png")
            if request.param == "read":
                return client.post("/v1/barcodes/read", files={"file": file})
            return client.post("/v1/pos/decode", files={"frames": file},
                               data={"options": '{"confirmation_frames": 1}'})

        yield post


def png_bytes(image, **options):
    with BytesIO() as buffer:
        image.save(buffer, "PNG", **options)
        return buffer.getvalue()


@pytest.mark.parametrize("size", [(1, 65_536), (65_536, 1)])
def test_upload_rejects_oversized_dimension_before_loading_pixels(upload, size, monkeypatch):
    with Image.new("L", size, 255) as image:
        content = png_bytes(image)

    def unexpected_load(*args, **kwargs):
        raise AssertionError("Oversized image reached Pillow pixel loading")

    monkeypatch.setattr(PngImagePlugin.PngImageFile, "load", unexpected_load)
    response = upload(content)
    assert response.status_code == 413, response.text
    assert "65535" in response.json()["detail"]


@pytest.mark.parametrize("size", [(1, 65_535), (65_535, 1)])
def test_upload_accepts_maximum_dimension(upload, size):
    with Image.new("L", size, 255) as image:
        response = upload(png_bytes(image))

    assert response.status_code == 200, response.text
    result = response.json()
    if "frames" in result:
        assert result["status"] == "rescan"
        assert result["reason"] == "no_code"
        decoded = result["frames"][0]
    else:
        decoded = result
    assert decoded["image"] == {"width": size[0], "height": size[1]}
    assert decoded["barcodes"] == []


@pytest.mark.parametrize("bit_depth", [8, 16])
def test_grayscale_png_roundtrips_qr_bytes(upload, bit_depth):
    code = zxingcpp.create_barcode(QR_TEXT, zxingcpp.BarcodeFormat.QRCode)
    with Image.fromarray(code.to_image(scale=4, add_quiet_zones=True)) as qr:
        if bit_depth == 16:
            with Image.new("I;16", qr.size) as grayscale:
                grayscale.putdata([60_000 if value else 1_000 for value in qr.get_flattened_data()])
                content = png_bytes(grayscale)
        else:
            content = png_bytes(qr)

    response = upload(content)
    assert response.status_code == 200, response.text
    result = response.json()
    if "frames" in result:
        assert result["status"] == "confirmed"
        barcodes = result["frames"][0]["barcodes"]
        assert result["barcode"]["bytes_base64"] == barcodes[0]["bytes_base64"]
    else:
        barcodes = result["barcodes"]
    assert len(barcodes) == 1, result
    assert barcodes[0]["format"] == "qr"
    assert barcodes[0]["text"] == QR_TEXT
    assert base64.b64decode(barcodes[0]["bytes_base64"]) == b"audit-16-bit-PNG"


def test_flat_16_bit_png_has_no_barcode(upload):
    with Image.new("I;16", (80, 80), 32_768) as image:
        response = upload(png_bytes(image))

    assert response.status_code == 200, response.text
    result = response.json()
    if "frames" in result:
        assert result["status"] == "rescan"
        assert result["reason"] == "no_code"
        assert result["barcode"] is None
        assert result["frames"][0]["barcodes"] == []
    else:
        assert result["barcodes"] == []


def test_16_bit_png_composites_only_the_exact_transparent_sample(api):
    with Image.new("I;16", (2, 1)) as grayscale:
        grayscale.putdata([1_000, 1_001])
        content = png_bytes(grayscale, transparency=1_000)

    with api.load_image(content, pixel_limit=2) as normalized:
        assert normalized.get_flattened_data() == ((255, 255, 255), (4, 4, 4))
