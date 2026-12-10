import mongoose from "mongoose";
import { Colectivo, TipoColectivo, UBICACION_VALIDA } from "../models/colectivo.js";
import { TipoRedSocial } from "../models/redSocial.js";
import { denunciaSchema } from "./denunciaSchema.js";
import { fotoSchema } from "./fotoSchema.js";

const colectivoSchema = new mongoose.Schema(
  {
    _id: {
      type: mongoose.Schema.Types.ObjectId,
      auto: true,
    },
    nombre: {
      type: String,
      required: true,
    },
    descripcion: {
      type: String,
      required: true,
    },
    ubicacion: {
      type: String,
      enum: {
        values: Array.from(UBICACION_VALIDA),
      },
      required: true,
    },
    tipoDeColectivo: {
      type: String,
      enum: {
        values: Object.values(TipoColectivo),
      },
      required: true,
    },
    proyectos: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Proyecto",
        },
      ],
      required: true,
    },
    redesSociales: {
      type: [
        {
          tipo: {
            type: String,
            enum: {
              values: Object.values(TipoRedSocial),
            },
            required: true,
          },
          url: {
            type: String,
            required: true,
            validate: {
              validator: function (url) {
                if (typeof url !== "string" || !url.trim()) return false;
                try {
                  const parsed = new URL(url);
                  return parsed.protocol === "http:" || parsed.protocol === "https:";
                } catch {
                  return false;
                }
              },
              message: "La URL de la red social debe ser válida con protocolo HTTP o HTTPS",
            },
          },
          _id: false,
        },
      ],
      required: false,
      default: [],
      validate: {
        validator: function (redes) {
          if (!Array.isArray(redes)) return true;
          const tipos = redes.map((red) => (red.tipo?.toLowerCase ? red.tipo.toLowerCase() : red.tipo));
          return new Set(tipos).size === tipos.length;
        },
        message: "No se permiten tipos de redes sociales duplicados",
      },
    },
    // sparse: las cuentas sin Keycloak (seed, tests) no tienen id y no chocan entre sí
    keycloackId: {
      type: String,
      unique: true,
      sparse: true
    },
    denuncias: {
      type: [denunciaSchema],
      default: [],
      select: false,
    },
    activo: {
      type: Boolean,
      required: false,
      default: true,
      select: false,
    },
    // Foto subida (los bytes). No se lee por defecto: solo la pide GET …/foto
    fotoArchivo: { type: fotoSchema, select: false },
    // Cuándo se subió la foto (null = no tiene). El front la usa para armar la URL de la imagen
    fotoSubida: { type: Date, default: null },
    createdAt: { type: Date, select: false },
    updatedAt: { type: Date, select: false },
    __v: { type: Number, select: false },
  },
  {
    timestamps: true,
    collection: "colectivos",
  },
);

colectivoSchema.loadClass(Colectivo);

export const ColectivoModel = mongoose.model("Colectivo", colectivoSchema);
