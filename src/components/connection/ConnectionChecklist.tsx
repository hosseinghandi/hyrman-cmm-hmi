// import { useCheckConnection } from "../../hooks/useCheckConnection";

// interface ConnectionChecklistProps {
//   onClose: () => void;
// }

// export function ConnectionChecklist({ onClose }: ConnectionChecklistProps) {
//   const { checking, checks, isSuccess, hasFailed, hasResult, runCheck } =
//     useCheckConnection();

//   return (
//     <div
//       className="
//         w-full
//         max-w-[420px]
//         rounded-lg
//         border
//         border-[#D7DDE2]
//         bg-white
//         shadow-2xl
//       "
//     >
//       {/* =====================================================
//           HEADER
//       ===================================================== */}

//       <div
//         className="
//           flex
//           items-center
//           justify-between
//           border-b
//           border-[#D7DDE2]
//           px-5
//           py-4
//         "
//       >
//         <div>
//           <h3 className="text-base font-semibold text-[#17202B]">
//             Connection Check
//           </h3>

//           <p className="mt-0.5 text-xs text-gray-500">
//             Check the complete PLC connection path
//           </p>
//         </div>

//         <button
//           type="button"
//           onClick={onClose}
//           aria-label="Close"
//           className="
//             flex
//             h-7
//             w-7
//             items-center
//             justify-center
//             rounded-md
//             text-lg
//             text-gray-400
//             transition-colors
//             hover:bg-gray-100
//             hover:text-gray-700
//           "
//         >
//           ×
//         </button>
//       </div>

//       {/* =====================================================
//           OVERALL STATUS
//       ===================================================== */}

//       {hasResult && (
//         <div className="px-5 pt-4">
//           <div
//             className={`
//               rounded-md
//               border
//               px-3
//               py-2
//               text-sm
//               ${
//                 isSuccess
//                   ? "border-green-200 bg-green-50 text-green-700"
//                   : hasFailed
//                     ? "border-red-200 bg-red-50 text-red-700"
//                     : "border-gray-200 bg-gray-50 text-gray-600"
//               }
//             `}
//           >
//             {checking && (
//               <span className="font-medium">Checking connection...</span>
//             )}

//             {!checking && isSuccess && (
//               <span className="font-medium">✓ Connection OK</span>
//             )}

//             {!checking && hasFailed && (
//               <span className="font-medium">✕ Connection failed</span>
//             )}
//           </div>
//         </div>
//       )}

//       {/* =====================================================
//           CONNECTION CHECKS
//       ===================================================== */}

//       <div className="space-y-2 px-5 py-4">
//         {checks.map((check) => (
//           <div
//             key={check.name}
//             className="
//               flex
//               min-h-[58px]
//               items-center
//               justify-between
//               rounded-md
//               border
//               border-gray-200
//               px-3
//               py-2
//             "
//           >
//             <div>
//               <p className="text-sm font-medium text-[#17202B]">{check.name}</p>

//               {check.message && (
//                 <p className="mt-0.5 text-xs text-gray-500">{check.message}</p>
//               )}
//             </div>

//             <div className="ml-4 shrink-0 text-lg">
//               {check.success === null && (
//                 <span className="text-gray-400">—</span>
//               )}

//               {check.success === true && (
//                 <span className="font-bold text-green-600">✓</span>
//               )}

//               {check.success === false && (
//                 <span className="font-bold text-red-600">✕</span>
//               )}
//             </div>
//           </div>
//         ))}
//       </div>

//       {/* =====================================================
//           FOOTER
//       ===================================================== */}

//       <div
//         className="
//           flex
//           justify-end
//           gap-2
//           border-t
//           border-[#D7DDE2]
//           px-5
//           py-4
//         "
//       >
//         <button
//           type="button"
//           onClick={onClose}
//           className="
//             h-10
//             rounded-md
//             border
//             border-gray-300
//             px-4
//             text-xs
//             font-medium
//             text-[#17202B]
//             transition-colors
//             hover:bg-gray-100
//           "
//         >
//           Close
//         </button>

//         <button
//           type="button"
//           onClick={runCheck}
//           disabled={checking}
//           className="
//             h-10
//             rounded-md
//             bg-[#182126]
//             px-4
//             text-xs
//             font-semibold
//             text-white
//             shadow-sm
//             transition-colors
//             hover:bg-[#263238]
//             disabled:cursor-not-allowed
//             disabled:opacity-50
//           "
//         >
//           {checking ? "Checking..." : "Run Check"}
//         </button>
//       </div>
//     </div>
//   );
// }
