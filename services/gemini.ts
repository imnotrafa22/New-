import { GoogleGenAI } from "@google/genai";
import { Sale } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateRenewalMessage = async (sale: Sale, daysRemaining: number): Promise<string> => {
  try {
    const prompt = `
      Actúa como un asistente amable y profesional para un negocio de reventa de cuentas de streaming.
      Escribe un mensaje corto para enviar por WhatsApp al cliente "${sale.customerName}".
      
      Contexto:
      - Servicio: ${sale.service}
      - Días restantes para vencer: ${daysRemaining}
      - Precio de renovación: $${sale.price}
      
      Si los días restantes son negativos, significa que ya venció hace ${Math.abs(daysRemaining)} días.
      Si los días son 0, vence hoy.
      
      El mensaje debe ser cortés, informar sobre el vencimiento y preguntar si desea renovar para no perder el servicio.
      No uses hashtags. Usa emojis relevantes.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "No se pudo generar el mensaje.";
  } catch (error) {
    console.error("Error generating message:", error);
    return "Hola! Te recordamos que tu servicio está próximo a vencer. ¿Deseas renovar?";
  }
};

export const generatePromoMessage = async (serviceName: string, price: number): Promise<string> => {
  try {
    const prompt = `
      Escribe un mensaje publicitario corto y atractivo para WhatsApp vendiendo cuentas de ${serviceName}.
      Precio: $${price} al mes.
      Destaca beneficios clave del servicio.
      Usa emojis llamativos.
      Llamado a la acción: "Responde para contratar".
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "Error generando promo.";
  } catch (error) {
    console.error("Error generating promo:", error);
    return `¡Oferta especial! ${serviceName} a solo $${price}. Contáctanos.`;
  }
};
