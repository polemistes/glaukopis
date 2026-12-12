use std::sync::Arc;
use krilla::{Document, SerializeSettings, color::cmyk, geom::{PathBuilder, Rect, Size}, num::NormalizedF32,
  image::{BitsPerComponent, CustomImage, Image, ImageColorspace}, page::PageSettings,
  paint::{Fill, LinearGradient, SpreadMethod, Stop}};
use moxcms::{ColorProfile, Layout, TransformOptions, RenderingIntent};
#[derive(Clone, Hash)]
struct Pic { d: Arc<Vec<u8>>, w: u32, h: u32 }
impl CustomImage for Pic {
  fn color_channel(&self) -> &[u8] { &self.d }
  fn alpha_channel(&self) -> Option<&[u8]> { None }
  fn bits_per_component(&self) -> BitsPerComponent { BitsPerComponent::Eight }
  fn size(&self) -> (u32, u32) { (self.w, self.h) }
  fn icc_profile(&self) -> Option<&[u8]> { None }
  fn color_space(&self) -> ImageColorspace { ImageColorspace::Cmyk }
}
fn main() {
  let a: Vec<String> = std::env::args().collect();
  let press = ColorProfile::new_from_slice(&std::fs::read(&a[1]).unwrap()).unwrap();
  let im = image::open(&a[2]).unwrap().to_rgb8();
  let (w, h) = im.dimensions();
  let t = std::time::Instant::now();
  let tr = ColorProfile::new_srgb().create_transform_8bit(Layout::Rgb, &press, Layout::Rgba,
    TransformOptions { rendering_intent: RenderingIntent::RelativeColorimetric, ..Default::default() }).unwrap();
  let mut out = vec![0u8; (w * h * 4) as usize];
  tr.transform(im.as_raw(), &mut out).unwrap();
  println!("{w}x{h} in {:?}", t.elapsed());
  for (x, y) in [(0, 0), (w / 2, h / 2), (w - 1, h - 1)] {
    let i = ((y * w + x) * 4) as usize;
    println!("{:?} -> {:?}", im.get_pixel(x, y).0, &out[i..i + 4]);
  }
  std::fs::write(&a[4], &out).unwrap();
  let mut doc = Document::new_with(SerializeSettings::default());
  let mut p = doc.start_page_with(PageSettings::from_wh(500., 500.).unwrap());
  let mut s = p.surface();
  s.draw_image(Image::from_custom(Pic { d: Arc::new(out), w, h }, true).unwrap(), Size::from_wh(500., 333.).unwrap());
  let stop = |o: f32, c: cmyk::Color| Stop { offset: NormalizedF32::new(o).unwrap(), color: c.into(), opacity: NormalizedF32::ONE };
  s.set_fill(Some(Fill { paint: LinearGradient { x1: 0., y1: 0., x2: 500., y2: 0., transform: Default::default(),
    spread_method: SpreadMethod::Pad, anti_alias: false,
    stops: vec![stop(0., cmyk::Color::new(255, 150, 0, 80)), stop(1., cmyk::Color::new(0, 150, 230, 0))] }.into(),
    opacity: NormalizedF32::ONE, rule: Default::default() }));
  let mut b = PathBuilder::new();
  b.push_rect(Rect::from_xywh(0., 350., 500., 150.).unwrap());
  s.draw_path(&b.finish().unwrap());
  s.finish(); p.finish();
  std::fs::write(&a[3], doc.finish().unwrap()).unwrap();
}
