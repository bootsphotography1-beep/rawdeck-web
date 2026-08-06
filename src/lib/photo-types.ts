/**
 * Photo metadata type and initial demo manifest.
 *
 * In the real macOS app, PhotoStore loads Photo objects from disk via
 * ImportService (recursive folder scan + RAW extension filter). In the
 * web frontend, we read a manifest baked at build time — there is no
 * RAW decoder available in the browser, so we serve JPEG proxies with
 * the same stem as the "would-be" RAW.
 *
 * The metadata fields are designed to mirror the Swift Photo struct so
 * porting the UI logic is mechanical.
 */
export type PhotoFormat = "RAW" | "JPEG";

export interface PhotoMeta {
  id: string;            // stable id (filename stem)
  filename: string;      // "sony-A7IV-001.ARW" — what the user sees
  format: PhotoFormat;   // we treat all demo files as JPEG proxies
  camera: string;        // parsed from filename or static mapping
  bytes: number;         // proxy byte size (not the real RAW size)
  width: number;
  height: number;
  /** ISO / aperture / shutter — stubbed for the demo */
  iso?: number;
  aperture?: string;     // f/2.8
  shutter?: string;      // 1/250
  thumb: string;         // url to 320px thumb
  preview: string;       // url to 1600px preview
  original: string;      // url to "RAW" (in our case, full-res JPEG proxy)
}

/** Demo manifest. In a real impl, the Swift app would scan the folder
 *  recursively; we just bundle a static list here. */
