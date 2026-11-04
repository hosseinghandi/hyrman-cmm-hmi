import { useEffect, useState } from "react";

import { Header } from "./components/layout/Header";
import { JointGrid } from "./components/joints/JointGrid";

import { RegisterClientModal } from "./components/modals/RegisterClientModal";
import { ResetErrorModal } from "./components/modals/ResetErrorModal";
import { SetUnitsDialog } from "./components/modals/SetUnitsDialog";

import { usePLCTags } from "./hooks/usePLCTags";
import { useClientsStorage } from "./hooks/useClientsStorage";
import { useCheckConnection } from "./hooks/useCheckConnection";
import { useJointUnits } from "./hooks/useJointUnits";

import type { AppPage } from "./components/layout/Header";

import DataLogger from "./dataLogger/DataLogger";
import { PneumaticsDialog } from "./components/modals/PneumaticsDialog";
import { SensorsStatus } from "./components/sensors/SensorsStatus";
import { AlertOctagonIcon } from "./utilits/getIcon";

import { getActualJoints } from "./utilits/getActualJoints";

function App() {
  const [registerClientOpen, setRegisterClientOpen] = useState(false);

  const [resetErrorOpen, setResetErrorOpen] = useState(false);

  const [setUnitsOpen, setSetUnitsOpen] = useState(false);

  const [pneumaticsOpen, setPneumaticsOpen] = useState(false);

  const [serverSideRender, setServerSideRender] = useState(false);

  const [currentPage, setCurrentPage] = useState<AppPage>("axis-control");

  const { clients, selectedClientId, hasClient, loaded, saveClient } =
    useClientsStorage();

  const { backendRunning, checked, plcConnected, isLocal, currentClientId } =
    useCheckConnection();

  const { jointUnits, saveJointUnits } = useJointUnits();

  useEffect(() => {
    if (!loaded || !checked) {
      return;
    }

    if (isLocal) {
      setServerSideRender(true);
      setRegisterClientOpen(false);
      return;
    }

    setServerSideRender(false);

    if (!hasClient) {
      setRegisterClientOpen(true);
    }
  }, [loaded, checked, hasClient, backendRunning, plcConnected, isLocal]);

  const { machine, error } = usePLCTags(
    clients[0],
    selectedClientId,
    serverSideRender,
  );

  /*
   * SINGLE SOURCE OF TRUTH
   *
   * Every component gets the same actualJoints array.
   */
  const actualJoints = getActualJoints(machine.plcData);

  const dataIsAvailable =
    machine.plcData.joints.length > 0 &&
    machine.plcData.axisControl.length > 0 &&
    machine.plcData.sensors.length > 0 &&
    machine.plcData.ethercat.length > 0 &&
    machine.plcData.info !== null;

  const renderPageContent = () => {
    switch (currentPage) {
      case "axis-control":
        return (
          <JointGrid actualJoints={actualJoints} jointUnits={jointUnits} />
        );

      case "sensors":
        return (
          <SensorsStatus
            sensorsData={machine.plcData.sensors}
            connected={machine.connected}
          />
        );

      case "data-logger":
      default:
        return <DataLogger serverSideRender={serverSideRender} />;
    }
  };

  return (
    <div className="mt-0 min-h-screen bg-[#1e1e1e] px-10 pt-4">
      <Header
        clients={clients}
        selectedClientId={selectedClientId}
        serverClinetName={currentClientId}
        connected={machine.connected}
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        onRegisterClient={() => setRegisterClientOpen(true)}
        onResetError={() => setResetErrorOpen(true)}
        onSetUnits={() => setSetUnitsOpen(true)}
        onPneumatics={() => setPneumaticsOpen(true)}
      />

      <main className="mt-2 p-4">
        {error ? (
          <div className="flex min-h-[400px] items-center justify-center p-6">
            <div className="w-full max-w-lg rounded-xl border border-red-300 bg-red-50 p-6 text-center shadow-sm">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
                <AlertOctagonIcon className="h-7 w-7 text-red-600" />
              </div>

              <h2 className="text-lg font-semibold text-red-800">
                {error.title}
              </h2>

              <p className="mt-2 text-sm leading-6 text-red-700">
                {error.message}
              </p>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 active:bg-blue-800"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 4v5h5M20 20v-5h-5M5.5 9A7 7 0 0117 6.5L20 9M18.5 15A7 7 0 017 17.5L4 15"
                  />
                </svg>
                Try again
              </button>
            </div>
          </div>
        ) : !dataIsAvailable ? (
          <div className="fixed inset-0 flex items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600" />
          </div>
        ) : (
          renderPageContent()
        )}
      </main>

      <RegisterClientModal
        isOpen={registerClientOpen}
        onClose={() => setRegisterClientOpen(false)}
        onSave={saveClient}
        initialClient={hasClient ? clients[0] : undefined}
      />

      <ResetErrorModal
        isOpen={resetErrorOpen}
        onClose={() => setResetErrorOpen(false)}
      />

      <PneumaticsDialog
        isOpen={pneumaticsOpen}
        onClose={() => setPneumaticsOpen(false)}
      />

      <SetUnitsDialog
        isOpen={setUnitsOpen}
        actualJoints={actualJoints}
        jointUnits={jointUnits}
        onClose={() => setSetUnitsOpen(false)}
        onApply={(units) => {
          /*
           * This is the ONLY place where the
           * dialog commits its draft.
           */
          saveJointUnits(units);

          setSetUnitsOpen(false);
        }}
      />
    </div>
  );
}

export default App;
