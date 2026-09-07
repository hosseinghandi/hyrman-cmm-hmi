// import { useState } from "react";

// import { Header } from "./components/layout/Header";
// import { JointGrid } from "./components/joints/JointGrid";
// import { mockMachine } from "./data/mockMachine";

// function App() {
//   const [registerClientOpen, setRegisterClientOpen] =
//     useState(false);

//   return (
//     <div className="min-h-screen bg-gray-100 text-gray-900">
//       <Header
//         machineName={mockMachine.name}
//         connected={mockMachine.connected}
//         onRegisterClient={() => setRegisterClientOpen(true)}
//       />

//       <main className="p-4">
//         <JointGrid joints={mockMachine.joints} />
//       </main>

//       {registerClientOpen && (
//         <div>
//           {/* RegisterClientModal will go here */}
//         </div>
//       )}
//     </div>
//   );
// }

// export default App;
