import type { PaymentProviderStatus } from "./types";

/**
 * Checks environment variables to determine whether a real payment gateway
 * (Mercado Pago, Stripe, or Pagar.me) has been configured with valid credentials.
 * Never simulates a fake charge: when credentials are absent, orders are saved
 * in "awaiting_configuration" state for manual/assisted follow-up or future gateway activation.
 */
export function getPaymentProviderStatus(): PaymentProviderStatus {
  const preferred = (process.env.PAYMENT_PROVIDER || "").toLowerCase();

  if (preferred === "mercadopago" || process.env.MERCADOPAGO_ACCESS_TOKEN) {
    const hasToken = Boolean(process.env.MERCADOPAGO_ACCESS_TOKEN?.trim());
    return {
      configured: hasToken,
      provider: "mercadopago",
      label: "Mercado Pago",
      message: hasToken
        ? "Integração Mercado Pago ativa e pronta para processar cobranças."
        : "Provedor Mercado Pago selecionado, aguardando MERCADOPAGO_ACCESS_TOKEN.",
      missingEnvVars: hasToken ? [] : ["MERCADOPAGO_ACCESS_TOKEN"],
    };
  }

  if (preferred === "stripe" || process.env.STRIPE_SECRET_KEY) {
    const hasSecret = Boolean(process.env.STRIPE_SECRET_KEY?.trim());
    return {
      configured: hasSecret,
      provider: "stripe",
      label: "Stripe",
      message: hasSecret
        ? "Integração Stripe ativa e pronta para processar cartões e Pix."
        : "Provedor Stripe selecionado, aguardando STRIPE_SECRET_KEY.",
      missingEnvVars: hasSecret ? [] : ["STRIPE_SECRET_KEY"],
    };
  }

  if (preferred === "pagarme" || process.env.PAGARME_API_KEY) {
    const hasKey = Boolean(process.env.PAGARME_API_KEY?.trim());
    return {
      configured: hasKey,
      provider: "pagarme",
      label: "Pagar.me",
      message: hasKey
        ? "Integração Pagar.me ativa e pronta para cobranças."
        : "Provedor Pagar.me selecionado, aguardando PAGARME_API_KEY.",
      missingEnvVars: hasKey ? [] : ["PAGARME_API_KEY"],
    };
  }

  return {
    configured: false,
    provider: "none",
    label: "Aguardando credenciais do provedor",
    message:
      "Nenhum gateway de pagamento configurado ainda. O pedido é registrado no banco de dados e fica pronto para ativação ao inserir MERCADOPAGO_ACCESS_TOKEN, STRIPE_SECRET_KEY ou PAGARME_API_KEY.",
    missingEnvVars: [
      "PAYMENT_PROVIDER",
      "MERCADOPAGO_ACCESS_TOKEN (ou STRIPE_SECRET_KEY / PAGARME_API_KEY)",
    ],
  };
}
