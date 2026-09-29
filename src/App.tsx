import { useEffect, useState } from "react";
import { Header } from "./components/layout/Header";
import { JointGrid } from "./components/joints/JointGrid";
import { RegisterClientModal } from "./components/modals/RegisterClientModal";
import { ResetErrorModal } from "./components/modals/ResetErrorModal";
import { usePLCTags } from "./hooks/usePLCTags";
import { useClientsStorage } from "./hooks/useClientsStorage";
import { useCheckConnection } from "./hooks/useCheckConnection";

import type { AppPage } from "../src/components/layout/Header";
import DataLogger from "./dataLogger/DataLogger";
import { SensorsStatus } from "./components/sensors/SensorsStatus";
import { AlertOctagonIcon } from "./utilits/getIcon";

function App() {
  const [registerClientOpen, setRegisterClientOpen] = useState(false);
  const [resetErrorOpen, setResetErrorOpen] = useState(false);
  const [serverSideRender, setServerSideRender] = useState(false);

  const { clients, selectedClientId, hasClient, loaded, saveClient } =
    useClientsStorage();

  const { backendRunning, checked, plcConnected, isLocal, currentClientId } =
    useCheckConnection();

  const [currentPage, setCurrentPage] = useState<AppPage>("axis-control");

  useEffect(() => {
    if (!loaded || !checked) {
      return;
    }

    console.log("APP DECISION", {
      backendRunning,
      plcConnected,
      isLocal,
      checked,
      condition: backendRunning && plcConnected && isLocal,
    });

    if (isLocal) {
      console.log("Central Beckhoff server available");
      setServerSideRender(true);
      setRegisterClientOpen(false);
      return;
    }

    console.log("The server is on local machine");
    setServerSideRender(false);

    if (!hasClient && !isLocal) {
      setRegisterClientOpen(true);
    }
  }, [loaded, checked, hasClient, backendRunning, plcConnected, isLocal]);

  /*
  |--------------------------------------------------------------------------
  | PLC DATA
  |--------------------------------------------------------------------------
  */

  const { machine, error } = usePLCTags(
    clients[0],
    selectedClientId,
    serverSideRender,
  );

  /*
  |--------------------------------------------------------------------------
  | CHECK IF ALL PLC DATA IS AVAILABLE
  |--------------------------------------------------------------------------
  */
  const dataIsAvailable =
    machine.plcData.joints.length > 0 &&
    machine.plcData.axisControl.length > 0 &&
    machine.plcData.sensors.length > 0 &&
    machine.plcData.ethercat.length > 0 &&
    machine.plcData.info !== null;

  /*
  |--------------------------------------------------------------------------
  | RENDER PAGE CONTENT
  |--------------------------------------------------------------------------
  */
  const renderPageContent = () => {
    switch (currentPage) {
      case "axis-control":
        return <JointGrid PLCData={machine.plcData} />;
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

  /*
  |--------------------------------------------------------------------------
  | RENDER MAIN LAYOUT
  |--------------------------------------------------------------------------
  */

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
      />

      <main className="mt-2 p-4 ">
        {/*
        |--------------------------------------------------------------------------
        | ERROR
        |--------------------------------------------------------------------------
        */}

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
        ) : /*
        |--------------------------------------------------------------------------
        | WAITING FOR CONNECTION / PLC DATA
        |--------------------------------------------------------------------------
        */

        !dataIsAvailable ? (
          <div className="fixed inset-0 flex items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600" />
          </div>
        ) : (
          /*
        |--------------------------------------------------------------------------
        | PLC DATA AVAILABLE
        |--------------------------------------------------------------------------
        */
          renderPageContent()
        )}
      </main>

      {/*
      |--------------------------------------------------------------------------
      | REGISTER CLIENT MODAL
      |--------------------------------------------------------------------------
      */}

      <RegisterClientModal
        isOpen={registerClientOpen}
        onClose={() => setRegisterClientOpen(false)}
        onSave={saveClient}
        initialClient={hasClient ? clients[0] : undefined}
      />

      {/*
      |--------------------------------------------------------------------------
      | RESET ERROR MODAL
      |--------------------------------------------------------------------------
      */}

      <ResetErrorModal
        isOpen={resetErrorOpen}
        onClose={() => setResetErrorOpen(false)}
      />
    </div>
  );
}

export default App;
