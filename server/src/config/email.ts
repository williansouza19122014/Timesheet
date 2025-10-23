import type SMTPTransport from "nodemailer/lib/smtp-transport";

type ProviderKey = "gmail" | "outlook" | "yahoo";

const PROVIDER_PRESETS: Record<ProviderKey, SMTPTransport.Options> = {
  gmail: {
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
  },
  outlook: {
    host: "smtp.office365.com",
    port: 587,
    secure: false,
  },
  yahoo: {
    host: "smtp.mail.yahoo.com",
    port: 465,
    secure: true,
  },
};

const DEFAULT_FROM = "willianferreira.adm1@gmail.com";

const toBoolean = (value: string | undefined) => {
  if (value === undefined) return undefined;
  return value === "true" || value === "1";
};

export const resolveEmailConfig = () => {
  const providerKey = (process.env.SMTP_PROVIDER ?? "").toLowerCase() as ProviderKey;
  const preset = providerKey ? PROVIDER_PRESETS[providerKey] : undefined;

  const host = process.env.SMTP_HOST ?? preset?.host;
  if (!host) {
    return null;
  }

  const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : preset?.port ?? 587;
  const secure =
    toBoolean(process.env.SMTP_SECURE) ??
    (typeof preset?.secure === "boolean" ? preset.secure : port === 465);

  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  const transport: SMTPTransport.Options = {
    ...preset,
    host,
    port,
    secure,
  };

  if (user && pass) {
    transport.auth = { user, pass };
  }

  return {
    from: process.env.SMTP_FROM ?? DEFAULT_FROM,
    transport,
  };
};
