// Draws the tunnel pictures into one atlas (8 cells across, each 16:10 with a 2 px margin), exactly as the home page
// used to do in the browser: each picture covers its cell (portrait pictures keep their upper part) under a light navy
// veil. Usage: swift tunnel-atlas.swift <cell width> <out.png> <picture>... (run by scripts/build-tunnel-atlas.mjs)
import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

let args = CommandLine.arguments
let CW = Int(args[1])!, out = args[2], files = Array(args[3...])
let AC = 8, CH = Int(Double(CW) * 0.625), PAD = 2
let W = AC * CW, H = AC * CW / 2
let ctx = CGContext(data: nil, width: W, height: H, bitsPerComponent: 8, bytesPerRow: 0,
                    space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
ctx.translateBy(x: 0, y: CGFloat(H)); ctx.scaleBy(x: 1, y: -1) // top-left origin, like a canvas
ctx.interpolationQuality = .high
ctx.setFillColor(red: 11/255, green: 31/255, blue: 63/255, alpha: 1)
ctx.fill(CGRect(x: 0, y: 0, width: W, height: H))
for (k, f) in files.enumerated() {
  guard let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: f) as CFURL, nil),
        let im = CGImageSourceCreateImageAtIndex(src, 0, nil) else { print("skipped \(f)"); continue }
  let iw = Double(im.width), ih = Double(im.height)
  let x = Double((k % AC) * CW + PAD), y = Double((k / AC) * CH + PAD), w0 = Double(CW - 2 * PAD), h0 = Double(CH - 2 * PAD)
  let r = max(w0 / iw, h0 / ih), w = iw * r, h = ih * r
  let dx = x + (w0 - w) / 2, dy = y + (ih > iw ? -(h - h0) * 0.12 : -(h - h0) / 2)
  ctx.saveGState()
  ctx.clip(to: CGRect(x: x, y: y, width: w0, height: h0))
  ctx.translateBy(x: dx, y: dy + h); ctx.scaleBy(x: 1, y: -1) // draw the picture upright in the flipped context
  ctx.draw(im, in: CGRect(x: 0, y: 0, width: w, height: h))
  ctx.restoreGState()
  ctx.setFillColor(red: 11/255, green: 31/255, blue: 63/255, alpha: 0.12)
  ctx.fill(CGRect(x: x, y: y, width: w0, height: h0))
}
let dest = CGImageDestinationCreateWithURL(URL(fileURLWithPath: out) as CFURL, UTType.png.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(dest, ctx.makeImage()!, nil)
CGImageDestinationFinalize(dest)
print("\(out): \(W)×\(H), \(files.count) pictures")
