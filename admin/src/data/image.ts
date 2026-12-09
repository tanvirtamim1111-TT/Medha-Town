// ছবি তোলার আগে ব্রাউজারেই ছোট করা হয়: বড় দিক বড়জোর ১৪০০ পিক্সেল, webp (না পারলে jpg)।
// ফোনে ছবি দ্রুত আসে, storage-ও কম লাগে। স্বচ্ছ জায়গা সাদা হয়ে যায়, যাতে চিত্র পড়া যায়।

const LIMIT = 900_000;

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function shrinkImage(file: Blob, max = 1400): Promise<Blob> {
  if (!/^image\/(png|jpe?g|webp|gif|bmp)$/.test(file.type)) throw new Error('শুধু ছবি (jpg, png, webp) দেওয়া যাবে।');
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('ছবিটা খোলা যায়নি। অন্য ছবি দিন।');
  }
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('এই ব্রাউজারে ছবি ছোট করা যাচ্ছে না।');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  for (const quality of [0.82, 0.7, 0.55, 0.4]) {
    let blob = await toBlob(canvas, 'image/webp', quality);
    // পুরোনো Safari webp বানাতে পারে না, তখন png দেয়
    if (!blob || blob.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg', quality);
    if (blob && blob.size <= LIMIT) return blob;
  }
  throw new Error('ছবিটা অনেক বড়। একটু কেটে ছোট করে দিন।');
}
