import QRCode from "qrcode";

export async function renderQrDataUrl(text: string, size = 180): Promise<string> {
  return QRCode.toDataURL(text, {
    width: size,
    margin: 1,
    color: { dark: "#111111", light: "#ffffff" },
    errorCorrectionLevel: "M",
  });
}
