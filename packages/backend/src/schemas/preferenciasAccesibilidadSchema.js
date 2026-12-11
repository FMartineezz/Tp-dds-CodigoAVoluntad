import mongoose from "mongoose";
import {
  OpcionAccesibilidad,
  PreferenciasAccesibilidad,
} from "../models/preferenciasAccesibilidad.js";

export const preferenciasAccesibilidadSchema = new mongoose.Schema(
  {
    // Una sola fila por cuenta
    keycloakId: { type: String, required: true, unique: true },
    opciones: { type: [{ type: String, enum: Object.values(OpcionAccesibilidad) }], default: [] },
    actualizadas: { type: Date, required: true },
    __v: { type: Number, select: false },
  },
  { collection: "preferenciasAccesibilidad" },
);

preferenciasAccesibilidadSchema.loadClass(PreferenciasAccesibilidad);

export const PreferenciasAccesibilidadModel = mongoose.model(
  "PreferenciasAccesibilidad",
  preferenciasAccesibilidadSchema,
);
