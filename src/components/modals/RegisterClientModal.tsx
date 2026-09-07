import { useEffect, useState } from "react";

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

interface RegisterClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (client: ClientFormData) => void;
  initialClient?: ClientFormData | null;
}

interface InputFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: boolean;
  type?: string;
}

function InputField({
  label,
  value,
  onChange,
  placeholder,
  required = false,
  error = false,
  type = "text",
}: InputFieldProps) {
  return (
    <div>
      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-gray-600">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={`
          h-9
          w-full
          rounded-md
          border
          bg-white
          px-3
          text-xs
          text-gray-900
          outline-none
          transition-colors
          placeholder:text-gray-400
          focus:ring-1
          ${
            error
              ? "border-red-400 focus:border-red-500 focus:ring-red-200"
              : "border-gray-300 focus:border-gray-500 focus:ring-gray-200"
          }
        `}
      />
    </div>
  );
}

const emptyForm: ClientFormData = {
  name: "",
  clientId: "",
  targetAmsNetId: "",
  targetAdsPort: "",
  routerAddress: "",
  routerTcpPort: "",
  localAmsNetId: "",
  localAdsPort: "",
};

export function RegisterClientModal({
  isOpen,
  onClose,
  onSave,
  initialClient,
}: RegisterClientModalProps) {
  const [form, setForm] = useState<ClientFormData>(emptyForm);

  const [submitted, setSubmitted] = useState(false);

  /*
   * Load the existing client every time
   * the modal is opened.
   *
   * This makes the saved data appear as
   * actual input values.
   */
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setSubmitted(false);

    if (initialClient) {
      setForm({
        name: initialClient.name ?? "",
        clientId: initialClient.clientId ?? "",

        targetAmsNetId: initialClient.targetAmsNetId ?? "",
        targetAdsPort: initialClient.targetAdsPort ?? "",

        routerAddress: initialClient.routerAddress ?? "",
        routerTcpPort: initialClient.routerTcpPort ?? "",

        localAmsNetId: initialClient.localAmsNetId ?? "",
        localAdsPort: initialClient.localAdsPort ?? "",
      });

      return;
    }

    setForm(emptyForm);
  }, [isOpen, initialClient]);

  if (!isOpen) {
    return null;
  }

  const updateField = (field: keyof ClientFormData, value: string) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  /*
   * Only these fields are mandatory.
   */
  const requiredFields: (keyof ClientFormData)[] = [
    "name",
    "clientId",
    "targetAmsNetId",
    "targetAdsPort",
    "routerAddress",
    "routerTcpPort",
    "localAmsNetId",
    "localAdsPort",
  ];

  const fieldHasError = (field: keyof ClientFormData) => {
    return submitted && form[field].trim() === "";
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSubmitted(true);

    const hasMissingRequiredField = requiredFields.some(
      (field) => form[field].trim() === "",
    );

    if (hasMissingRequiredField) {
      return;
    }

    const cleanedClient: ClientFormData = {
      name: form.name.trim(),
      clientId: form.clientId.trim(),
      targetAmsNetId: form.targetAmsNetId.trim(),
      targetAdsPort: form.targetAdsPort.trim(),
      routerAddress: form.routerAddress.trim(),
      routerTcpPort: form.routerTcpPort.trim(),
      localAmsNetId: form.localAmsNetId.trim(),
      localAdsPort: form.localAdsPort.trim(),
    };

    onSave(cleanedClient);
  };

  return (
    <div
      className="
        fixed
        inset-0
        z-50
        flex
        items-center
        justify-center
        bg-black/40
        px-4
      "
    >
      <div
        className="
          flex
          max-h-[96vh]
          w-full
          max-w-3xl
          flex-col
          overflow-hidden
          rounded-lg
          border
          border-gray-300
          bg-white
          shadow-2xl
        "
      >
        {/* Header */}
        <div
          className="
            flex
            shrink-0
            items-center
            justify-between
            border-b
            border-gray-300
            bg-gray-50
            px-5
            py-3
          "
        >
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-900">
              Register Client
            </h2>

            <p className="mt-0.5 text-[10px] text-gray-500">
              Configure ADS communication parameters
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="
              flex
              h-8
              w-8
              items-center
              justify-center
              rounded
              text-lg
              text-gray-500
              transition-colors
              hover:bg-gray-200
              hover:text-gray-900
            "
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="overflow-y-auto px-5 py-4">
          {/* Client information */}
          <section>
            <div className="mb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-800">
                Client Information
              </h3>

              <div className="mt-1 h-px bg-gray-200" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <InputField
                label="Client Name"
                value={form.name}
                onChange={(value) => updateField("name", value)}
                placeholder="Production Client"
                required
                error={fieldHasError("name")}
              />

              <InputField
                label="Client ID"
                value={form.clientId}
                onChange={(value) => updateField("clientId", value)}
                placeholder="client-01"
                required
                error={fieldHasError("clientId")}
              />
            </div>
          </section>

          {/* Target PLC */}
          <section className="mt-4">
            <div className="mb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-800">
                Target PLC
              </h3>

              <div className="mt-1 h-px bg-gray-200" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <InputField
                label="Target AMS Net ID"
                value={form.targetAmsNetId}
                onChange={(value) => updateField("targetAmsNetId", value)}
                placeholder="10.1.176.164.1.1"
                required
                error={fieldHasError("targetAmsNetId")}
              />

              <InputField
                label="Target ADS Port"
                value={form.targetAdsPort}
                onChange={(value) => updateField("targetAdsPort", value)}
                placeholder="851"
                required
                error={fieldHasError("targetAdsPort")}
              />
            </div>
          </section>

          {/* ADS Router */}
          <section className="mt-4">
            <div className="mb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-800">
                ADS Router
              </h3>

              <div className="mt-1 h-px bg-gray-200" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <InputField
                label="Router Address"
                value={form.routerAddress}
                onChange={(value) => updateField("routerAddress", value)}
                placeholder="192.168.0.11"
                required
                error={fieldHasError("routerAddress")}
              />

              <InputField
                label="Router TCP Port"
                value={form.routerTcpPort}
                onChange={(value) => updateField("routerTcpPort", value)}
                placeholder="48898"
                required
                error={fieldHasError("routerTcpPort")}
              />
            </div>
          </section>

          {/* Local ADS */}
          <section className="mt-4">
            <div className="mb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-800">
                Local ADS Configuration
              </h3>

              <div className="mt-1 h-px bg-gray-200" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <InputField
                label="Local AMS Net ID"
                value={form.localAmsNetId}
                onChange={(value) => updateField("localAmsNetId", value)}
                placeholder="172.20.10.3.1.1"
                required
                error={fieldHasError("localAmsNetId")}
              />

              <InputField
                label="Local ADS Port"
                value={form.localAdsPort}
                onChange={(value) => updateField("localAdsPort", value)}
                placeholder="32750"
                required
                error={fieldHasError("localAdsPort")}
              />
            </div>
          </section>

          {/* Required field message */}
          {submitted &&
            requiredFields.some((field) => form[field].trim() === "") && (
              <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-600">
                Please fill in all mandatory fields.
              </div>
            )}

          {/* Footer */}
          <div
            className="
              mt-5
              flex
              justify-end
              gap-2
              border-t
              border-gray-200
              pt-4
            "
          >
            <button
              type="button"
              onClick={onClose}
              className="
                h-9
                rounded-md
                border
                border-gray-300
                bg-white
                px-4
                text-xs
                font-medium
                text-gray-700
                transition-colors
                hover:bg-gray-100
              "
            >
              CANCEL
            </button>

            <button
              type="submit"
              className="
                h-9
                rounded-md
                bg-[#182126]
                px-5
                text-xs
                font-semibold
                text-white
                transition-colors
                hover:bg-[#27343B]
              "
            >
              SAVE CLIENT
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
