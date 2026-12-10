import { usarBaseDeDatos } from "../utils/db.js";
import { esperarAppError } from "../utils/esperarAppError.js";
import { armarEscenario, crearColaboracion, idInexistente } from "../utils/escenarios.js";
import { valoracionService, colaboracionService, proyectoService } from "../../src/container.js";
import ErrorCatalog from "../../src/errors/errorCatalog.js";
import { TipoEvaluador } from "../../src/models/valoracion.js";
import { ValoracionModel } from "../../src/schemas/valoracionSchema.js";

usarBaseDeDatos();

// Colaboración ya finalizada por baja lógica (requisito para valorar).
async function colaboracionDadaDeBaja(opciones) {
  const escenario = await armarEscenario();
  const { colaboracionId } = await crearColaboracion(escenario, opciones);
  await colaboracionService.desactivarColaboracion(colaboracionId);
  return { escenario, colaboracionId };
}

describe("ValoracionService", () => {
  describe("crearValoracion", () => {
    test("el colectivo valora a la persona en una colaboración dada de baja", async () => {
      // Preparación
      const { escenario, colaboracionId } = await colaboracionDadaDeBaja();

      // Ejecución
      const valoracion = await valoracionService.crearValoracion(
        colaboracionId,
        TipoEvaluador.COLECTIVO,
        5,
        "Excelente trabajo",
      );

      // Validación
      const guardada = await ValoracionModel.findById(valoracion._id).lean();
      expect(guardada).toMatchObject({
        evaluador: TipoEvaluador.COLECTIVO,
        puntaje: 5,
        comentario: "Excelente trabajo",
      });
      expect(guardada.colaboracion.toString()).toBe(colaboracionId);
      expect(guardada.autor.toString()).toBe(escenario.colectivoId);
      expect(guardada.destinatario.toString()).toBe(escenario.personaId);
    });

    test("la persona valora al colectivo (autor y destinatario invertidos)", async () => {
      const { escenario, colaboracionId } = await colaboracionDadaDeBaja();

      const valoracion = await valoracionService.crearValoracion(
        colaboracionId,
        TipoEvaluador.PERSONA,
        4,
      );

      const guardada = await ValoracionModel.findById(valoracion._id).lean();
      expect(guardada.autor.toString()).toBe(escenario.personaId);
      expect(guardada.destinatario.toString()).toBe(escenario.colectivoId);
    });

    test("se puede valorar si el proyecto finalizó aunque la colaboración siga activa", async () => {
      const escenario = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(escenario);
      await proyectoService.finalizarProyecto(escenario.proyectoId);

      const valoracion = await valoracionService.crearValoracion(
        colaboracionId,
        TipoEvaluador.PERSONA,
        3,
      );

      expect(valoracion.puntaje).toBe(3);
    });

    test("se puede valorar una colaboración anónima", async () => {
      const { escenario, colaboracionId } = await colaboracionDadaDeBaja({ anonima: true });

      const valoracion = await valoracionService.crearValoracion(
        colaboracionId,
        TipoEvaluador.COLECTIVO,
        4,
      );

      expect(valoracion.destinatario.toString()).toBe(escenario.personaId);
    });

    test("no se puede valorar una colaboración activa de un proyecto en curso", async () => {
      const escenario = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(escenario);

      await esperarAppError(
        valoracionService.crearValoracion(colaboracionId, TipoEvaluador.COLECTIVO, 5),
        ErrorCatalog.VALORACION_COLABORACION_NO_FINALIZADA,
        400,
      );
      expect(await ValoracionModel.countDocuments()).toBe(0);
    });

    test("cada parte puede valorar una sola vez por colaboración", async () => {
      const { colaboracionId } = await colaboracionDadaDeBaja();
      await valoracionService.crearValoracion(colaboracionId, TipoEvaluador.COLECTIVO, 5);
      await valoracionService.crearValoracion(colaboracionId, TipoEvaluador.PERSONA, 4);

      await esperarAppError(
        valoracionService.crearValoracion(colaboracionId, TipoEvaluador.COLECTIVO, 1),
        ErrorCatalog.VALORACION_EXISTENTE,
        400,
      );
      expect(await ValoracionModel.countDocuments()).toBe(2);
    });

    test("rechaza un tipo de evaluador desconocido", async () => {
      const { colaboracionId } = await colaboracionDadaDeBaja();

      await esperarAppError(
        valoracionService.crearValoracion(colaboracionId, "admin", 5),
        ErrorCatalog.VALORACION_EVALUADOR_TIPO_FORMATO,
        400,
      );
    });

    test("falla con 404 si la colaboración no existe", async () => {
      await esperarAppError(
        valoracionService.crearValoracion(idInexistente(), TipoEvaluador.COLECTIVO, 5),
        ErrorCatalog.COLABORACION_NO_ENCONTRADA,
        404,
      );
    });
  });

  describe("listados", () => {
    async function conValoracionesCruzadas() {
      const { escenario, colaboracionId } = await colaboracionDadaDeBaja();
      await valoracionService.crearValoracion(
        colaboracionId,
        TipoEvaluador.COLECTIVO,
        5,
        "Del colectivo",
      );
      await valoracionService.crearValoracion(
        colaboracionId,
        TipoEvaluador.PERSONA,
        2,
        "De la persona",
      );
      return escenario;
    }

    test("la persona ve por defecto las recibidas y puede pedir las emitidas", async () => {
      const escenario = await conValoracionesCruzadas();

      const recibidas = await valoracionService.obtenerValoracionesPersona(escenario.personaId);
      const emitidas = await valoracionService.obtenerValoracionesPersona(escenario.personaId, {
        direccion: "emitidas",
      });

      expect(recibidas.map((valoracion) => valoracion.comentario)).toEqual(["Del colectivo"]);
      expect(emitidas.map((valoracion) => valoracion.comentario)).toEqual(["De la persona"]);
    });

    test("el colectivo ve por defecto las recibidas y puede pedir las emitidas", async () => {
      const escenario = await conValoracionesCruzadas();

      const recibidas = await valoracionService.obtenerValoracionesColectivo(escenario.colectivoId);
      const emitidas = await valoracionService.obtenerValoracionesColectivo(escenario.colectivoId, {
        direccion: "emitidas",
      });

      expect(recibidas.map((valoracion) => valoracion.puntaje)).toEqual([2]);
      expect(emitidas.map((valoracion) => valoracion.puntaje)).toEqual([5]);
    });

    test("las vistas no exponen autor ni destinatario", async () => {
      const escenario = await conValoracionesCruzadas();

      const [valoracion] = await valoracionService.obtenerValoracionesPersona(escenario.personaId);

      expect(valoracion.autor).toBeUndefined();
      expect(valoracion.destinatario).toBeUndefined();
    });

    test("fallan con 404 si la persona o el colectivo no existen", async () => {
      await esperarAppError(
        valoracionService.obtenerValoracionesPersona(idInexistente()),
        ErrorCatalog.COLABORADORA_NO_ENCONTRADA,
        404,
      );
      await esperarAppError(
        valoracionService.obtenerValoracionesColectivo(idInexistente()),
        ErrorCatalog.COLECTIVO_NO_ENCONTRADO,
        404,
      );
    });
  });
});
