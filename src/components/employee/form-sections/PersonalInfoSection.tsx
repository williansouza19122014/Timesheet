import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface PersonalInfoSectionProps {
  formData: {
    name: string;
    cpf: string;
    birth_date: string;
    email: string;
    phone: string;
  };
  handleInputChange: (field: string, value: string) => void;
}

const formatCpf = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  const part1 = digits.slice(0, 3);
  const part2 = digits.slice(3, 6);
  const part3 = digits.slice(6, 9);
  const part4 = digits.slice(9, 11);

  let formatted = part1;
  if (part2) formatted = `${formatted}.${part2}`;
  if (part3) formatted = `${formatted}.${part3}`;
  if (part4) formatted = `${formatted}-${part4}`;
  return formatted;
};

const formatPhone = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  const ddd = digits.slice(0, 2);
  const prefix = digits.slice(2, 7);
  const suffix = digits.slice(7, 11);

  if (!ddd) return digits;
  if (!prefix) return `(${ddd}`;
  if (!suffix) return `(${ddd}) ${prefix}`;
  return `(${ddd}) ${prefix}-${suffix}`;
};

export const PersonalInfoSection = ({
  formData,
  handleInputChange,
}: PersonalInfoSectionProps) => {
  const handleFormattedChange = (field: "cpf" | "phone", value: string) => {
    const formattedValue = field === "cpf" ? formatCpf(value) : formatPhone(value);
    handleInputChange(field, formattedValue);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nome Completo *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => handleInputChange('name', e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="cpf">CPF *</Label>
        <Input
          id="cpf"
          value={formatCpf(formData.cpf)}
          onChange={(e) => handleFormattedChange("cpf", e.target.value)}
          placeholder="000.000.000-00"
          inputMode="numeric"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="birth_date">Data de Nascimento *</Label>
        <Input
          id="birth_date"
          type="date"
          value={formData.birth_date}
          onChange={(e) => handleInputChange('birth_date', e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">E-mail Corporativo *</Label>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => handleInputChange('email', e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">Telefone *</Label>
        <Input
          id="phone"
          value={formatPhone(formData.phone)}
          onChange={(e) => handleFormattedChange("phone", e.target.value)}
          placeholder="(00) 00000-0000"
          inputMode="tel"
          required
        />
      </div>
    </div>
  );
};
