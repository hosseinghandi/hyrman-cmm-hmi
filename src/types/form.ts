export interface ClientFormData {
  name: string;
  clientId: string;
  targetAmsNetId: string;
  targetAdsPort: string;
  routerAddress: string;
  routerTcpPort: string;
  localAmsNetId: string;
  localAdsPort: string;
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
