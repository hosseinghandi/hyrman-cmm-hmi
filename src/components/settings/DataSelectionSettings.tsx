import { useEffect } from "react";

interface DataSelectionSettingsProps {
  isOpen: boolean;
  onClose: () => void;

  jointIds: number[];
  sensorCount: number;

  isJointVisible: (id: number) => boolean;
  isSensorVisible: (id: number) => boolean;

  setJointVisible: (id: number, visible: boolean) => void;

  setSensorVisible: (id: number, visible: boolean) => void;
}

export function DataSelectionSettings({
  isOpen,
  onClose,
  jointIds,
  sensorCount,
  isJointVisible,
  isSensorVisible,
  setJointVisible,
  setSensorVisible,
}: DataSelectionSettingsProps) {
  /*
   * Close modal with Escape.
   */
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <>
      {/* BACKDROP */}
      <div className="fixed inset-0 z-50 bg-black/40" onMouseDown={onClose} />

      {/* CENTERED MODAL */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          onMouseDown={(event) => event.stopPropagation()}
        >
          {/* HEADER */}
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-800">
                Data selection
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Select which joints and sensors should be displayed.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
              aria-label="Close"
            >
              ×
            </button>
          </div>

          {/* CONTENT */}
          <div className="overflow-y-auto p-6">
            <div className="grid gap-8 ">
              {/* JOINTS */}
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-medium text-gray-700">Joints</h3>

                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-500">
                    {jointIds.length} available
                  </span>
                </div>

                {jointIds.length === 0 ? (
                  <p className="text-sm text-gray-400 font-extrabold">
                    No joints available from PLC.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                    {jointIds.map((jointId) => {
                      const visible = isJointVisible(jointId);

                      return (
                        <label
                          key={`joint-selection-${jointId}`}
                          className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-3 transition hover:bg-gray-50"
                        >
                          <input
                            type="checkbox"
                            checked={visible}
                            onChange={(event) =>
                              setJointVisible(jointId, event.target.checked)
                            }
                            className="h-4 w-4"
                          />

                          <span className="text-sm text-gray-700 font-bold">
                            Joint {jointId}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* SENSORS */}
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-medium text-gray-700">Sensors</h3>

                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-500">
                    {sensorCount} available
                  </span>
                </div>

                {sensorCount === 0 ? (
                  <p className="text-sm text-gray-400">
                    No sensors available from PLC.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                    {Array.from(
                      {
                        length: sensorCount,
                      },
                      (_, index) => {
                        const sensorId = index + 1;

                        return (
                          <label
                            key={`sensor-selection-${sensorId}`}
                            className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-3 transition hover:bg-gray-50"
                          >
                            <input
                              type="checkbox"
                              checked={isSensorVisible(sensorId)}
                              onChange={(event) =>
                                setSensorVisible(sensorId, event.target.checked)
                              }
                              className="h-4 w-4"
                            />

                            <span className="text-sm text-gray-700 font-bold">
                              Sensor {sensorId}
                            </span>
                          </label>
                        );
                      },
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* FOOTER */}
          <div className="flex justify-end border-t border-gray-200 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-gray-800 px-5 py-2 text-sm font-medium text-white transition hover:bg-gray-700"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
