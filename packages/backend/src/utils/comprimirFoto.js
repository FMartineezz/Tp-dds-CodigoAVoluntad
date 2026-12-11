import sharp from "sharp";
import { AppError } from "../errors/appError.js";
import ErrorCatalog from "../errors/errorCatalog.js";

/** Lado del cuadrado en el que se guardan las fotos de perfil, en píxeles. */
const LADO = 256;

/**
 * Deja cualquier foto lista para guardar: la recorta cuadrada desde el centro, la achica a
 * 256×256 y la pasa a JPG (queda en unos 15-20 KB). Así todas pesan poco, sin importar lo que
 * mande el front.
 * @param {Buffer} bytes La imagen tal como llegó (JPG, PNG o WebP).
 * @returns {Promise<{ datos: Buffer, tipo: string }>}
 * @throws {AppError} 400 si los bytes no son una imagen que se pueda leer.
 */
export async function comprimirFoto(bytes) {
  try {
    const datos = await sharp(bytes)
      .rotate() // endereza las fotos del celular según cómo se sacaron
      .resize(LADO, LADO, { fit: "cover" })
      .flatten({ background: "#fff" }) // un PNG transparente queda con fondo blanco
      .jpeg({ quality: 80 })
      .toBuffer();
    return { datos, tipo: "image/jpeg" };
  } catch {
    throw new AppError(ErrorCatalog.FOTO_TIPO_INVALIDO, 400);
  }
}
