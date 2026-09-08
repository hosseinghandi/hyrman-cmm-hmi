import type { Joint } from "../../types/joint";
import { JointCard } from "./JointCard";

interface JointGridProps {
  joints: Joint[];
}

export function JointGrid({ joints }: JointGridProps) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
      {joints.map((joint) => (
        <JointCard key={`joint-${joint.id}`} joint={joint} />
      ))}
    </div>
  );
}
