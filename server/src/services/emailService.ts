import nodemailer from "nodemailer";
import type { SendMailOptions } from "nodemailer";
import { resolveEmailConfig } from "../config/email";

const emailConfig = resolveEmailConfig();
const transporter = emailConfig ? nodemailer.createTransport(emailConfig.transport) : null;

const warnMissingConfig = () => {
  console.warn(
    "[emailService] SMTP configuration missing. Configure SMTP_PROVIDER/SMTP_HOST and credentials to enable email sending."
  );
};

type EmailPayload = {
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
};

const sendMessage = async (message: SendMailOptions) => {
  if (!emailConfig || !transporter) {
    warnMissingConfig();
    return;
  }

  await transporter.sendMail({
    from: emailConfig.from,
    ...message,
  });
};

export const emailService = {
  async send(payload: EmailPayload) {
    await sendMessage(payload);
  },

  async sendMasterWelcomeEmail({
    to,
    name,
    plan,
  }: {
    to: string;
    name: string;
    plan: string;
  }) {
    const subject = "Bem-vindo ao Timesheet";
    const html = `
      <h1>Bem-vindo, ${name}!</h1>
      <p>Seu workspace foi configurado com sucesso no Timesheet.</p>
      <p>Plano selecionado: <strong>${plan}</strong>.</p>
      <p>VocAa jA pode acessar o painel utilizando o e-mail cadastrado.</p>
    `;

    await sendMessage({ to, subject, html });
  },

  async sendNewUserCredentials({
    to,
    name,
    tempPassword,
  }: {
    to: string;
    name: string;
    tempPassword: string;
  }) {
    const subject = "Acesso ao Timesheet";
    const html = `
      <h1>OlA, ${name}!</h1>
      <p>Uma conta foi criada para vocAa no Timesheet.</p>
      <p>Utilize as credenciais abaixo para o primeiro acesso:</p>
      <ul>
        <li><strong>Login:</strong> ${to}</li>
        <li><strong>Senha temporAria:</strong> ${tempPassword}</li>
      </ul>
      <p>Ao entrar pela primeira vez, vocAa deverA definir uma nova senha.</p>
    `;

    await sendMessage({ to, subject, html });
  },

  async sendPasswordReset({
    to,
    tempPassword,
  }: {
    to: string;
    tempPassword: string;
  }) {
    const subject = "RedefiniAAo de senha - Timesheet";
    const html = `
      <h1>Nova senha temporAria</h1>
      <p>VocAa solicitou a redefiniAAo da sua senha.</p>
      <p>Utilize a senha temporAria abaixo para acessar o sistema:</p>
      <p style="font-size:16px;"><strong>${tempPassword}</strong></p>
      <p>Ao realizar o login, serA necessArio cadastrar uma nova senha.</p>
    `;

    await sendMessage({ to, subject, html });
  },
};
