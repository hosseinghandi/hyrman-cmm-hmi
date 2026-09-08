import { useEffect, useState } from "react";

interface DataSelection {
  joints: Record<number, boolean>;
  sensors: Record<number, boolean>;
}

const STORAGE_KEY = "hmi:data-selection:v1";

function loadSelection(): DataSelection {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return {
        joints: {},
        sensors: {},
      };
    }

    const parsed = JSON.parse(saved);

    return {
      joints:
        parsed && typeof parsed.joints === "object" && parsed.joints !== null
          ? parsed.joints
          : {},

      sensors:
        parsed && typeof parsed.sensors === "object" && parsed.sensors !== null
          ? parsed.sensors
          : {},
    };
  } catch {
    return {
      joints: {},
      sensors: {},
    };
  }
}

export function useDataSelection(jointIds: number[], sensorCount: number) {
  const [selection, setSelection] = useState<DataSelection>(() =>
    loadSelection(),
  );

  /*
   * Add newly detected joints.
   *
   * Existing user selections are preserved.
   */
  useEffect(() => {
    setSelection((previous) => {
      const joints = {
        ...previous.joints,
      };

      const sensors = {
        ...previous.sensors,
      };

      let changed = false;

      for (const jointId of jointIds) {
        if (!(jointId in joints)) {
          joints[jointId] = true;
          changed = true;
        }
      }

      /*
       * We only use sensorCount.
       *
       * We do NOT inspect the sensor objects.
       */
      for (let sensorId = 1; sensorId <= sensorCount; sensorId++) {
        if (!(sensorId in sensors)) {
          sensors[sensorId] = true;
          changed = true;
        }
      }

      if (!changed) {
        return previous;
      }

      return {
        joints,
        sensors,
      };
    });
  }, [jointIds, sensorCount]);

  /*
   * Persist user settings.
   */
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(selection));
  }, [selection]);

  function setJointVisible(id: number, visible: boolean) {
    setSelection((previous) => ({
      ...previous,

      joints: {
        ...previous.joints,
        [id]: visible,
      },
    }));
  }

  function setSensorVisible(id: number, visible: boolean) {
    setSelection((previous) => ({
      ...previous,

      sensors: {
        ...previous.sensors,
        [id]: visible,
      },
    }));
  }

  function isJointVisible(id: number) {
    return selection.joints[id] ?? true;
  }

  function isSensorVisible(id: number) {
    return selection.sensors[id] ?? true;
  }

  return {
    selection,

    setJointVisible,
    setSensorVisible,

    isJointVisible,
    isSensorVisible,
  };
}
