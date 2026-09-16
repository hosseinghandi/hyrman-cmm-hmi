export interface ClientFormData {
  name: string;
  clientId: string;
  targetAmsNetId: string;
  targetAdsPort: string;
  routerAddress: string | undefined;
  routerTcpPort: string | undefined;
  localAmsNetId: string | undefined;
  localAdsPort: string | undefined;
}

export interface RegisterClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (client: ClientFormData) => void;
  initialClient?: ClientFormData | null;
}

export interface InputFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: boolean;
  type?: string;
}