export const DEMO_MANIFEST: PhotoMeta[] = [
  { id: "canon-IMG_6971",   filename: "canon-IMG_6971.CR2",    format: "RAW",  camera: "Canon EOS R5",       bytes: 22_168_354, width: 5360, height: 3516, iso: 400, aperture: "f/2.8", shutter: "1/250",
    thumb: "/samples/thumbs/canon-IMG_6971.jpg",    preview: "/samples/previews/canon-IMG_6971.jpg",    original: "/samples/originals/canon-IMG_6971.jpg" },
  { id: "sony-A7IV-001",   filename: "sony-A7IV-001.ARW",    format: "RAW",  camera: "Sony A7 IV",        bytes: 24_900_000, width: 7008, height: 4672, iso: 100, aperture: "f/1.8", shutter: "1/200",
    thumb: "/samples/thumbs/sony-A7IV-001.jpg",      preview: "/samples/previews/sony-A7IV-001.jpg",      original: "/samples/originals/sony-A7IV-001.jpg" },
  { id: "sony-A7IV-002",   filename: "sony-A7IV-002.ARW",    format: "RAW",  camera: "Sony A7 IV",        bytes: 25_100_000, width: 7008, height: 4672, iso: 200, aperture: "f/4",   shutter: "1/500",
    thumb: "/samples/thumbs/sony-A7IV-002.jpg",      preview: "/samples/previews/sony-A7IV-002.jpg",      original: "/samples/originals/sony-A7IV-002.jpg" },
  { id: "sony-A7IV-003",   filename: "sony-A7IV-003.ARW",    format: "RAW",  camera: "Sony A7 IV",        bytes: 24_700_000, width: 7008, height: 4672, iso: 100, aperture: "f/8",   shutter: "1/125",
    thumb: "/samples/thumbs/sony-A7IV-003.jpg",      preview: "/samples/previews/sony-A7IV-003.jpg",      original: "/samples/originals/sony-A7IV-003.jpg" },
  { id: "sony-A7IV-004",   filename: "sony-A7IV-004.ARW",    format: "RAW",  camera: "Sony A7 IV",        bytes: 25_400_000, width: 7008, height: 4672, iso: 3200, aperture: "f/1.4", shutter: "1/60",
    thumb: "/samples/thumbs/sony-A7IV-004.jpg",      preview: "/samples/previews/sony-A7IV-004.jpg",      original: "/samples/originals/sony-A7IV-004.jpg" },
  { id: "sony-A7IV-005",   filename: "sony-A7IV-005.ARW",    format: "RAW",  camera: "Sony A7 IV",        bytes: 24_900_000, width: 7008, height: 4672, iso: 800, aperture: "f/2.8", shutter: "1/2000",
    thumb: "/samples/thumbs/sony-A7IV-005.jpg",      preview: "/samples/previews/sony-A7IV-005.jpg",      original: "/samples/originals/sony-A7IV-005.jpg" },
  { id: "sony-A7IV-006",   filename: "sony-A7IV-006.ARW",    format: "RAW",  camera: "Sony A7 IV",        bytes: 25_100_000, width: 7008, height: 4672, iso: 200, aperture: "f/5.6", shutter: "1/160",
    thumb: "/samples/thumbs/sony-A7IV-006.jpg",      preview: "/samples/previews/sony-A7IV-006.jpg",      original: "/samples/originals/sony-A7IV-006.jpg" },
  { id: "sony-A7IV-007",   filename: "sony-A7IV-007.ARW",    format: "RAW",  camera: "Sony A7 IV",        bytes: 24_700_000, width: 7008, height: 4672, iso: 100, aperture: "f/2",   shutter: "1/1000",
    thumb: "/samples/thumbs/sony-A7IV-007.jpg",      preview: "/samples/previews/sony-A7IV-007.jpg",      original: "/samples/originals/sony-A7IV-007.jpg" },
  { id: "sony-A7IV-008",   filename: "sony-A7IV-008.ARW",    format: "RAW",  camera: "Sony A7 IV",        bytes: 24_800_000, width: 7008, height: 4672, iso: 400, aperture: "f/2.8", shutter: "1/500",
    thumb: "/samples/thumbs/sony-A7IV-008.jpg",      preview: "/samples/previews/sony-A7IV-008.jpg",      original: "/samples/originals/sony-A7IV-008.jpg" },
  { id: "canon-R5-009",    filename: "canon-R5-009.CR3",     format: "RAW",  camera: "Canon EOS R5",      bytes: 26_300_000, width: 8192, height: 5464, iso: 1600, aperture: "f/5.6", shutter: "1/3200",
    thumb: "/samples/thumbs/canon-R5-009.jpg",       preview: "/samples/previews/canon-R5-009.jpg",       original: "/samples/originals/canon-R5-009.jpg" },
  { id: "canon-R5-010",    filename: "canon-R5-010.CR3",     format: "RAW",  camera: "Canon EOS R5",      bytes: 26_400_000, width: 8192, height: 5464, iso: 800,  aperture: "f/4",   shutter: "1/640",
    thumb: "/samples/thumbs/canon-R5-010.jpg",       preview: "/samples/previews/canon-R5-010.jpg",       original: "/samples/originals/canon-R5-010.jpg" },
  { id: "canon-R5-011",    filename: "canon-R5-011.CR3",     format: "RAW",  camera: "Canon EOS R5",      bytes: 26_500_000, width: 8192, height: 5464, iso: 6400, aperture: "f/2.8", shutter: "1/125",
    thumb: "/samples/thumbs/canon-R5-011.jpg",       preview: "/samples/previews/canon-R5-011.jpg",       original: "/samples/originals/canon-R5-011.jpg" },
  { id: "canon-R5-012",    filename: "canon-R5-012.CR3",     format: "RAW",  camera: "Canon EOS R5",      bytes: 26_300_000, width: 8192, height: 5464, iso: 3200, aperture: "f/2",   shutter: "1/100",
    thumb: "/samples/thumbs/canon-R5-012.jpg",       preview: "/samples/previews/canon-R5-012.jpg",       original: "/samples/originals/canon-R5-012.jpg" },
  { id: "canon-R5-013",    filename: "canon-R5-013.CR3",     format: "RAW",  camera: "Canon EOS R5",      bytes: 26_700_000, width: 8192, height: 5464, iso: 1600, aperture: "f/1.8", shutter: "1/60",
    thumb: "/samples/thumbs/canon-R5-013.jpg",       preview: "/samples/previews/canon-R5-013.jpg",       original: "/samples/originals/canon-R5-013.jpg" },
  { id: "canon-R5-014",    filename: "canon-R5-014.CR3",     format: "RAW",  camera: "Canon EOS R5",      bytes: 26_400_000, width: 8192, height: 5464, iso: 400,  aperture: "f/5.6", shutter: "1/250",
    thumb: "/samples/thumbs/canon-R5-014.jpg",       preview: "/samples/previews/canon-R5-014.jpg",       original: "/samples/originals/canon-R5-014.jpg" },
  { id: "nikon-Z9-015",    filename: "nikon-Z9-015.NEF",     format: "RAW",  camera: "Nikon Z9",          bytes: 28_100_000, width: 8256, height: 5504, iso: 800,  aperture: "f/2.8", shutter: "1/2000",
    thumb: "/samples/thumbs/nikon-Z9-015.jpg",       preview: "/samples/previews/nikon-Z9-015.jpg",       original: "/samples/originals/nikon-Z9-015.jpg" },
  { id: "nikon-Z9-016",    filename: "nikon-Z9-016.NEF",     format: "RAW",  camera: "Nikon Z9",          bytes: 28_300_000, width: 8256, height: 5504, iso: 1000, aperture: "f/2.8", shutter: "1/2000",
    thumb: "/samples/thumbs/nikon-Z9-016.jpg",       preview: "/samples/previews/nikon-Z9-016.jpg",       original: "/samples/originals/nikon-Z9-016.jpg" },
  { id: "nikon-Z9-017",    filename: "nikon-Z9-017.NEF",     format: "RAW",  camera: "Nikon Z9",          bytes: 28_200_000, width: 8256, height: 5504, iso: 1600, aperture: "f/4",   shutter: "1/2500",
    thumb: "/samples/thumbs/nikon-Z9-017.jpg",       preview: "/samples/previews/nikon-Z9-017.jpg",       original: "/samples/originals/nikon-Z9-017.jpg" },
  { id: "nikon-Z9-018",    filename: "nikon-Z9-018.NEF",     format: "RAW",  camera: "Nikon Z9",          bytes: 28_100_000, width: 8256, height: 5504, iso: 64,   aperture: "f/11",  shutter: "1/125",
    thumb: "/samples/thumbs/nikon-Z9-018.jpg",       preview: "/samples/previews/nikon-Z9-018.jpg",       original: "/samples/originals/nikon-Z9-018.jpg" },
  { id: "nikon-Z9-019",    filename: "nikon-Z9-019.NEF",     format: "RAW",  camera: "Nikon Z9",          bytes: 28_000_000, width: 8256, height: 5504, iso: 100,  aperture: "f/2.8", shutter: "1/200",
    thumb: "/samples/thumbs/nikon-Z9-019.jpg",       preview: "/samples/previews/nikon-Z9-019.jpg",       original: "/samples/originals/nikon-Z9-019.jpg" },
  { id: "nikon-Z9-020",    filename: "nikon-Z9-020.NEF",     format: "RAW",  camera: "Nikon Z9",          bytes: 28_200_000, width: 8256, height: 5504, iso: 200,  aperture: "f/8",   shutter: "1/250",
    thumb: "/samples/thumbs/nikon-Z9-020.jpg",       preview: "/samples/previews/nikon-Z9-020.jpg",       original: "/samples/originals/nikon-Z9-020.jpg" },
  { id: "fuji-XT5-021",    filename: "fuji-XT5-021.RAF",     format: "RAW",  camera: "Fujifilm X-T5",     bytes: 22_400_000, width: 7728, height: 5152, iso: 160,  aperture: "f/4",   shutter: "1/250",
    thumb: "/samples/thumbs/fuji-XT5-021.jpg",       preview: "/samples/previews/fuji-XT5-021.jpg",       original: "/samples/originals/fuji-XT5-021.jpg" },
  { id: "fuji-XT5-022",    filename: "fuji-XT5-022.RAF",     format: "RAW",  camera: "Fujifilm X-T5",     bytes: 22_500_000, width: 7728, height: 5152, iso: 200,  aperture: "f/2.8", shutter: "1/500",
    thumb: "/samples/thumbs/fuji-XT5-022.jpg",       preview: "/samples/previews/fuji-XT5-022.jpg",       original: "/samples/originals/fuji-XT5-022.jpg" },
  { id: "fuji-XT5-023",    filename: "fuji-XT5-023.RAF",     format: "RAW",  camera: "Fujifilm X-T5",     bytes: 22_400_000, width: 7728, height: 5152, iso: 6400, aperture: "f/4",   shutter: "1/30",
    thumb: "/samples/thumbs/fuji-XT5-023.jpg",       preview: "/samples/previews/fuji-XT5-023.jpg",       original: "/samples/originals/fuji-XT5-023.jpg" },
  { id: "fuji-XT5-024",    filename: "fuji-XT5-024.RAF",     format: "RAW",  camera: "Fujifilm X-T5",     bytes: 22_400_000, width: 7728, height: 5152, iso: 3200, aperture: "f/2.8", shutter: "1/15",
    thumb: "/samples/thumbs/fuji-XT5-024.jpg",       preview: "/samples/previews/fuji-XT5-024.jpg",       original: "/samples/originals/fuji-XT5-024.jpg" },
];